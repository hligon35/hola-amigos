# Artwork integration

The app loads production PNG derivatives from `assets/runtime` through `src/game/artwork.ts`. Dependency installation generates these ignored files from the original files in `assets/Artwork`; use `npm run artwork:prepare` after source artwork changes. All references are static so Metro includes the artwork on web, iOS and Android. `Artwork` preserves aspect ratios and hides decorative duplicates from screen readers; controls and character containers retain their text labels. See `UI-AUDIT.md` for dimension budgets and validation limits.

## Connected screens

- Explorer selection: Aubrey and Lake’lynn full-body avatars chosen independently of the player’s nickname, plus the shared high-five illustration on the intro screen. Legacy profiles keep the name-based fallback until they choose a character.
- Journey and lessons: the selected Coral, Moon or Sunny companion floats above navigation. Its chat panel supplies hints, approved character dialogue and companion-selection thumbnails.
- Rescues and sanctuary: mission-specific dock puppy, café kitten, lagoon axolotl, market puppy, park kitten and festival axolotl. Rest care uses the resting pose. The pet house and three scenery layers form a decorative scene above readable sanctuary controls.
- Friendship map: market keeper responds to story success and retries.
- Navigation: adventure, practice, sanctuary, family and settings artwork replaces the corresponding generic icons while retaining button labels.
- Rewards: shell currency in the wallet and reward animation, open reward artwork, and earned badges. Existing reward rules and saved progress are unchanged.

## Missing artwork and fallbacks

All seven market puppy poses are connected to the market rescue and sanctuary. Coral’s production resting pose, Sunny’s encouraging pose, and the keeper’s speaking/resting poses are absent; requests use that same character’s neutral production pose. Drafts and preview sheets are never imported. Unknown characters return no artwork, so callers can keep their procedural fallback.

Island tiles and the map backdrop from task 11 are absent. The existing interactive journey map remains in use. Additional avatar variants and captioned illustrations remain available in assets without being shown in unrelated contexts.

To add missing poses, add a static entry to the corresponding identity in `characters`. Do not substitute another pet’s identity. `tests/artwork.test.mjs` checks that every referenced file exists, is PNG, excludes drafts/sheets, and preserves identity when poses are missing.

## App icon exports

`node scripts/generate-icons.mjs` preserves the source `assets/favicon.png`, extends its purple background into the former white outer corners and increases the composition by 6%. It writes an opaque square 1024px `assets/app-icon.png` for Expo plus the favicon, Apple touch and 192/512px PWA exports. Platform masks supply rounded corners. Re-run the generator when the original brand source changes. Native launcher icon changes require a new app build.

