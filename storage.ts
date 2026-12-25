import { openDatabaseSync } from "expo-sqlite";
import { check, decode, initial, type State } from "./src/domain";
let db: ReturnType<typeof openDatabaseSync>;
let last: State | undefined;
export function read() {
  last = undefined;
  db ??= openDatabaseSync("repflow.db");
  db.execSync(
    "PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,json TEXT NOT NULL); CREATE TABLE IF NOT EXISTS profile(id INTEGER PRIMARY KEY,json TEXT NOT NULL); CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,pos INTEGER,json TEXT); CREATE TABLE IF NOT EXISTS exercises(id TEXT PRIMARY KEY,pos INTEGER,json TEXT); CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,pos INTEGER,json TEXT); CREATE TABLE IF NOT EXISTS movements(session TEXT REFERENCES sessions(id) ON DELETE CASCADE,pos INTEGER,exercise TEXT,json TEXT,PRIMARY KEY(session,pos)); CREATE TABLE IF NOT EXISTS recovery(id INTEGER PRIMARY KEY,json TEXT NOT NULL); PRAGMA user_version=2",
  );
  const get = (table: string) =>
    db.getFirstSync<{ json: string }>(
      "SELECT json FROM " + table + " WHERE id=1",
    )?.json;
  const raw = get("profile");
  if (!raw) {
    if (get("recovery")) throw Error("recovery");
    const old = get("state");
    return old ? decode(old) : initial();
  }
  const rows = (table: string) =>
    db
      .getAllSync<{ json: string }>(
        "SELECT json FROM " + table + " ORDER BY pos",
      )
      .map((x) => JSON.parse(x.json));
  const history = rows("sessions").map((w) => ({
    ...w,
    items: db
      .getAllSync<{ json: string }>(
        "SELECT json FROM movements WHERE session=? ORDER BY pos",
        w.id,
      )
      .map((x) => JSON.parse(x.json)),
  }));
  last = decode(
    JSON.stringify({
      ...JSON.parse(raw),
      history,
      custom: rows("exercises"),
      plans: rows("plans"),
    }),
  );
  return last;
}
export function recovery() {
  const raw = db.getFirstSync<{ json: string }>(
    "SELECT json FROM recovery WHERE id=1",
  )?.json;
  return raw ? decode(raw) : null;
}
export function write(d: State) {
  check(d);
  const { history, plans, custom, ...meta } = d;
  db.withTransactionSync(() => {
    db.runSync(
      "INSERT OR REPLACE INTO profile VALUES(1,?)",
      JSON.stringify(meta),
    );
    for (const [table, rows, prev] of [
      ["sessions", history, last?.history],
      ["plans", plans, last?.plans],
      ["exercises", custom, last?.custom],
    ] as const) {
      if (rows === prev) continue;
      const existing = new Map(prev?.map((r, i) => [r.id, { r, i }]));
      const incoming = new Set(rows.map((r) => r.id));
      if (incoming.size !== rows.length) throw Error("duplicate");
      if (!prev) db.execSync("DELETE FROM " + table);
      else
        for (const id of existing.keys())
          if (!incoming.has(id))
            db.runSync("DELETE FROM " + table + " WHERE id=?", id);

      rows.forEach((row, i) => {
        const old = existing.get(row.id);
        if (old?.r === row) {
          if (old.i !== i)
            db.runSync("UPDATE " + table + " SET pos=? WHERE id=?", i, row.id);
          return;
        }
        if (old) db.runSync("DELETE FROM " + table + " WHERE id=?", row.id);
        if (table === "sessions" && "end" in row) {
          const { items, ...session } = row;
          db.runSync(
            "INSERT INTO sessions VALUES(?,?,?)",
            row.id,
            i,
            JSON.stringify(session),
          );
          items.forEach((x, j) =>
            db.runSync(
              "INSERT INTO movements VALUES(?,?,?,?)",
              row.id,
              j,
              x.id,
              JSON.stringify(x),
            ),
          );
        } else
          db.runSync(
            "INSERT INTO " + table + " VALUES(?,?,?)",
            row.id,
            i,
            JSON.stringify(row),
          );
      });
    }
    // The legacy single-blob table is obsolete once the split tables hold
    // the state; never let it resurrect a pre-migration snapshot.
    db.execSync("DELETE FROM state");
    if (!d.ready) db.execSync("DELETE FROM recovery");
    else if (
      !last ||
      history !== last.history ||
      d.active?.picture !== last.active?.picture ||
      plans !== last.plans ||
      custom !== last.custom ||
      d.ready !== last.ready ||
      d.weights !== last.weights
    )
      db.runSync(
        "INSERT OR REPLACE INTO recovery VALUES(1,?)",
        JSON.stringify(d),
      );
  });
  last = d;
}
