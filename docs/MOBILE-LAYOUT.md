# Compact HolaVerse layout

## Navigation and saved progress

`AppShell` supplies the shared header, explorer switcher and bottom navigation outside each screen's scrolling area. `ExplorerProvider` validates the explorer ID from Expo Router; every tab passes that ID onward. A missing or invalid explorer never falls back to a different child's save. App identity is unchanged. A backward-compatible optional avatar field records character selection.

| Destination | Route | Contents |
| --- | --- | --- |
| Home | `/journey` | Actual next adventure, daily quest, quick actions, nearby chapters |
| Explore | `/explore` | All three difficulties, compact chapter cards, mission details, friendship story |
| Practice | `/play` | Existing memory review, matching/listening games, conversation and speaking routes |
| Pets | `/sanctuary` | Real rescued pets, care questions, wardrobe, training, home and shop |
| Family | `/family` | Per-explorer summaries, detailed learning progress and shared reward quests |

`game/navigation.ts` owns tab membership, parent destinations and the Continue selector. Continue uses the existing unlock and completion rules. When all currently unlocked chapters are complete, Home leads to reviews rather than bypassing difficulty/mastery gates. Missions keep the bottom bar visible and offer Pause adventure; answers retain the existing persisted progress rules. The selected companion floats above the bottom-right corner and offers the current exercise’s hint in a help panel.

## Shared components

- `theme.ts`, `CompactCards`, and `ui` provide reusable colors, headings, cards, compact actions and bounded tablet content.
- `Sheet` is a dismissible native modal with a scrollable body, close control, safe-area padding, reduced-motion behavior and keyboard accommodation.
- `PetCard`, `SanctuaryShop` and `FamilyQuests` retain the original domain operations. Selecting Snack, Play or Rest still asks the Spanish care question before recording care. The shop still uses earned shells, validates affordability and supports owned decorations. Training, names, outfits, daily rewards and family rewards remain available.
- Existing PNG navigation assets appear in the bottom bar and settings control. The app icon identifies Home. Production character art uses the existing registry and identity-preserving fallbacks.

The header adapts at narrow widths. Cards wrap on small screens and content is limited to 740px on tablets. Controls have at least 44px touch targets; tabs expose their selected state, decorative images retain hidden accessibility labels, and web keyboard focus gets a visible outline. The bottom bar sits outside the scroll view, includes the device bottom inset and hides while the on-screen keyboard is open.

The follow-up audit in `UI-AUDIT.md` adds separate intro/explorer/character screens and a floating companion, bounded actions and backup fields, proportional sanctuary scenery, safe-area-aware sheets, compact reward notices and scroll resets between learning steps. Runtime images use role-sized lossless PNG derivatives while preserving source artwork.

## Validation

Run `npm run typecheck`, `npm run lint -- --no-cache`, `npm test`, `npm run build:web`, and `npx expo export --platform ios --output-dir dist-ios`.

Navigation tests exercise fresh saves, unfinished chapters, mastery gates and every activity's return destination. React Native Web render tests cover all five destinations with 320px, 390px and 768px viewport inputs, explorer switching by route, invalid/empty accounts, real wallet/progress data, rescued pet controls and persistent lesson navigation. Host services are substituted only in those render tests. These checks verify rendered structure and behavior selection; they do not measure browser geometry or establish real-device touch/screen-reader behavior.


The introduction lives at `/`, profiles at `/explorers`, and character selection/editing at `/characters`. Existing profiles without a saved avatar can choose one before entering their journey. Preferences and learning-detail visibility use trailing switches; settings and update commands use trailing icon rows.
