import { test } from "node:test";
import assert from "node:assert/strict";
import { library, key, groups } from "../src/catalog.ts";
import {
  initial,
  start,
  plan,
  commit,
  entry,
  valid,
  previous,
  stats,
  record,
  decode,
  rest,
  duration,
  seconds,
  settle,
  day,
  shift,
  monday,
  check,
  planFilters,
  pauseIfIdle,
} from "../src/domain.ts";
const create = () => {
  const d = initial(),
    w = start(d.plans[0], [], 1000);
  w.items[0].sets[0] = { ...entry(), kg: "12.5", reps: "10", done: true };
  w.items[0].sets[1].kg = "999";
  return [d, w];
};
test("200 unique bilingual stable IDs for fourteen groups", () => {
  assert.equal(library.length, 200);
  assert.equal(new Set(library.map((x) => x.id)).size, 200);
  assert.equal(new Set(library.map((x) => x.g)).size, 14);
  assert.ok(library.every((x) => x.name.split("|").length === 2));
});
test("legacy migration keeps order and active session", () => {
  const old = {
    lang: 0,
    rest: 60,
    selected: 0,
    plans: [{ name: "A", ids: [29, 0, 10] }],
    history: [],
    active: {
      name: "A",
      start: 1,
      end: 0,
      index: 0,
      paused: 13,
      items: [{ id: 0, sets: [{ kg: "20", reps: "8", done: true }] }],
    },
  };
  const a = decode(JSON.stringify(old));
  assert.deepEqual(
    a.plans[0].items.map((i) => i.id),
    ["rf-9-2", "rf-0-0", "rf-3-1"],
  );
  assert.equal(a.active.left, 13);
  assert.equal(stats([a.active], library).volume, 160);
});
test("partial sessions never change planned set count", () => {
  const [d, w] = create();
  const saved = commit(d, w, 3500);
  const again = start(d.plans[0], saved.history);
  assert.equal(again.items[0].sets.length, 3);
  assert.equal(again.items[0].sets[0].kg, "12.5");
  assert.equal(again.items[0].sets[1].kg, "");
  assert.ok(!again.items[0].sets[0].done);
  assert.equal(saved.history[0].items.length, 1);
  assert.equal(stats(saved.history, library).volume, 125);
  assert.equal(record(saved.history, key(0, 0)), 12.5);
});
test("editing preserves active session and replaces history", () => {
  const [d, w] = create();
  const a = commit(d, w, 3500);
  a.active = start(d.plans[1], a.history);
  const edit = structuredClone(a.history[0]);
  edit.items[0].sets[0].kg = "22";
  const b = commit(a, edit, 9500);
  assert.equal(b.active, a.active);
  assert.equal(b.history.length, 1);
  assert.equal(b.history[0].end, 3500);
  assert.equal(stats(b.history, library).volume, 220);
});
test("storage roundtrip and rejected malformed files", () => {
  const [d, w] = create();
  const saved = commit(d, w, 3500);
  assert.deepEqual(
    decode(JSON.stringify(saved)),
    JSON.parse(JSON.stringify(saved)),
  );
  for (const patch of [
    { version: 3 },
    { plans: [{}] },
    { custom: [library[0]] },
    { p: { ...d.p, goal: 999 } },
    { history: [{ ...w, index: 83 }] },
  ])
    assert.throws(() => decode(JSON.stringify({ ...saved, ...patch })));
  assert.throws(() => decode("{xxx"));
});
test("timer tracks spent time when changed or skipped", () => {
  const [, a] = create(),
    w = rest(a, 90, 1000);
  assert.equal(seconds(w, 4000), 87);
  const r = rest(w, 102, 4000);
  assert.equal(settle(r, 8000).rested, 7000);
  assert.equal(settle(r, 200000).rested, 105000);
  assert.equal(seconds(rest(a, 0), 1000), 0);
  assert.equal(duration({ ...w, paused: 5000, idle: 2000 }, 999999), 2000);
});
test("invalid sets and empty workout never saved", () => {
  const [d, a] = create();
  assert.throws(() => commit(d, start(plan(), []), 900));
  for (const reps of ["-3", "2.5", "0", "Infinity"])
    assert.ok(!valid({ ...entry(), kg: "1", reps }));
  assert.ok(!valid({ ...entry(), kg: "20", reps: "3", rpe: "11" }));
});
test("distance and time excluded from repetition volume", () => {
  const [d, w] = create();
  w.items[0].id = key(5, 3);
  const v = stats([w], library);
  assert.equal(v.volume, 0);
  assert.equal(v.sets, 1);
  assert.equal(v.reps, 0);
});
test("local dates across a year boundary", () =>
  assert.equal(day(monday(+new Date(2027, 0, 1))), "2026-12-28"));
test("idle session freezes at last action and respects rest", () => {
  const [, w] = create();
  w.lastAction = 12000;
  w.until = 72000;
  assert.equal(pauseIfIdle(w, 1871999), w);
  const paused = pauseIfIdle(w, 1872000);
  assert.equal(paused.paused, 72000);
  assert.equal(pauseIfIdle(paused, 9000000), paused);
});
test("plan renames retain history and identical labels stay separate", () => {
  const [d, w] = create();
  const list = planFilters(
    [{ ...d.plans[0], name: "A" }],
    [w, { ...w, name: "B" }, { ...w, plan: "independent", name: "A" }],
  );
  assert.equal(list.length, 2);
  assert.notEqual(list[0].label, list[1].label);
  assert.ok(list.every((v) => v.label.startsWith("A")));
});
