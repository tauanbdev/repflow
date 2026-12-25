import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { library } from "../src/catalog.ts";
test("Every exercise has two bundled frames with distinct Android resource names", () => {
  const source = readFileSync(
    new URL("../src/pictures.ts", import.meta.url),
    "utf8",
  );
  const names = new Set();
  for (const { id } of library) {
    const line = source
      .split("\n")
      .find((s) => s.startsWith(JSON.stringify(id) + ":"));
    assert.ok(line, id);
    for (const position of [0, 1]) {
      const file = id.replaceAll("-", "_") + "_" + position + ".webp";
      assert.ok(line.includes("/" + file + '"'), file);
      const bytes = readFileSync(
        new URL("../assets/exercises/" + file, import.meta.url),
      );
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      const androidName = file.toLowerCase().replace(/[^a-z0-9_]/g, "");
      assert.ok(!names.has(androidName), file);
      names.add(androidName);
    }
  }
  assert.equal(names.size, 400);
});
