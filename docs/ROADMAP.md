# Gameplay and implementation roadmap

The current expansion is organized into four phases in
[LEARNING-PHASES.md](LEARNING-PHASES.md). Phases 1 and 2 implement difficulty progression, learning-shell rewards, mastery visibility, expanded curriculum, adaptive review and chapter finales. The milestones below retain
the original project's history; the four-phase plan describes the next work.

## Product direction

Beginner Spanish for two siblings aged 9 and 12, with separate progress and adjustable support rather than fixed age gates. Short tap-to-explore adventures for iPhone and iPad. Interests: puppies, kittens, axolotls, avatar customization, and lovable mischievous original creatures. Use original characters and assets.

Core loop: explore → learn → use Spanish in a mission → earn rewards → revisit skills.

## First playable mission

1. Choose a profile, avatar, and axolotl companion.
2. Arrive at Critter Cove and meet a puppy.
3. Hear and practice hola, me llamo…, and ¿cómo te llamas?
4. Assemble an introduction; speaking can be skipped.
5. Learn three colors and find la pelota roja.
6. Receive helpful clues and unlimited retries.
7. Rescue and name the puppy; earn a sanctuary bed.
8. Complete recall prompts; schedule weaker skills for future review.

## Modules

Keep curriculum/content independent of UI. Define typed skill, exercise, mission, reward, pet, and progress data. Exercise renderers support matching, listening selection, sentence ordering, and recall first. Add speaking and interactive stories later.

Adventure: map, mission objectives, scenes, and unlocks.
Sanctuary: pet care, rooms, outfits, and decorations tied to learned Spanish.
Practice: focused mini-games and review.
Family: parent progress view and cooperative sibling quests with individual goals.

## Implementation order

1. Foundation (current): Expo/TypeScript starter, adaptive layout, documented scope.
2. Profiles and content: local saved profiles, typed curriculum, lesson engine, correct/incorrect feedback and hints.
3. First playable adventure: dock scene, greeting and color challenges, rescue, reward inventory, save/resume.
4. Learning progression: recall-based mastery, spaced review, more exercise types, Spanish audio and accessible controls.
5. Sanctuary and family: customization, parent view, cooperative quests, more worlds.
6. Polish and delivery: offline behavior, device checks, accessibility, install/update workflow.
7. Artwork last: original characters, islands, pets, animations, app icon, and sound polish replace temporary shapes and labels.

## Principles and acceptance goals

- Spanish must drive mission actions; decorative tapping alone does not count as learning.
- Keep player progress isolated, persistent across relaunches, and resilient to interrupted lessons.
- Grant mission rewards once; replays remain available.
- Helpful retries; no lost lives, neglected pets, or erased achievements for missing days.
- Optional speaking, readable text, audio replay, reduced motion, and touch-friendly controls.
- No public chat, ads, purchases, or public leaderboards in the personal version.
- Do not claim pronunciation assessment until a real, tested service is integrated.
- Artwork is replaceable without rewriting learning or progression logic.

## Implementation update

Profiles, local persistence, adjustable English support, companion choice, five dock challenges, device Spanish speech, saved mission position, rescue completion, one-time reward, pet naming, bed selection, and family attempt counts are implemented. Challenges are data-driven. Sanctuary currently uses text and simple controls. Automatic spaced review, full map scenes, food activities, sibling quests, and artwork remain future work.

## Pre-artwork implementation milestone

Six chapters and 35 challenges now use a shared exercise engine. Sequential unlocks, saved solved state, migration, recall scheduling, practice matching/listening, daily goals, sibling quest rewards, badges, shop/equipment, pet care, and validated backup/restore are implemented. Distinct character voices support timed local dialogue and an optional Workers AI director. The Worker serves the exported app, includes production/custom-domain and preview configs, and supports offline assets. AI activation and live Cloudflare deployment require account access. Free-form chat, automated pronunciation scoring, cloud sync, native distribution, and custom artwork are not claimed as implemented.

## UI feedback milestone

Implemented green/coral feedback states with symbols, answer bounce/wobble, procedural sparkles, animated lesson/review progress, shell/badge announcements, reward reveals, a winding colored island trail, interactive sanctuary pet selection and equipment slots, compact pet wardrobe/shop, character bobbing, speech-bubble/page entrances, optional game chimes and haptics, and reduced-motion handling. Custom artwork remains deferred; docs/ARTWORK.md and docs/ARTWORK-ASSETS.csv define the full delivery set.

## Native installation and OTA milestone

Added SDK-compatible expo-dev-client/expo-updates, standalone and debugging build profiles, fingerprint runtime compatibility, channel separation, real-project preflight validation, and a Family settings update panel. The panel does not reload during lessons and flushes saved progress before an explicit restart. Actual signed builds and live OTA publication remain blocked on Expo/Apple account access.
