import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
export function validateEasConfig(expo) {
  const id = expo.extra?.eas?.projectId;
  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  )
    throw new Error(
      "Link a real Expo project first: npx eas-cli@27.10.0 init, then npx eas-cli@27.10.0 update:configure.",
    );
  if (
    expo.updates?.url !== `https://u.expo.dev/${id}` ||
    expo.updates?.enabled === false
  )
    throw new Error(
      "OTA URL must match this Expo project. Run npx eas-cli@27.10.0 update:configure before building.",
    );
  if (expo.runtimeVersion?.policy !== "fingerprint")
    throw new Error(
      "Use fingerprint runtime policy to keep updates compatible with the native build.",
    );
  if (expo.ios?.bundleIdentifier !== "com.alphazonelabs.holaamigos")
    throw new Error(
      "Unexpected iOS bundle identifier; review signing configuration.",
    );
  return id;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const { expo } = JSON.parse(
      await readFile(new URL("../app.json", import.meta.url), "utf8"),
    );
    validateEasConfig(expo);
    console.log(
      "Expo project, iOS identity, and OTA runtime configuration validated.",
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
