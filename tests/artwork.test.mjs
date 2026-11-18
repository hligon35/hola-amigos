import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const file = fileURLToPath(new URL("../src/game/artwork.ts", import.meta.url));
const imports = [];
const module = { exports: {} };
const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
vm.runInNewContext(compiled, {
  exports: module.exports,
  require: (path) => { const full = resolve(dirname(file), path); imports.push(full); return full; },
});
const { characterArt, characters, companionIdentity, explorerArt, navigation, badgeArtwork } = module.exports;

test("every bundled artwork reference exists and is a PNG, excluding drafts and sheets", () => {
  assert.ok(imports.length > 60);
  for (const file of imports) {
    assert.ok(existsSync(file), file);
    assert.equal(readFileSync(file).subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
    assert.doesNotMatch(file, /draft|preview|sheet/i);
  }
});
test("missing poses retain the correct character and unavailable pets retain the procedural fallback", () => {
  assert.equal(characterArt("coral", "resting"), characters.coral.neutral);
  assert.equal(characterArt("sunny", "encouraging"), characters.sunny.neutral);
  assert.equal(characterArt("keeper", "speaking"), characters.keeper.neutral);
  for (const pose of ["neutral", "happy", "thinking", "encouraging", "celebrate", "speaking", "resting"]) {
    assert.ok(characterArt("market", pose).endsWith(`pet-market-${pose}.png`));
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
