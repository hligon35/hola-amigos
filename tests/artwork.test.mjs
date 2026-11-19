import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";
import sharp from "sharp";
import { missions } from "../src/game/content.ts";

const file = fileURLToPath(new URL("../src/game/artwork.ts", import.meta.url));
const imports = [];
const module = { exports: {} };
const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
vm.runInNewContext(compiled, {
  exports: module.exports,
  require: (path) => { const full = resolve(dirname(file), path).replaceAll("\\", "/"); imports.push(full); return full; },
});
const { characterArt, characters, companionIdentity, explorerArt, navigation, badgeArtwork, artwork, worldArt, worlds, ui, glyphArt } = module.exports;

test("every bundled artwork reference exists and is a PNG, excluding drafts and sheets", () => {
  assert.ok(imports.length > 60);
  for (const file of imports) {
    assert.ok(existsSync(file), file);
    assert.equal(readFileSync(file).subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
    assert.doesNotMatch(file, /draft|preview|sheet/i);
  }
});
test("every production character has seven distinct poses and unavailable pets retain the procedural fallback", () => {
  const poses = ["neutral", "happy", "thinking", "encouraging", "celebrate", "speaking", "resting"];
  assert.equal(Object.keys(characters).length, 10);
  for (const [identity, artwork] of Object.entries(characters)) {
    assert.equal(new Set(poses.map((pose) => characterArt(identity, pose))).size, 7, identity);
    for (const pose of poses) assert.equal(characterArt(identity, pose), artwork[pose], `${identity}/${pose}`);
  }
  assert.equal(characterArt("unavailable-pet", "happy"), undefined);
  assert.notEqual(characterArt("lagoon", "happy"), characterArt("coral", "happy"));
  assert.notEqual(characterArt("park", "happy"), characterArt("cafe", "happy"));
});
test("all selected companion names resolve and personal avatars tolerate punctuation", () => {
  for (const name of ["Coral axolotl", "Moon axolotl", "Sunny axolotl"]) assert.ok(characterArt(companionIdentity(name), "happy"));
  assert.equal(explorerArt("Lake’lynn"), explorerArt("Lakelynn"));
  assert.ok(explorerArt("Aubrey"));
  assert.equal(explorerArt("Another explorer"), undefined);
  assert.ok(navigation.pets);
  assert.ok(badgeArtwork["First rescue"]);
});

test("runtime art stays within display budgets and preserves portrait and landscape shapes", async () => {
  let bytes = 0;
  for (const file of imports) {
    const data = readFileSync(file);
    bytes += data.length;
    const image = await sharp(data).metadata();
    const edge = file.includes("/worlds/") ? (file.endsWith("journey-map.png") ? 1536 : file.endsWith("-background.png") ? 768 : file.endsWith("-island.png") ? 256 : 480)
      : file.includes("/brand/") ? 576 : file.endsWith("empty-pet.png") ? 384 : file.includes("/Scenery/") ? 960 : file.includes("Illustrations/") ? 576
      : file.includes("sanctuary-pet-house") ? 450 : file.includes("/Navigation/") ? 144
      : file.includes("Badges and Rewards") ? 192 : file.includes("/vocabulary/") ? 288 : file.includes("/activities/") ? 320
      : file.includes("/equipment/") ? 384 : file.includes("/ui/") ? 96 : file.includes("/Players/") ? 288 : 432;
    assert.ok(image.width <= edge && image.height <= edge, file);
    assert.ok(file.includes("/runtime/"), "Screens bundle derivatives, never source masters");
    if (file.includes("/Scenery/") && !file.endsWith("empty-pet.png")) assert.ok(Math.abs(image.width / image.height - 4 / 3) < 0.01, file);
    if (file.includes("full-body")) assert.ok(image.height > image.width, file);
  }
  assert.ok(bytes < 24_000_000, `Runtime artwork budget: ${bytes} bytes`);
});

test("every playable chapter has its own island, setting, opening and rescue artwork", () => {
  assert.equal(Object.keys(worlds).length, missions.length);
  for (const mission of missions) {
    for (const kind of ["island", "background", "mission", "rescue"]) {
      assert.ok(worldArt(mission.id, kind).endsWith(`${mission.id}-${kind}.png`));
    }
  }
  assert.equal(worldArt("missing-chapter", "island"), undefined);
  assert.ok(artwork.journeyMap.endsWith("journey-map.png"));
});

test("task 17 badges have distinct masters and chest states preserve real transparency", async () => {
  const names = ["First rescue", "Cove explorer", "Festival friend", "Memory star", "Sanctuary stylist"];
  assert.equal(new Set(names.map((name) => badgeArtwork[name])).size, 5);
  assert.notEqual(artwork.reward, artwork.rewardClosed);
  for (const file of [...names.map((name) => badgeArtwork[name]), artwork.shell, artwork.reward, artwork.rewardClosed]) {
    assert.equal((await sharp(file).metadata()).hasAlpha, true, file);
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(data[info.channels - 1], 0, `Corner should be transparent: ${file}`);
  }
});


test("UI sticker glyphs are clean cutouts from the icon sheet and map to their vector names", async () => {
  assert.equal(Object.keys(ui).length, 15);
  for (const [name, file] of Object.entries(ui)) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(data[info.channels - 1], 0, `${name}: transparent corner, no black matte`);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && data[i] < 30 && data[i + 1] < 30 && data[i + 2] < 30) dark++;
    assert.ok(dark < (info.width * info.height) * 0.01, `${name}: no leftover sheet background`);
  }
  assert.equal(glyphArt("check"), ui.check);
  assert.equal(glyphArt("refresh"), ui.retry);
  assert.equal(glyphArt("lock-outline"), ui.lock);
  assert.equal(glyphArt("lock-open"), ui.unlock);
  assert.notEqual(ui.lock, ui.unlock);
  assert.equal(glyphArt("arrow-back"), ui.back);
  assert.equal(glyphArt("shopping-bag"), undefined, "icons without a sticker keep the vector glyph");
});
