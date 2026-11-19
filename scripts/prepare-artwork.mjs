// Keep the original art intact; bundle PNG derivatives sized for their UI roles.
import { readFile, mkdir, writeFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const registry = await readFile(resolve(root, "src/game/artwork.ts"), "utf8");
const paths = [...new Set([...registry.matchAll(/require\("\.\.\/\.\.\/assets\/runtime\/([^\"]+)"\)/g)].map((m) => m[1]))].sort();
let sourceBytes = 0;
let outputBytes = 0;
for (const path of paths) {
  const source = resolve(root, "assets/Artwork", path === "brand/wordmark.png" ? "brand/wordmark.svg" : path);
  const output = resolve(root, "assets/runtime", path);
  const edge = path.startsWith("worlds/") ? (path.endsWith("journey-map.png") ? 1536 : path.endsWith("-background.png") ? 768 : path.endsWith("-island.png") ? 256 : 480)
    : path.startsWith("brand/") ? 576
    : path.endsWith("empty-pet.png") ? 384
    : path.startsWith("Scenery/") ? 960
    : path.startsWith("equipment/") ? 384
    : path.startsWith("vocabulary/") ? 288
    : path.startsWith("activity-icons/") ? 192
    : path.startsWith("activities/") ? 320
    : path.endsWith("sanctuary-pet-house.png") ? 450
    : path.startsWith("Navigation/") ? 144
    : path.startsWith("Badges and Rewards/") ? 192
    : path.includes("Illustrations/") ? 576
    : path.startsWith("ui/") ? 96
    : path.startsWith("Players/") ? 288 : 432;
  const quantize = ["worlds/", "equipment/", "vocabulary/", "activities/", "activity-icons/"].some((group) => path.startsWith(group));
  await mkdir(dirname(output), { recursive: true });
  await sharp(source).resize(edge, edge, { fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9, ...(quantize ? { palette: true, quality: 85, effort: 7 } : {}) }).toFile(output);
  sourceBytes += (await stat(source)).size;
  outputBytes += (await stat(output)).size;
}
await writeFile(resolve(root, "assets/runtime/manifest.json"), JSON.stringify({
  files: paths.length, sourceBytes, outputBytes,
}, null, 2) + "\n");
console.log(`Prepared ${paths.length} runtime images: ${(sourceBytes / 1e6).toFixed(1)} MB → ${(outputBytes / 1e6).toFixed(1)} MB`);
