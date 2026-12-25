import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
import { uid, initial, start, entry, commit, decode } from "../src/domain.ts";

function setup() {
  const files = new Map(),
    images = new Map();
  const source = stripTypeScriptTypes(
    readFileSync(new URL("../src/archive.ts", import.meta.url), "utf8"),
  )
    .replace(/^import .*$/gm, "")
    .replace(/export /g, "");
  const repo = new Function(
    "uid",
    "journalFile",
    "send",
    source + ";return {savePack,saveRecords,addPack,backup,restorePictures}",
  )(
    uid,
    async (k, value) => {
      if (value === undefined) return images.get(k);
      if (value === null) images.delete(k);
      else images.set(k, value);
    },
    async (k, value) => files.set(k, value),
  );
  let d = initial();
  for (let i = 0; i < 12; i++) {
    const w = start(d.plans[0], [], 1000 + i * 2000);
    w.items[0].sets[0] = { ...entry(), done: true, reps: "5", kg: "12" };
    w.picture = uid();
    images.set(w.picture, [
      "data:image/jpeg;base64,/9j/AA==",
      "data:image/jpeg;base64,/9j/BB==",
    ]);
    if (i < 11) d = commit(d, w, w.start + 1000);
    else d.active = w;
  }
  return { d, repo, files, images };
}
test("photo packs restore active and completed sessions in any order, repeated import is safe", async () => {
  const { d, repo, files, images } = setup();
  await repo.saveRecords(d);
  await repo.savePack(d, 0);
  await repo.savePack(d, 1);
  let restored = decode(files.get("RepFlow-registros.json"));
  assert.ok(
    !restored.active.picture && !restored.history.some((w) => w.picture),
  );
  images.clear();
  for (const [n, count] of [
    [2, 2],
    [1, 10],
    [1, 0],
  ]) {
    const rows = JSON.parse(files.get("RepFlow-fotos-" + n + ".json")).entries;
    assert.equal(
      await repo.addPack(restored, rows, (state) => {
        restored = state;
        return true;
      }),
      count,
    );
  }
  assert.ok(
    restored.active.picture &&
      restored.history.every((w) => images.has(w.picture)),
  );
  assert.equal(images.size, 12);
});
test("incomplete or rejected import cleans up new photos", async () => {
  const { d, repo, files, images } = setup();
  await repo.saveRecords(d);
  await repo.savePack(d, 0);
  const restored = decode(files.get("RepFlow-registros.json"));
  const rows = JSON.parse(files.get("RepFlow-fotos-1.json")).entries;
  await assert.rejects(repo.addPack(restored, rows, () => false));
  rows[2].id = "unknown";
  await assert.rejects(repo.addPack(restored, rows, () => true));
  assert.equal(images.size, 12);
});
test("full backup restores every photo under fresh identifiers", async () => {
  const { d, repo, files, images } = setup();
  await repo.backup(d);
  images.clear();
  let restored;
  await repo.restorePictures(decode(files.get("RepFlow.json")), (v) => {
    restored = v;
    return true;
  });
  assert.equal(images.size, 12);
  assert.notEqual(d.active.picture, restored.active.picture);
  assert.ok(restored.history.every((w) => images.has(w.picture)));
});
