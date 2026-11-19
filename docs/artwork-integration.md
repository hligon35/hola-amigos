# Artwork integration

The app loads production PNG derivatives from `assets/runtime` through `src/game/artwork.ts`. Dependency installation generates these ignored files from the original files in `assets/Artwork`; use `npm run artwork:prepare` after source artwork changes. All references are static so Metro includes the artwork on web, iOS and Android. `Artwork` preserves aspect ratios and hides decorative duplicates from screen readers; controls and character containers retain their text labels. See `UI-AUDIT.md` for dimension budgets and validation limits.

## Connected screens

- Explorer selection: Aubrey and Lake’lynn full-body avatars chosen independently of the player’s nickname, plus the shared high-five illustration on the intro screen. Legacy profiles keep the name-based fallback until they choose a character.
- Journey and lessons: all 20 chapters have island thumbnails, environment previews, opening vignettes and rescue scenes. Home previews the next chapter’s environment; Explore offers the full ocean journey map in a scrolling panel. Chapter artwork stays separate from text and answer controls and uses contain sizing to preserve clues. The selected Coral, Moon or Sunny companion supplies the existing dialogue and hints.
- Story lessons: each chapter plays as a scene (`StoryScene`) over its background, with the explorer avatar, the posed chapter pet and speech bubbles driven by `src/game/story.ts`. The chapter opens with its mission vignette and the pet's recorded welcome, and ends with the rescue vignette. Answers use tiles, word tiles or typed input beneath the scene. The pet reacts with thinking, encouraging and celebrate poses, the companion voices its recorded reactions, and correct answers reveal the lesson object, fill the progress trail and bring the pet closer. Later chapters reuse their species master through `petIdentity`. Recordings play when bundled; missing clips fall back to device speech; with audio off, everything stays readable.
- Rescues and sanctuary: mission-specific dock puppy, café kitten, lagoon axolotl, market puppy, park kitten and festival axolotl. Rest care uses the resting pose. The pet house and three scenery layers form a decorative scene above readable sanctuary controls. The empty sanctuary shows the friendly empty-pet placeholder.
- Sanctuary equipment: shop rows and wardrobe rows show bed, decoration and outfit thumbnails. The purchased decoration (garden or bubble castle) appears in the sanctuary scene. Bed and outfit slots show the current bed sprite and the pet-fitted outfit overlay; overlays stay beside the pet image because they fit only the neutral-pose canvas. Later chapters resolve to their species master overlay.
- Lesson objects and activity spots: each beginner challenge (and matching later-chapter goals) maps to a vocabulary object or activity illustration through `lessonArt`. Illustrations appear in the Discover step and inside the success feedback, never next to open answer choices, so listening and choice answers are not revealed. Pet care buttons use the eat, play and rest spots.
- Friendship map: market keeper responds to story success and retries.
- Navigation: adventure, practice, sanctuary, family and settings artwork replaces the corresponding generic icons while retaining button labels.
- Rewards: all eight Task 17 masters are connected: five distinct achievement badges, shell currency and closed/open chests. Unclaimed daily and family quests show the closed chest; collected rewards show the open chest. The badge gallery includes earned color artwork and unearned silhouettes tinted from the same masters. World Voyager retains its existing explorer badge. Existing reward rules and saved progress are unchanged.
- Branding: the source wordmark appears on the welcome screen, the social preview is included in web metadata, and square launcher/browser icon derivatives are regenerated from the existing brand source.

## Available artwork and fallbacks

All ten production characters now have all seven poses. Coral resting, Sunny encouraging and both keeper poses use dedicated PNGs; the Sanctuary stylist reward uses its dedicated badge. Drafts and preview sheets are never imported. Unknown characters return no artwork, so callers can retain their procedural fallback.

The complete 255-entry static artwork catalog is `assets/Artwork/catalog.json`. It includes all 81 world images, fitted neutral-pose outfits for all 20 chapters, lesson objects, activity spots, sanctuary furniture, closed reward artwork and brand exports. Later chapters reuse the existing approved species and corresponding outfit overlays. `exports/` contains dimension-normalized copies of approved older masters; the original files are preserved.

All 81 world images remain connected through the current chapter integration. Equipment, vocabulary and activity masters are connected as described above. Clothing layers fit the exact neutral-pose 1024-square pet canvas, not all seven pose silhouettes, so screens keep them separate from the pet image. Layered animation rigs and mouth/blink frame sets remain a separate source-art brief.

Run `npm run artwork:prepare` after adding referenced source files. Artwork tests check all seven poses per identity, every catalog path and size, transparency requirements, and runtime image budgets. See `artwork-production/COMPLETION.md` for the delivery breakdown.

## App icon exports

`node scripts/generate-icons.mjs` preserves the source `assets/favicon.png`, extends its purple background into the former white outer corners and increases the composition by 6%. It writes an opaque square 1024px `assets/app-icon.png` for Expo plus the favicon, Apple touch and 192/512px PWA exports. Platform masks supply rounded corners. Re-run the generator when the original brand source changes. Native launcher icon changes require a new app build.


## Voice integration (November 18, 2026)

Character speech now uses explicit offline speech profiles for the three selectable companions and the puppy, kitten and keeper roles. The game chooses installed operating-system voices deterministically, falling back to the device default when a matching voice is unavailable. Spanish conversations select two available Spanish voices when possible; voice variety depends on the device. Audio can be stopped and stale callbacks are ignored after replay changes. The optional speaking studio remains device-local. These are **synthetic device TTS voices**, not newly produced or approved custom character recordings, and there is no child voice cloning.

Artwork gaps remain: the market keeper's speaking and resting PNG masters are not present; the neutral identity-preserving fallback remains active. The original lesson vocabulary/activity and equipment export manifest should be reconciled against actual runtime uses before declaring full artwork completion. New or updated illustrations need visual review on physical devices, and native speech/microphone playback requires iPhone/iPad testing. No device tests or full production asset acceptance were performed as part of this source-only update.
