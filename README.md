# HolaVerse

HolaVerse is the app display name. The repository/package name remains `hola-amigos`. The existing Expo slug, deep-link scheme, iOS bundle identifier, hosting configuration and saved-progress key retain their original identifiers for continuity.

A modular three-difficulty Spanish pet-rescue learning adventure for iPhone, iPad, and the web. Built with Expo 58, React Native, Expo Router, TypeScript, and a Cloudflare Worker.

## Implemented

- Separate explorers, companion choices, adjustable English support, persistent local progress, migration from the first save format, and validated backup/restore.
- Twenty chapters across Cove Explorer, Island Adventurer and World Voyager, with chapter finales and gated progression.
- 189 data-driven learning objectives using listening, choices, sentence building, matching and written recall. Accent-tolerant input shows canonical spelling after success.
- Memory review scheduling, hint-aware mastery, practice matching and listening mini-games, and daily goals without streak penalties.
- Three themed difficulty definitions with 300/750/1,500 learning-shell targets, chapter and 80% mastery gates, bounded learning rewards, and a separate permanent progression total. All three difficulties have curriculum: 51 beginner, 66 intermediate and 72 advanced objectives.
- Journey/family learning progress, expandable phrase mastery, recognition/written-recall review variants, and save v3 migration preserving earlier adventures. See [the four-phase gameplay plan](docs/LEARNING-PHASES.md) for exact rules and remaining phases.
- Collectible chapter pets, names, care activities, shell rewards, a shop, beds, outfits, decorations, badges, and a cooperative sibling quest.
- Family progress, audio settings, short-delay preference, and optional event-only AI consent.
- Character-specific local dialogue and prepared Workers AI response/timing selection with local fallbacks.
- 399 bundled ElevenLabs recordings across twelve approved voices for lessons, characters, care, commands and conversations. Playback works offline, respects spoken-audio settings and falls back to device speech. See [recorded speech integration](docs/audio-integration.md).
- Installable Safari web app shell and offline asset caching. Worker configuration targets `hola.alphazonelabs.com`.

Production character, navigation, reward and sanctuary artwork is connected; additional environment and equipment exports remain in the artwork brief. External API activation is deferred: Workers AI is wired in code but disabled by default. The production hostname is configured, not yet deployed from this workspace because Cloudflare authentication is unavailable. See [deployment instructions](docs/DEPLOYMENT.md).

Phase 2 adds grammar discovery cards, contextual recall, weaker-skill practice, alternating review formats, skill-group summaries, and independent chapter finales. See [the gameplay expansion plan](docs/LEARNING-PHASES.md) for curriculum scope and exact rules.

Phase 3 adds the friendship-map story, twenty three-step scenes, Spanish pet commands, persistent bonds and cooperative discovery rewards. Story rewards are shop-only and do not inflate mastery or learning shells.

## Compact mobile layout

The app uses five navigation destinations: Home, Explore, Practice, Pets and Family, with the production navigation artwork. Home offers the next unlocked unfinished chapter and the real daily quest. Explore groups chapter cards by difficulty; Practice links to the existing review, games, listening and speaking activities. Companion selection, badges, mastery details, wardrobe, training and the shop open in scrollable panels. The explorer switcher preserves individual journeys, and focused lessons keep an explicit pause-and-save-progress route.

Shared layout, accessible controls and panels are implemented in React Native, not an embedded HTML preview. See [mobile layout details](docs/MOBILE-LAYOUT.md).

## Run

```sh
npm ci
npm start
```

Use a compatible Expo Go for native testing. For the complete web/Worker build:

```sh
npm run build:web
npm run dev
```

## Validate

```sh
npm run typecheck
npm run lint
npm test
npm run build:web
npm run worker:check
npx expo export --platform ios --output-dir dist-ios
```

## Structure

- `src/app/`: profile, journey, mission, practice, games, sanctuary, family, and settings routes
- `src/components/`: reusable UI, exercise engine, character timing, and offline registration
- `src/game/content.ts`: curriculum, mission definitions, and shop inventory
- `src/game/model.ts`: progress, review scheduling, migration, validation, and reward rules
- `src/game/store.tsx`: hydration protection and serialized local saves
- `src/game/dialogue.ts`: character event types and approved dialogue
- `worker/index.ts`: static hosting, health endpoint, validated AI response director
- `wrangler.jsonc`: production/custom domain and isolated preview environment
- `scripts/`: clean web export, offline precache, local Worker preview
- `tests/`: curriculum consistency, migration, progression, rewards, review, and Worker guardrails

Progress is stored only on the current device/browser and is not encrypted. Back up before moving devices or clearing storage. There are no ads, purchases, public chat, public leaderboards, or cloud profile services. The family view is shared and not PIN-protected. Native signing, real-device checks, live AI verification, and artwork remain release work.

## Playful UI milestone

Answer choices and typed answers use green success/coral retry feedback with symbols and encouraging text. Lessons bounce/wobble, progress bars fill, rewards fly toward the shell balance, and new badges appear in a nonblocking celebration. Explore groups the chapter cards by difficulty and opens focused mission panels. The sanctuary has selectable pets, equipment slots, a compact wardrobe, and a collapsible shop. Characters bob and speech bubbles enter gently. Sound effects, spoken audio, and gentle haptics have separate settings; app/device reduced motion disables decorative movement. Three original synthesized chimes are bundled locally.

The full production artwork brief is [ARTWORK.md](docs/ARTWORK.md), with every proposed delivery filename in [ARTWORK-ASSETS.csv](docs/ARTWORK-ASSETS.csv). Available production artwork is connected through `src/game/artwork.ts`; see [artwork integration](docs/artwork-integration.md) for fallbacks. Native sound, haptics, animations, and visual layouts still require an actual iPhone/iPad play-through; automated exports do not establish that verification.

## Standalone iOS + OTA

An internal standalone profile (no Metro required), a development-client profile, and isolated update channels are configured in `eas.json`. Family settings includes native update checking/downloading and a save-before-restart action. Real Expo project linking and Apple signing remain required; no signed IPA or live OTA update has been produced in this workspace. Follow [IOS-OTA.md](docs/IOS-OTA.md) for account setup, device registration, builds, and publishing.


## Speaking and listening

The speaking studio provides optional local recording, playback and deletion.
Conversation corner includes six short conversations, transcripts and translations.
Microphone/file-system native settings require a new native build. Recordings are
not uploaded or included in backups; no automated pronunciation score is claimed.
See [phase 4 release checks](docs/PHASE4-RELEASE.md) for remaining physical-device
and artwork work before release verification.
