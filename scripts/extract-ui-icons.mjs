// Cut the small UI glyphs out of the approved icon sheet into transparent masters under assets/Artwork/ui.
// The sheet has an opaque black matte; each glyph has a white sticker outline, so the matte is removed by
// flood fill from the sheet edge and the anti-aliased outline edge is recovered as alpha.
import { Buffer } from "node:buffer";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const sheet = resolve(root, "assets/Artwork/Navigation/navigation-ui-icon-sheet.png");
// Rows three and four of the sheet, left to right. Row three's text labels are separate shapes and are skipped.
const rows = [
  ["back", "home", "next", "audio", "speak", "retry", "check", "cancel", "info", "help"],
  ["menu", "notification", "mail", "language", "star", "shell", "lock", "unlock", "profile", "exit"],
];

const { data, info } = await sharp(sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const at = (p) => p * 4;
const isMatte = (p) => data[at(p)] < 40 && data[at(p) + 1] < 40 && data[at(p) + 2] < 40;

// Matte = dark pixels connected to the sheet border.
const matte = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const p = stack.pop();
  if (matte[p] || !isMatte(p)) continue;
  matte[p] = 1;
  const x = p % W, y = (p / W) | 0;
  if (x > 0) stack.push(p - 1);
  if (x < W - 1) stack.push(p + 1);
  if (y > 0) stack.push(p - W);
  if (y < H - 1) stack.push(p + W);
}

// Connected shapes that remain, with their bounds.
const owner = new Int32Array(W * H).fill(-1);
const shapes = [];
for (let p = 0; p < W * H; p++) {
  if (matte[p] || owner[p] >= 0) continue;
  const shape = { x0: W, y0: H, x1: 0, y1: 0, size: 0, id: shapes.length };
  shapes.push(shape);
  const fill = [p];
  while (fill.length) {
    const q = fill.pop();
    if (matte[q] || owner[q] >= 0) continue;
    owner[q] = shape.id;
    shape.size++;
    const x = q % W, y = (q / W) | 0;
    shape.x0 = Math.min(shape.x0, x); shape.x1 = Math.max(shape.x1, x);
    shape.y0 = Math.min(shape.y0, y); shape.y1 = Math.max(shape.y1, y);
    if (x > 0) fill.push(q - 1);
    if (x < W - 1) fill.push(q + 1);
    if (y > 0) fill.push(q - W);
    if (y < H - 1) fill.push(q + W);
  }
}
// Glyphs are the large, roughly square shapes in the lower half; labels are short and wide.
const glyphs = shapes.filter((s) => s.y0 > H * 0.55 && s.size > 8000 && (s.y1 - s.y0) > 100);
const bands = [glyphs.filter((s) => s.y0 < H * 0.78), glyphs.filter((s) => s.y0 >= H * 0.78)]
  .map((band) => band.sort((a, b) => a.x0 - b.x0));
bands.forEach((band, i) => {
  if (band.length !== rows[i].length) throw new Error(`Row ${i + 3}: expected ${rows[i].length} glyphs, found ${band.length}`);
});

await mkdir(resolve(root, "assets/Artwork/ui"), { recursive: true });
for (const [r, band] of bands.entries()) {
  for (const [c, shape] of band.entries()) {
    const pad = 3;
    const x0 = Math.max(0, shape.x0 - pad), y0 = Math.max(0, shape.y0 - pad);
    const w = Math.min(W, shape.x1 + pad + 1) - x0, h = Math.min(H, shape.y1 + pad + 1) - y0;
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y0 + y) * W + (x0 + x), o = (y * w + x) * 4;
      if (owner[p] !== shape.id) continue;
      let [red, green, blue] = [data[at(p)], data[at(p) + 1], data[at(p) + 2]];
      let alpha = 255;
      // Outline pixels touching the matte blend white over black: alpha is their brightness.
      const edge = [-2, -1, 1, 2].some((d) => matte[p + d] || matte[p + d * W]);
      const spread = Math.max(red, green, blue) - Math.min(red, green, blue);
      if (edge && spread < 48) {
        alpha = Math.round((red + green + blue) / 3);
        red = green = blue = 255;
      }
      out[o] = red; out[o + 1] = green; out[o + 2] = blue; out[o + 3] = alpha;
    }
    const side = Math.max(w, h);
    const name = rows[r][c];
    await sharp(out, { raw: { width: w, height: h, channels: 4 } })
      .extend({ top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2), left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 }).toFile(resolve(root, `assets/Artwork/ui/ui-${name}.png`));
    console.log(`ui-${name}.png ${side}x${side}`);
  }
}
// The sheet's back glyph is clipped by the sheet edge; it mirrors "next", so derive it from that clean cut.
await sharp(resolve(root, "assets/Artwork/ui/ui-next.png")).flop().png({ compressionLevel: 9 })
  .toFile(resolve(root, "assets/Artwork/ui/ui-back.png"));
console.log("ui-back.png mirrored from ui-next.png");
