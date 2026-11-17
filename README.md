# ¡Hola, Amigos!

A modular Spanish-learning pet rescue adventure for iPhone and iPad, built with Expo 58, React Native, TypeScript, and Expo Router.

## Playable now

- Create separate local explorers with nicknames, choose an axolotl companion, and toggle English support.
- Play the five-challenge dock mission: greetings, sentence ordering, colors, manners, and recall.
- Listen to Spanish through device text-to-speech, request clues, and retry without penalties.
- Resume an unfinished mission after relaunch (the current challenge restarts).
- Rescue a puppy, receive a cozy bed and 30 shells once, name your puppy, and choose a bed style.
- Replay for practice and view per-player attempts in the shared family overview.

Artwork uses temporary labels and simple UI. Kitten café, spaced review, speaking assessment, sibling quests, and expanded curriculum remain planned.

## Run

Install Node.js LTS, clone this repository, then:

```sh
npm ci
npm start
```

Scan with compatible Expo Go on iPhone or iPad. Turn silent mode off for Spanish audio. Voice quality and available voices depend on the device. Local profiles do not sync between phones and tablets. No account, backend, analytics, or audio recording is used. Removing the app can remove saved progress.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npx expo export --platform ios
```

Physical-device play testing and signed iOS distribution are still required. A successful bundle export does not validate device audio, keyboard layout, or persistence on an actual iPhone.

## Structure

- `src/app/`: Expo Router screens
- `src/components/`: accessible responsive UI primitives
- `src/game/content.ts`: typed, independent challenge content
- `src/game/model.ts`: progress, validation, and reward rules
- `src/game/store.tsx`: versioned local saves, hydration protection, serialized writes
- `tests/`: profile isolation, save validation, completion and replay reward checks
- `docs/ROADMAP.md`: gameplay direction and future phases

The family overview is intentionally shared and has no parent PIN. Stored nicknames and learning progress are unencrypted local data; do not store sensitive information. Corrupt saves are preserved and blocked from automatic overwrite; load failures offer a retry.
