import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
const root = "dist";
const html = await readFile(join(root, "index.html"), "utf8");
const additions =
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#166b58"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="HolaVerse"><meta property="og:title" content="HolaVerse"><meta property="og:description" content="Learn Spanish, rescue new friends and build a world of your own."><meta property="og:image" content="https://hola.alphazonelabs.com/social-card.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">';
await writeFile(
  join(root, "index.html"),
  html.replace("</head>", `${additions}<style>button:focus-visible,[role="button"]:focus-visible,[role="tab"]:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #177b70!important;outline-offset:3px}</style></head>`),
);
async function walk(dir) {
  const paths = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) paths.push(...(await walk(path)));
    else if (!path.endsWith(".map") && !path.endsWith("/sw.js"))
      paths.push(path);
  }
  return paths;
}
const files = await walk(root);
const cacheVersion = createHash("sha256");
for (const file of files) cacheVersion.update(await readFile(file));
const cache = `hola-${cacheVersion.digest("hex").slice(0, 12)}`;
const paths = files.map((f) => "/" + f.slice(root.length + 1));
await writeFile(
  join(root, "sw.js"),
  `const CACHE=${JSON.stringify(cache)};const FILES=${JSON.stringify(paths)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hola-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(url.origin!==self.location.origin||url.pathname.startsWith('/api/')||event.request.method!=='GET')return;
if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return;}
event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));});
`,
);
console.log(`Prepared offline web app: ${files.length} assets, ${cache}`);
