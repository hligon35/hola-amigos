# UI and artwork audit

Reviewed the current 20-chapter progression (8 beginner, 6 intermediate, 6 advanced) and all 15 screen routes. This pass preserves progression, shell rewards and mastery rules. An optional validated avatar field stores character choices while older backups remain compatible.

| Area | Finding | Change |
| --- | --- | --- |
| Onboarding | Welcome, profile creation and character choice were mixed together; character art was inferred only from a player’s name. | Add distinct intro, explorer selection and character selection screens. Save the chosen Aubrey/Lake’lynn avatar separately from the nickname, with a character editor for existing explorers. |
| Companion | Inline companion cards squeezed lesson and Home content. Hints were separate from the companion. | Move the companion into a bottom-right floating control above the navigation. Its panel offers the current hint, English-help toggle and companion choice. Opening the panel does not mark an answer assisted; requesting a hint does. |
| Shared cards and actions | Long labels, word tiles and headings lacked consistent width limits. Feature illustrations did not align when subtitles wrapped differently. | Bound buttons and inputs, allow section actions to wrap, anchor feature artwork at the bottom, and let detail links wrap into full rows. |
| Navigation | Tab text needed a bounded, centered frame; the 31px Home logo bundled the 1.8 MB launcher master. | Keep all five tabs outside the scrolling body, including lessons; display Navigation-folder artwork for Explore, Practice, Pets, Family and Settings. Allow labels to wrap within their columns and use the existing 192px app icon for Home. Reserve bottom content space for the floating companion. |
| Lessons and reviews | A new challenge could retain the previous answer's scroll position. Native answer inputs also needed keyboard accommodation. | Reset scrolling on question, story step, conversation, game mode and completion transitions; add keyboard avoidance to the shared screen. |
| Sanctuary | Fixed-height scenery cropped the three matching 4:3 layers differently across widths. Nested padding crowded the scene and pet grid. | Match the frame to the artwork's 4:3 ratio, position the house proportionally, reduce nested padding, and use wrapping pet tiles. |
| Sheets | Fixed top clearance ignored device top insets; a second percentage height limit reduced room in landscape. | Respect all device insets and constrain the scrolling panel to the actual overlay space. |
| Rewards | Long explorer/badge names could overflow, and the tall celebration covered too much on short screens. | Use a compact icon/text row, wrapping badge text, top safe-area clearance, and omit extra flight/confetti below 600px height. |
| Settings | Preferences were large full-width buttons, and large backup JSON could expand the editor far down the page. | Use labeled rows with trailing switches, icon actions and daily-goal buttons. Apply matching controls to learning-detail and update panels. Bound multiline editors to 100–180px with top-aligned text. |
| Bundled art | 84 runtime illustrations totaled 82,260,516 bytes even when displayed as 30–144px controls. | Generate lossless PNG derivatives with role-specific dimension limits: 12,130,918 bytes, an 85.3% reduction. Original art stays in `assets/Artwork`. |

## Runtime art maintenance

`npm install` / `npm ci` generate `assets/runtime` automatically through the postinstall hook. The derivatives are ignored by git; original artwork remains the sole committed image source. Run `npm run artwork:prepare` after replacing source art or adding a registry entry. Metro uses static imports of the generated PNGs on every platform. Use a normal dependency install (including build-time dev dependencies) before a web or native build.

The generator preserves transparency and source aspect ratios. Maximum edges are 144px for navigation, 192px for rewards, 288px for full-body avatars, 432px for character poses, 450px for the pet house, 576px for the welcome illustration and 960px for scenery. PNG compression is lossless; originals remain the regeneration source.

Chapter-specific art currently exists for the six original rescue locations. Other chapters retain their existing procedural character fallback, and missing poses retain the same character's neutral art. This review does not invent art or substitute a different pet identity.

## Validation and limits

- TypeScript and ESLint pass.
- All 57 tests pass, including all three difficulty tiers, progression/mastery rules, artwork dimensions and budgets, and React Native Web render coverage of each chapter's discovery, answer and finale states.
- Render checks include 320px, 390px and 768px viewport inputs, enlarged native font-scale inputs, long names, empty/invalid explorers and the supplementary practice/story/settings routes. Interaction tests exercise character creation/editing, persisted preference switches and goal buttons, AI consent, and current-question companion hints without double-recording help.
- Web export, iOS bundle export and Worker dry-run pass.

Render tests verify component output and state selection, not browser geometry. A headless Chromium launch was blocked by the execution environment's socket restrictions, so no browser screenshots or real-device keyboard/touch checks were completed. An iOS export verifies packaging, not an installed-device test. Before a release, visually check sheets with the keyboard open, landscape safe areas, reward timing and enlarged system text on an iPhone and tablet.
