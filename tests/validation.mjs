import { test } from "node:test";
import assert from "node:assert/strict";
import {
  check,
  decode,
  initial,
  start,
  entry,
  validDay,
  validRange,
} from "../src/domain.ts";

const clone = () => JSON.parse(JSON.stringify(initial()));

test("legit state passes check, including backup photos/kind extras", () => {
  const d = clone();
  assert.equal(check(d), d);
  const backup = { ...clone(), photos: {}, kind: "plan" };
  assert.equal(check(backup), backup);
  assert.ok(decode(JSON.stringify(clone())));
});

test("extra fields are rejected at every level", () => {
  for (const mutate of [
    (d) => (d.evil = 1),
    (d) => (d.p.evil = 1),
    (d) => (d.plans[0].evil = 1),
    (d) => (d.plans[0].items[0].evil = 1),
    (d) => (d.weights = [{ day: "2026-01-01", kg: 80, waist: "", arm: "", x: 1 }]),
  ]) {
    const d = clone();
    mutate(d);
    assert.throws(() => check(d));
  }
  const d = clone();
  const w = start(d.plans[0], [], 1000);
  w.end = 2000;
  w.items = [{ ...w.items[0], sets: [{ ...entry(), kg: "10", reps: "8", done: true }] }];
  d.history = [{ ...w, evil: 1 }];
  assert.throws(() => check(d));
  d.history = [
    {
      ...w,
      items: [
        {
          ...w.items[0],
          sets: [{ ...entry(), kg: "10", reps: "8", done: true, evil: 1 }],
        },
      ],
    },
  ];
  assert.throws(() => check(d));
});

test("giant strings are rejected, generous legit ones pass", () => {
  for (const mutate of [
    (d) => (d.p.name = "x".repeat(201)),
    (d) => (d.p.height = "x".repeat(21)),
    (d) => (d.plans[0].name = "x".repeat(201)),
    (d) => (d.plans[0].folder = "x".repeat(201)),
    (d) => (d.plans[0].items[0].range = "x".repeat(41)),
    (d) => (d.plans[0].items[0].note = "x".repeat(2001)),
    (d) => (d.plans[0].items[0].load = "1".repeat(21)),
  ]) {
    const d = clone();
    mutate(d);
    assert.throws(() => check(d));
  }
  const d = clone();
  d.p.name = "x".repeat(200);
  d.plans[0].items[0].note = "x".repeat(2000);
  assert.equal(check(d), d);
});

test("selected and favorites must exist", () => {
  const d = clone();
  d.selected = "nope";
  assert.throws(() => check(d));
  const e = clone();
  e.favorites = ["rf-99-99"];
  assert.throws(() => check(e));
  const f = clone();
  f.favorites = ["rf-0-0"];
  assert.equal(check(f), f);
});

test("custom exercise secondary/level are validated", () => {
  const base = { id: "custom-1", name: "Teste|Test", g: 0, e: 0 };
  for (const bad of [
    { secondary: [99] },
    { secondary: [1, 1] },
    { secondary: "1" },
    { level: 3 },
    { level: -1 },
    { evil: 1 },
  ]) {
    const d = clone();
    d.custom = [{ ...base, ...bad }];
    assert.throws(() => check(d));
  }
  const d = clone();
  d.custom = [{ ...base, secondary: [1, 2], level: 2, mode: 0, tip: "ok" }];
  assert.equal(check(d), d);
});

test("validDay rejects nonexistent dates", () => {
  assert.equal(validDay("2026-02-28"), true);
  assert.equal(validDay("2024-02-29"), true);
  assert.equal(validDay("2026-02-29"), false);
  assert.equal(validDay("2026-02-31"), false);
  assert.equal(validDay("2026-13-01"), false);
  assert.equal(validDay("31/12/2026"), false);
  assert.equal(validDay(""), false);
});

test("validRange accepts targets and rejects nonsense", () => {
  for (const ok of ["8–12", "8-12", "10", "30–60s", " 6 — 8 ", "100–200m"])
    assert.equal(validRange(ok), true, ok);
  for (const bad of ["", "abc", "0", "100-1", "8-", "-12", "8–12–15"])
    assert.equal(validRange(bad), false, bad);
});
