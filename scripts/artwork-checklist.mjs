import { readFile, writeFile } from "node:fs/promises";
import { missions, items } from "../src/game/content.ts";
const assets = [];
const add = (
  group,
  id,
  description,
  size,
  format = "PNG/WebP alpha",
  source = "Original illustration",
) =>
  assets.push({
    group,
    id,
    path: `assets/art/${group}/${id}.${format === "SVG" ? "svg" : "png"}`,
    description,
    size,
    format,
    source,
  });
const actors = [
  ["companion-coral", "Coral axolotl companion"],
  ["companion-moon", "Moon axolotl companion"],
  ["companion-sunny", "Sunny axolotl companion"],
  ["pet-dock", "Dock puppy"],
  ["pet-cafe", "Café kitten"],
  ["pet-lagoon", "Lagoon axolotl"],
  ["pet-market", "Market puppy"],
  ["pet-park", "Park kitten"],
  ["pet-festival", "Festival axolotl"],
  ["keeper", "Market keeper"],
];
const states = [
  "neutral",
  "happy",
  "thinking",
  "encouraging",
  "celebrate",
  "speaking",
  "resting",
];
for (const [id, label] of actors)
  for (const state of states)
    add("characters", `${id}-${state}`, `${label}: ${state} pose`, "1024×1024");
for (const m of missions) {
  add(
    "worlds",
    `${m.id}-island`,
    `${m.place}: isolated island map tile`,
    "1024×1024",
  );
  add(
    "worlds",
    `${m.id}-background`,
    `${m.place}: environment with clear interaction space`,
    "2732×2048",
    "PNG/WebP",
  );
  add(
    "worlds",
    `${m.id}-mission`,
    `${m.title}: mission opening vignette`,
    "1600×1200",
  );
  add(
    "worlds",
    `${m.id}-rescue`,
    `${m.pet}: safe rescue/homecoming vignette`,
    "1600×1200",
  );
}
add(
  "worlds",
  "journey-map",
  "Ocean/map backdrop for all current chapters across three difficulty bands",
  "2048×4096",
  "PNG/WebP",
);
for (const [id, label] of [
  ["sky", "Sanctuary sky/back wall"],
  ["ground", "Sanctuary floor/garden ground"],
  ["foreground", "Sanctuary decorative foreground"],
  ["empty-pet", "Friendly empty pet-space silhouette"],
])
  add("sanctuary", id, label, id === "empty-pet" ? "512×512" : "2732×2048");
for (const name of ["cozy", "ocean", "sunny"])
  add(
    "equipment",
    `${name}-bed`,
    `${name} bed sprite; use cropped derivative as shop thumbnail`,
    "1024×768",
  );
for (const i of items.filter((x) => x.type === "decoration"))
  add(
    "equipment",
    i.id,
    `${i.name}: transparent scene sprite; use cropped shop thumbnail`,
    "1024×1024",
  );
for (const i of items.filter((x) => x.type === "outfit")) {
  add(
    "equipment",
    `${i.id}-thumbnail`,
    `${i.name}: isolated shop item`,
    "512×512",
  );
  for (const m of missions)
    add(
      "equipment",
      `${i.id}-${m.id}`,
      `${i.name}: overlay aligned to ${m.pet} (${m.id})`,
      "1024×1024",
    );
}
for (const [id, label] of [
  ["ball-red", "Red ball"],
  ["ball-blue", "Blue ball"],
  ["ball-yellow", "Yellow ball"],
  ["ball-green", "Green ball"],
  ["apple", "Apple"],
  ["bread", "Bread"],
  ["water", "Glass of water"],
  ["milk", "Milk in a bowl"],
  ["bowl", "Empty bowl"],
  ["food", "Pet-food bowl"],
  ["bubble", "Bubble"],
  ["family", "Family group"],
  ["creature-small", "Small creature"],
  ["creature-big", "Large matching creature"],
  ["music", "Music notes/instrument"],
  ["apple-basket", "Basket of five countable apples"],
  ["shell", "Shell beach prop"],
])
  add("vocabulary", id, label, "768×768");
for (const [id, label] of [
  ["greet", "Greeting/wave"],
  ["introduce", "Introduce yourself"],
  ["thanks", "Say thank you"],
  ["please", "Ask politely"],
  ["hungry", "Hungry pet"],
  ["drink", "Drink water"],
  ["eat", "Eat a snack"],
  ["play", "Play together"],
  ["rest", "Rest peacefully"],
  ["happy", "Happy feelings"],
  ["friends", "Friends helping each other"],
  ["directions", "Follow a trail"],
])
  add("activities", id, label, "1024×1024");
for (const [id, label] of [
  ["first-rescue", "First rescue"],
  ["cove-explorer", "Cove explorer"],
  ["festival-friend", "Festival friend"],
  ["memory-star", "Memory star"],
  ["sanctuary-stylist", "Sanctuary stylist"],
])
  add(
    "rewards",
    id,
    `${label} badge; unlocked full color and locked silhouette derived from same master`,
    "512×512",
  );
for (const [id, label] of [
  ["shell-currency", "Shell currency token"],
  ["reward-closed", "Closed reward chest"],
  ["reward-open", "Open reward chest"],
])
  add("rewards", id, label, "512×512");
for (const id of ["adventure", "practice", "sanctuary", "family", "settings"]) {
  add("navigation", id, `${id} approved PNG navigation art; selection is a runtime UI state`, "1254×1254", "PNG/WebP alpha");
  assets.at(-1).path = `assets/Artwork/Navigation/navigation-${id}.png`;
}
for (const [id, label, size, fmt] of [
  ["logo-mark", "Original brand symbol", "1024×1024", "SVG"],
  ["wordmark", "HolaVerse wordmark", "1600×600", "SVG"],
  [
    "splash-emblem",
    "Centered splash/loading emblem",
    "1024×1024",
    "PNG/WebP alpha",
  ],
  [
    "app-icon",
    "iOS app icon, opaque square, no baked rounded corners",
    "1024×1024",
    "PNG",
  ],
  ["pwa-192", "Web app icon", "192×192", "PNG"],
  ["pwa-512", "Web app icon", "512×512", "PNG"],
  [
    "pwa-maskable",
    "Maskable web icon with central 80% safe zone",
    "512×512",
    "PNG",
  ],
  ["apple-touch-icon", "Safari Home Screen icon", "180×180", "PNG"],
  ["favicon-32", "Browser tab icon", "32×32", "PNG"],
  ["favicon-16", "Small browser tab icon", "16×16", "PNG"],
  ["social-card", "Link preview card", "1200×630", "PNG/WebP"],
])
  add(
    "brand",
    id,
    label,
    size,
    fmt,
    id === "logo-mark" || id === "wordmark" || id === "splash-emblem"
      ? "Original design"
      : "Derivative from approved brand master",
  );
// The checked catalog maps delivery entries to the current artwork folders.
const catalog = JSON.parse(await readFile(new URL("../assets/Artwork/catalog.json", import.meta.url), "utf8"));
for (const asset of assets) {
  const delivered = catalog.find((entry) => entry.group === asset.group && entry.id === asset.id);
  if (!delivered) throw new Error(`Artwork catalog missing ${asset.group}/${asset.id}`);
  asset.path = delivered.path;
}
const escape = (v) => '"' + String(v).replaceAll('"', '""') + '"';
await writeFile(
  "docs/ARTWORK-ASSETS.csv",
  [
    Object.keys(assets[0]).join(","),
    ...assets.map((a) => Object.values(a).map(escape).join(",")),
  ].join("\n") + "\n",
);
const counts = Object.fromEntries(
  [...new Set(assets.map((x) => x.group))].map((group) => [
    group,
    assets.filter((x) => x.group === group).length,
  ]),
);
const vocabulary = missions
  .map(
    (m) =>
      `### ${m.place}\n\n${m.challenges.map((q) => `- **${q.spanish}** — ${q.meaning} (${q.kind})`).join("\n")}`,
  )
  .join("\n\n");
await writeFile(
  "docs/ARTWORK.md",
  `# HolaVerse — complete artwork brief\n\nThis is the production artwork checklist for the current ${missions.length}-chapter app. All ${assets.length} static export entries are delivered. assets/Artwork/catalog.json maps the current files and checksums; the CSV uses those same paths. See artwork-production/COMPLETION.md for scope and validation. All artwork groups are connected in the app: characters, worlds, navigation, sanctuary scenery and equipment, lesson objects, activity spots, rewards and brand.\n\nThe manifest contains **${assets.length} export deliverables**. Export variants and platform derivatives are not all separate original drawings. Reuse character rigs, scene layers, crops, and palettes.\n\n| Group | Export entries |\n|---|---:|\n${Object.entries(
    counts,
  )
    .map(([k, v]) => `| ${k} | ${v} |`)
    .join(
      "\n",
    )}\n\n## Art direction\n\nWarm, playful original 2D characters with soft rounded shapes and expressive faces. Bright teal, lavender, coral, sky blue, and warm gold. Appealing to ages 9 and 12 without preschool styling. Original creatures only: do not copy Stitch, Roblox avatars, Duolingo characters, or their visual identities. Keep Spanish/English learning text in the app rather than embedding it in illustrations.\n\n## 1. Characters — 10 designs, 7 states each\n\n${actors.map(([id, label]) => `- **${label}** (\`${id}\`)`).join("\n")}\n\nEvery design needs: **neutral, happy, thinking, encouraging/retry, celebrate, speaking, and resting**. Encouraging expressions should feel supportive, never disappointed or angry. Deliver transparent 1024×1024 PNG/WebP pose exports, consistent feet baseline, centered pivot, full ears/tail/gills inside the canvas, and about 10% breathing room.\n\nSeparate animation-source brief (not included in these static exports): layered source/rig parts include body, head, eyes/open/blink, mouth/rest/talk, cheeks, limbs/paws, ears/gills, tail, and outfit attachment points. Suggested loops: idle 2–3 seconds, blink, talk 2–3 mouth frames, success hop under 0.6 seconds, gentle puzzled tilt under 0.4 seconds, and cozy rest. These can replace the code motion later; they are not extra AI features.\n\n## 2. Adventure environments\n\nFor each of the **${missions.length} current chapter locations**, deliver one isolated island tile, one environment background, one mission vignette, and one rescue/homecoming vignette: **${missions.length * 4} exports**. Add one tall ocean journey-map backdrop. The chapter locations and learning coverage below come from the current game content.\n\nLocations: dock/beach and lost ball; kitten café with bowls; lagoon with bubbles and axolotl family; produce market and keeper; park with branching trail/playground; festival plaza with music and friends. Use clear foreground interaction zones and simple, low-detail text-safe areas. Background master 2732×2048 with a centered portrait-safe crop; island 1024×1024 transparent; vignette 1600×1200 transparent. Keep essential clues separate from backgrounds.\n\n## 3. Sanctuary and equipment\n\n- Sky/back-wall, ground, and foreground layers, plus a friendly empty-pet placeholder: **4 exports**.\n- Cozy, Ocean, and Sunny beds: **3 sprites**, with cropped shop thumbnails from the same masters.\n- Sanctuary garden and Bubble castle: **2 scene sprites**, with reused cropped thumbnails.\n- Explorer bandana and Starry scarf: **2 shop thumbnails** and **12 pet-aligned overlays** (each outfit fitted to all six rescue pets).\n- Keep bed, outfit, and decoration layers separate. Outfit overlays use the pet's exact 1024×1024 canvas, anchor, and baseline.\n\n## 4. Lesson objects — 17 illustrations\n\nRed, blue, yellow, and green balls; apple; bread; glass of water; milk bowl; empty bowl; pet-food bowl; bubble; family group; matching small and large creatures; music notes/instrument; basket with five clearly countable apples; beach shell. Deliver isolated transparent 768×768 images, consistent angle/lighting, and obvious visual distinctions.\n\n## 5. Activity illustrations — 12 spots\n\nGreeting/wave, introduce yourself, say thank you, ask politely, hungry pet, drink water, eat a snack, play together, rest peacefully, happy feelings, friends helping one another, and follow a trail. Deliver transparent 1024×1024 spots. Reuse the approved character designs.\n\n## 6. Rewards and navigation\n\n- Five badge masters: First rescue, Cove explorer, Festival friend, Memory star, Sanctuary stylist. Generate locked silhouettes from the same masters.\n- Shell currency, closed reward chest, open reward chest: 3 assets.\n- Five original navigation glyphs: Adventure, Practice, Sanctuary, Family, Settings. Selection and focus indicators belong in code; retain the approved full-color PNG masters.\n- Checkmarks, retry arrows, locks, play/speaker buttons, progress tracks, dotted paths, sparkles, and confetti are already procedural or can use a consistent vector icon set; no separate painted images are required.\n\n## 7. Branding and app delivery\n\nLogo mark, wordmark, splash emblem, 1024×1024 opaque iOS app icon, PWA 192 and 512 icons, maskable 512 icon, 180 Apple touch icon, 32 and 16 favicons, and a 1200×630 social sharing card. App icon variants derive from the approved logo master. Keep platform corners and masks outside the source art.\n\n## 8. Curriculum coverage\n\nUse these phrases to check that illustrations communicate the intended idea. Use reusable objects and activities rather than a separate text-heavy picture for every question. Proper names remain runtime text.\n\n${vocabulary}\n\n## Delivery and integration\n\n- Supply editable source (Figma/Illustrator/PSD or equivalent), sRGB exports, transparent backgrounds for characters/objects, and optimized PNG/WebP. Use SVG for editable brand vectors and retain the approved PNG navigation masters.\n- Use lowercase kebab-case paths listed in ARTWORK-ASSETS.csv. CSV entries enumerate all poses and fitted overlays individually.\n- For each export, provide purpose, alt description, crop/safe zone, and anchor/pivot metadata. Provide a contact sheet for approval.\n- For character animation, deliver editable rig/source plus a sprite atlas or agreed runtime format; confirm playback tooling before exporting proprietary animation files. Static pose exports remain usable without another dependency.\n- Verify every character/outfit alignment on iPhone and iPad. Test locked, selected, success, retry, and reduced-motion states.\n- Production order: approve a style sheet and one companion; complete one puppy/kitten/axolotl set; world/sanctuary backgrounds; remaining character variants; equipment and vocabulary; brand exports and final polish.\n\n## Already handled outside artwork\n\nGreen/coral answer states with symbols, bounce/wobble feedback, progress fills, shell flights, sparkles, badge announcements, button press motion, page entrances, speech-bubble transitions, simple character bobbing, and sound/haptic controls are implemented in code. Three original synthesized game chimes are bundled; they do not require visual artwork.\n`,
);
console.log(JSON.stringify({ total: assets.length, groups: counts }));
