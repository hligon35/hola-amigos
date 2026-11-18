import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const catalog = JSON.parse(await readFile(new URL("assets/Artwork/catalog.json", root), "utf8"));

test("all 255 static delivery entries have valid files, dimensions and checksums", async () => {
  assert.equal(catalog.length, 255);
  assert.equal(new Set(catalog.map((entry) => `${entry.group}/${entry.id}`)).size, 255);
  for (const entry of catalog) {
    assert.match(entry.path, /^(assets|public)\//);
    assert.doesNotMatch(entry.path, /\.\.|draft|preview|sheet/i);
    const data = await readFile(new URL(entry.path, root));
    assert.equal(createHash("sha256").update(data).digest("hex"), entry.sha256, entry.path);
    const image = await sharp(data).metadata();
    assert.equal(image.width, entry.width, entry.path);
    assert.equal(image.height, entry.height, entry.path);
    if (entry.transparent && entry.format === "PNG") {
      assert.ok(image.hasAlpha, entry.path);
      assert.ok((await sharp(data).stats()).channels.at(-1).min < 255, entry.path);
    }
    if (entry.group === "vocabulary" && /^ball-/.test(entry.id)) {
      const crop = await sharp(data).ensureAlpha().extract({ left: 352, top: 352, width: 64, height: 64 }).png().toBuffer();
      const center = await sharp(crop).stats();
      // Permit 8-bit compositing rounding while rejecting visible translucent patches.
      assert.ok(center.channels.at(-1).min >= 250, `${entry.id} has a translucent center`);
    }
    if (entry.format === "SVG") assert.doesNotMatch(data.toString("utf8"), /data:image|<image\b/i);
  }
});

test("later-chapter clothing reuses the declared species master on the same canvas", () => {
  const reused = catalog.filter((entry) => entry.reusedFrom);
  assert.equal(reused.length, 28);
  for (const entry of reused) {
    const master = catalog.find((candidate) => candidate.group === "equipment" && candidate.id === entry.reusedFrom);
    assert.ok(master, entry.id);
    assert.equal(entry.sha256, master.sha256, entry.id);
    assert.equal(entry.width, 1024);
    assert.equal(entry.height, 1024);
  }
});
