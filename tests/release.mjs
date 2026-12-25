import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  start,
  entry,
  commit,
  decode,
  validateDates,
  setRest,
  progression,
} from "../src/domain.ts";
import { library } from "../src/catalog.ts";
import { pose } from "../src/pose.ts";
const d = initial(),
  w = start(d.plans[0], [], 1000),
  e = { ...entry(), done: true, kg: "40", reps: "12" };
w.items[0].sets[0] = e;
const saved = commit(d, w, 3000);
test("reject empty and incomplete history", () => {
  for (const items of [[], start(d.plans[0], [], 1000).items]) {
    assert.throws(() =>
      decode(
        JSON.stringify({ ...saved, history: [{ ...saved.history[0], items }] }),
      ),
    );
  }
});
test("future timestamps never imported", () => {
  assert.throws(() => validateDates(saved, 2999));
  validateDates(saved, 3000);
});
test("undoing an unrelated set preserves rest", () => {
  const a = setRest(w, "a", 1, false, 90, 1000);
  assert.equal(setRest(a, "a", 0, true, 90, 2000), a);
  assert.equal(setRest(a, "b", 1, true, 90, 2000), a);
  assert.equal(setRest(a, "a", 1, true, 90, 2000).until, 0);
});
test("old profile migrates, no loss of workout", () => {
  const old = structuredClone(saved);
  for (const k of ["accent", "light", "autoplay"]) delete old.p[k];
  assert.deepEqual(
    decode(JSON.stringify(old)),
    JSON.parse(JSON.stringify(saved)),
  );
});
test("progression requires two comparable completed sessions", () => {
  const z = w.items[0],
    row = Array(z.n).fill(e);
  assert.equal(progression(z, [row, row]), 41);
  for (const a of [
    [row],
    [row, [e]],
    [row, [...row, { ...e, rir: "1" }]],
    [row, [...row, { ...e, reps: "10" }]],
  ])
    assert.equal(progression(z, a), undefined);
});
test("smooth fractional frames and seamless HOLO loops", () => {
  for (const x of library) {
    for (const n of [0, 0.5, 9.5, 18.5, 28.5, 37.5]) {
      for (const { a, b, r } of pose(x, n))
        assert.ok([...a, ...b, r].every(Number.isFinite));
    }
    const end = pose(x, 38);
    pose(x, 0).forEach(({ a, b }, i) => {
      for (const key of ["a", "b"])
        assert.ok(
          Math.hypot(
            ...end[i][key].map((v, j) => v - (key === "a" ? a : b)[j]),
          ) < 0.001,
          x.id,
        );
    });
  }
});
