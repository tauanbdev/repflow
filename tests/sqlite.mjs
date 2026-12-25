import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import * as domain from "../src/domain.ts";

// Execute the exact Expo repository SQL against SQLite in memory.
const raw = readFileSync(new URL("../storage.ts", import.meta.url), "utf8");
const code = stripTypeScriptTypes(raw)
  .replace(/^import .*$/gm, "")
  .replace(/export function/g, "function");
const init = new Function(
  "openDatabaseSync",
  "check",
  "decode",
  "initial",
  code + "; return {read,write,recovery}",
);
function setup() {
  const db = new DatabaseSync(":memory:");
  const wrapper = {
    execSync: (sql) => db.exec(sql),
    runSync: (sql, ...args) => db.prepare(sql).run(...args),
    getFirstSync: (sql, ...args) => db.prepare(sql).get(...args),
    getAllSync: (sql, ...args) => db.prepare(sql).all(...args),
    withTransactionSync(fn) {
      db.exec("BEGIN");
      try {
        fn();
        db.exec("COMMIT");
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
  const repo = init(() => wrapper, domain.check, domain.decode, domain.initial);
  return { db, repo };
}
test("SQLite preserves active sets, completed sessions and custom exercises", () => {
  const { db, repo } = setup(),
    a = repo.read();
  a.ready = true;
  a.custom.push({ name: "Manual", g: 2, e: 4, id: "custom1" });
  a.active = domain.start(a.plans[2], []);
  a.active.items[1].sets[0] = {
    ...domain.entry(),
    kg: "90",
    reps: "4",
    done: true,
  };
  repo.write(a);
  const saved = repo.read();
  assert.deepEqual(saved, a);
  const finished = domain.commit(saved, saved.active, Date.now());
  repo.write(finished);
  assert.deepEqual(repo.read(), JSON.parse(JSON.stringify(finished)));
  assert.equal(db.prepare("select count(*) n from movements").get().n, 1);
  repo.write({ ...finished, history: [] });
  assert.equal(db.prepare("select count(*) n from movements").get().n, 0);
});
test("SQLite rolls back all related writes after constraint failure", () => {
  const { repo } = setup(),
    a = repo.read();
  a.ready = true;
  repo.write(a);
  assert.throws(() =>
    repo.write({
      ...a,
      p: { ...a.p, name: "bad" },
      plans: [a.plans[0], a.plans[0]],
    }),
  );
  assert.deepEqual(repo.read(), a);
});
test("SQLite legacy conversion stays readable after launch and reset", () => {
  const { repo, db } = setup();
  repo.read();
  db.prepare("INSERT INTO state VALUES(1,?)").run(
    JSON.stringify({
      plans: [{ name: "Old", ids: [0] }],
      history: [],
      selected: 0,
      lang: 0,
      rest: 90,
    }),
  );
  const old = repo.read();
  assert.equal(old.plans[0].items[0].id, "rf-0-0");
  repo.write(old);
  assert.deepEqual(repo.read(), old);
  repo.write(domain.initial());
  assert.equal(db.prepare("select count(*) n from state").get().n, 0);
});
test("SQLite recovery after missing profile, explicit reset removes copy", () => {
  const { repo, db } = setup();
  const d = { ...repo.read(), ready: true };
  repo.write(d);
  db.exec("DELETE FROM profile");
  assert.throws(() => repo.read());
  assert.deepEqual(repo.recovery(), d);
  repo.write(repo.recovery());
  assert.deepEqual(repo.read(), d);
  repo.write(domain.initial());
  assert.equal(repo.recovery(), null);
});
test("Photo references survive editing and recovery, reject unsafe paths", () => {
  const { repo } = setup(),
    d = repo.read();
  d.ready = true;
  const w = domain.start(d.plans[0], []);
  w.items[0].sets[0] = { ...domain.entry(), kg: "10", reps: "3", done: true };
  const complete = domain.commit(d, w, Date.now());
  complete.history[0].picture = "local123";
  repo.write(complete);
  assert.equal(repo.read().history[0].picture, "local123");
  assert.equal(repo.recovery().history[0].picture, "local123");
  const edit = domain.commit(complete, complete.history[0], Date.now());
  assert.equal(edit.history[0].picture, "local123");
  edit.history[0].picture = "../outside";
  assert.throws(() => domain.decode(JSON.stringify(edit)));
});
