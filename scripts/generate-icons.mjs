// Derives web/PWA icon sizes in public/ from the master assets/favicon.png.
import sharp from "sharp";
const sizes = { "favicon-48.png": 48, "apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512 };
for (const [name, size] of Object.entries(sizes))
  await sharp("assets/favicon.png").resize(size, size).png({ compressionLevel: 9 }).toFile(`public/${name}`);
console.log("Generated", Object.keys(sizes).join(", "));
