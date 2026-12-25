import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { library } from "../src/catalog.ts";
import { pose } from "../src/pose.ts";
test("200 motions: paired atlases or articulated rigs, full cycle and static holds", () => {
  const atlas = readFileSync(
    new URL("../src/Library.tsx", import.meta.url),
    "utf8",
  )
    .split("const clips:")[1]
    .split("};")[0];
  const isometric = new Set([
    "rf-5-3",
    "rf-5-4",
    "rf-5-15",
    "rf-6-11",
    "rf-10-7",
  ]);
  const seen = new Set();
  let clips = 0;
  for (const x of library) {
    const line = atlas.split("\n").find((v) => v.includes('"' + x.id + '"'));
    if (line) {
      const paths = Array.from(
        line.matchAll(/require\("([^"]+)"\)/g),
        (m) => m[1],
      );
      assert.equal(paths.length, 2);
      for (const p of paths)
        assert.ok(existsSync(new URL("../src/" + p, import.meta.url)));
      clips++;
      continue;
    }
    const frames = Array.from({ length: 38 }, (_, i) => pose(x, i));
    for (const bones of frames) {
      assert.ok(bones.length > 15 && bones.some((b) => b.hot), x.id);
      for (const { a, b, r } of bones)
        assert.ok([...a, ...b, r].every(Number.isFinite) && r > 0, x.id);
    }
    if (!isometric.has(x.id)) assert.notDeepEqual(frames[0], frames[12], x.id);
    const key = JSON.stringify([frames[0], frames[12]]);
    assert.ok(!seen.has(key), x.id);
    seen.add(key);
  }
  assert.equal(clips, 10);
  assert.equal(seen.size, 190);
});
