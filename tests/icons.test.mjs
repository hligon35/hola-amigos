import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";

test("launcher and web icons have correct sizes, opaque purple corners and no white halo", async () => {
  const files = { "assets/app-icon.png": 1024, "public/apple-touch-icon.png": 180, "public/icon-192.png": 192, "public/icon-512.png": 512, "public/favicon-48.png": 48 };
  for (const [file, size] of Object.entries(files)) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.width, size, file);
    assert.equal(info.height, size, file);
    for (let offset = 3; offset < data.length; offset += 4) assert.equal(data[offset], 255, `${file}: opaque`);
    for (const [x, y] of [[0, 0], [0, size - 1], [size - 1, 0], [size - 1, size - 1]]) {
      const offset = (y * size + x) * 4;
      assert.ok(data[offset + 1] < 80 && data[offset + 2] > data[offset + 1], `${file}: purple corner`);
    }
  }
  const config = JSON.parse(await readFile("app.json", "utf8"));
  assert.equal(config.expo.icon, "./assets/app-icon.png");
});
