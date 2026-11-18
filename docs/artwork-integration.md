# Artwork integration

The app loads production PNG derivatives from `assets/runtime` through `src/game/artwork.ts`. Dependency installation generates these ignored files from the original files in `assets/Artwork`; use `npm run artwork:prepare` after source artwork changes. All references are static so Metro includes the artwork on web, iOS and Android. `Artwork` preserves aspect ratios and hides decorative duplicates from screen readers; controls and character containers retain their text labels. See `UI-AUDIT.md` for dimension budgets and validation limits.

## Connected screens

- Explorer selection: Aubrey and Lake’lynn full-body avatars chosen independently of the player’s nickname, plus the shared high-five illustration on the intro screen. Legacy profiles keep the name-based fallback until they choose a character.
- Journey and lessons: all 20 chapters have island thumbnails, environment previews, opening vignettes and rescue scenes. Home previews the next chapter’s environment; Explore offers the full ocean journey map in a scrolling panel. Chapter artwork stays separate from text and answer controls and uses contain sizing to preserve clues. The selected Coral, Moon or Sunny companion supplies the existing dialogue and hints.
- Rescues and sanctuary: mission-specific dock puppy, café kitten, lagoon axolotl, market puppy, park kitten and festival axolotl. Rest care uses the resting pose. The pet house and three scenery layers form a decorative scene above readable sanctuary controls.
- Friendship map: market keeper responds to story success and retries.
- Navigation: adventure, practice, sanctuary, family and settings artwork replaces the corresponding generic icons while retaining button labels.
- Rewards: all eight Task 17 masters are connected: five distinct achievement badges, shell currency and closed/open chests. Unclaimed daily and family quests show the closed chest; collected rewards show the open chest. The badge gallery includes earned color artwork and unearned silhouettes tinted from the same masters. World Voyager retains its existing explorer badge. Existing reward rules and saved progress are unchanged.
- Branding: the source wordmark appears on the welcome screen, the social preview is included in web metadata, and square launcher/browser icon derivatives are regenerated from the existing brand source.

## Missing artwork and fallbacks

All seven companion and rescue-pet poses are connected, including Coral’s production resting pose and Sunny’s encouraging pose. The keeper’s speaking/resting poses remain absent; requests use that same character’s neutral production pose. Drafts, captioned alternatives and preview sheets are never imported. Unknown characters or chapters return no artwork, so callers retain their existing fallback.

All 81 world exports (four per chapter plus the journey map) are bundled through static imports. Additional avatar variants and captioned illustrations remain available in assets without being shown in unrelated contexts.

To add missing poses, add a static entry to the corresponding identity in `characters`. Do not substitute another pet’s identity. `tests/artwork.test.mjs` checks that every referenced file exists, is PNG, excludes drafts/sheets, and preserves identity when poses are missing.

## Runtime preparation and validation

The registry contains 171 unique display images. World derivatives use PNG palette compression: islands at 256px, opening/rescue vignettes at 480px, environments at 768px, and the tall map at 1536px on its longer edge. Other existing image budgets are preserved; the wordmark SVG is converted to a 576px PNG for native compatibility. Source masters remain intact. The total runtime image payload is about 19 MB rather than the roughly 417 MB of selected originals.

Artwork tests cover every playable chapter, distinct Task 17 masters, transparency and payload limits. Interaction tests cover chapter locks/map navigation, locked badge silhouettes, once-only daily chest collection and the correct rescue scene after a lesson. Mobile rendering checks cover narrow phones, phones and tablets. A physical-device visual review is still needed for final iPhone/iPad approval.

## App icon exports

`node scripts/generate-icons.mjs` preserves the source `assets/favicon.png`, extends its purple background into the former white outer corners and increases the composition by 6%. It writes an opaque square 1024px `assets/app-icon.png` for Expo plus the favicon, Apple touch and 192/512px PWA exports. Platform masks supply rounded corners. Re-run the generator when the original brand source changes. Native launcher icon changes require a new app build.

