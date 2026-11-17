# ¡Hola, Amigos!

A personal, modular Spanish-learning adventure for iPhone and iPad. Explore Critter Cove, rescue pets through Spanish missions, and customize a sanctuary.

## Status

Initialized Expo SDK 58 / React Native / TypeScript foundation. The welcome screen is a placeholder; gameplay, saved profiles, audio, and rewards are not implemented yet. Custom artwork is intentionally deferred.

## Run

Install Node.js LTS, then:

```sh
npm ci
npm start
```

Open with a compatible Expo Go on iPhone or iPad. A physical iOS build and Apple distribution configuration are not set up yet. On macOS with Xcode, `npm run ios` starts the simulator workflow.

## Checks

```sh
npm run typecheck
npx expo export --platform ios
```

## Structure

- `App.tsx`: responsive welcome screen
- `app.json`: app identity and iPad support
- `docs/ROADMAP.md`: agreed gameplay and staged implementation

No backend, child accounts, analytics, or speech services are configured. Use fictional fixtures in committed code; store actual player data locally during the first implementation.
