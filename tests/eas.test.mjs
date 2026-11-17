import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateEasConfig } from "../scripts/verify-eas.mjs";
const id = "11111111-2222-4333-8444-555555555555";
const config = {
  extra: { eas: { projectId: id } },
  updates: { enabled: true, url: `https://u.expo.dev/${id}` },
  runtimeVersion: { policy: "fingerprint" },
  ios: { bundleIdentifier: "com.alphazonelabs.holaamigos" },
};
test("build preflight prevents unlinked projects and cross-project OTA URLs", () => {
  assert.equal(validateEasConfig(config), id);
  assert.throws(() => validateEasConfig({}));
  assert.throws(() =>
    validateEasConfig({
      ...config,
      updates: { url: "https://u.expo.dev/wrong" },
    }),
  );
  assert.throws(() =>
    validateEasConfig({ ...config, runtimeVersion: { policy: "appVersion" } }),
  );
});
test("standalone is independent of Metro and isolated from development updates", async () => {
  const eas = JSON.parse(
    await readFile(new URL("../eas.json", import.meta.url), "utf8"),
  );
  assert.equal(eas.build.standalone.developmentClient, false);
  assert.equal(eas.build.standalone.distribution, "internal");
  assert.notEqual(eas.build.standalone.channel, eas.build.development.channel);
  assert.equal(eas.build.development.developmentClient, true);
  assert.equal(eas.build.simulator.ios.simulator, true);
});
