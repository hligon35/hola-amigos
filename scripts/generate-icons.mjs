// Preserve the original brand art while deriving opaque, square launcher icons.
import sharp from "sharp";

const { data, info } = await sharp("assets/favicon.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
// The supplied master has white padding outside its baked rounded purple tile.
// Extend the purple edge of each row instead of enlarging the white halo.
const isPurple = (offset) => data[offset] < 140 && data[offset + 1] < 65 && data[offset + 2] < 235;
const boundaries = [];
for (let y = 0; y < info.height; y++) {
  const row = y * info.width * 3;
  let left = 0;
  let right = info.width - 1;
  while (left < info.width && !isPurple(row + left * 3)) left++;
  while (right >= left && !isPurple(row + right * 3)) right--;
  boundaries.push([left, right]);
  const fallback = [38, 6, 88];
  const leftColor = left < info.width ? Array.from(data.subarray(row + Math.min(left + 12, info.width - 1) * 3, row + Math.min(left + 12, info.width - 1) * 3 + 3)) : fallback;
  const rightColor = right >= left ? Array.from(data.subarray(row + Math.max(right - 12, 0) * 3, row + Math.max(right - 12, 0) * 3 + 3)) : fallback;
  for (let x = 0; x < left; x++) data.set(leftColor, row + x * 3);
  for (let x = right + 1; x < info.width; x++) data.set(rightColor, row + x * 3);
}

// Smooth only the extended padding; keep every pixel of the central artwork sharp.
const smooth = await sharp(data, { raw: info }).blur(18).raw().toBuffer();
for (let y = 0; y < info.height; y++) {
  const row = y * info.width * 3;
  const [left, right] = boundaries[y];
  for (let x = 0; x < info.width; x++) {
    const distance = Math.min(x - left, right - x);
    if (distance < 12) {
      const offset = row + x * 3;
      const original = Math.max(0, distance / 12);
      for (let channel = 0; channel < 3; channel++) {
        data[offset + channel] = Math.round(data[offset + channel] * original + smooth[offset + channel] * (1 - original));
      }
    }
  }
}
// Six percent larger, with platform rounding left to the operating system.
const enlarged = 1086;
const master = await sharp(data, { raw: info }).resize(enlarged, enlarged)
  .extract({ left: 31, top: 31, width: 1024, height: 1024 }).png().toBuffer();
await sharp(master).toFile("assets/app-icon.png");
const sizes = { "favicon-16.png": 16, "favicon-32.png": 32, "favicon-48.png": 48, "apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512 };
for (const [name, size] of Object.entries(sizes)) {
  await sharp(master).resize(size, size).png({ compressionLevel: 9 }).toFile(`public/${name}`);
}
console.log("Generated square app master and web icons without white corner padding.");
