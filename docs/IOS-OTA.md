# iOS internal builds and OTA updates

## Profiles

- `standalone`: an internally distributed, signed release app. Installs directly on registered family iPhones/iPads and starts with an embedded JavaScript bundle, without Expo Go or a running Metro server. OTA channel: `standalone`; EAS environment: `preview`.
- `development`: a real development client with Expo developer tools. Use Metro for active development or the development launcher to load published development updates. OTA channel: `development`; environment: `development`.
- `simulator`: development build for an Xcode iOS simulator, not a physical iPhone.
- `production`: store distribution profile for a later App Store/TestFlight release; it is not submitted automatically.

The iOS bundle identifier is `com.alphazonelabs.holaamigos`. The app uses Expo Update with fingerprint runtime matching. A native dependency, entitlement, or native configuration change can produce a new runtime and requires another binary; JavaScript/content/artwork changes can ship OTA when compatible. No Expo project ID or update URL is fabricated in this repository.

## One-time account/project setup

Run from your checked-out repository:

```sh
npm ci
npx eas-cli@27.10.0 login
npm run eas:setup
npm run eas:verify
```

Choose the Expo account that should own Hola Amigos. Setup links or creates the real Expo project and writes `extra.eas.projectId` and `updates.url` into `app.json`. Retain the fingerprint runtime policy. Commit those non-secret project settings after setup so builds and updates share the same project identity. The preflight fails clearly until that real configuration exists.

## Register each iPhone and iPad, then build

```sh
npx eas-cli@27.10.0 device:create
npm run build:ios
```

Open the generated device registration link on each target device. The signing flow requires an appropriate paid Apple Developer membership and a provisioning profile containing those devices. EAS can manage signing credentials during the interactive build flow. Do not put Apple credentials, signing keys, certificates, or Expo tokens in Git.

Use the install link returned by the successful EAS build on registered devices. Adding devices later may require a new build or re-signing. Ad hoc distribution does not require TestFlight, but Apple provisioning rules still apply. A personal development client may also require Developer Mode on the device.

For a true debugging client instead:

```sh
npm run build:ios:dev
npx expo start --dev-client
```

The standalone profile is the recommended family installation. The developer profile is kept separate for coding and diagnostics.

## Publish an OTA update

After checking the app and committing changes:

```sh
npm run typecheck
npm run lint
npm test
npm run ota:standalone -- --message "Describe the update"
```

Development-channel publishing uses:

```sh
npm run ota:development -- --message "Describe the development update"
```

Channels and EAS environments must match the installed build. An incompatible fingerprint will not be offered to older binaries; build a new binary for native changes. Expo's update service hosts native updates. The Cloudflare Worker continues hosting the web app and optional dialogue API; web deploys do not publish native OTA updates.

## In-app behavior

- The installed release app checks at launch and keeps its embedded/cached app available offline.
- Startup downloads do not force a reload in the middle of a lesson. The downloaded update becomes available on a later launch or via Family settings.
- Family settings includes manual check/download, channel/runtime information, a ready state, a Later option, and an explicit Save & restart action.
- Restart flushes the latest profile data to storage first and refuses to proceed if that save fails.
- Expo Go, web, and Metro development sessions explain why native OTA controls are unavailable instead of attempting unsupported calls.

## Verification status

Build profiles, installed native packages, runtime policy, setup/preflight scripts, and the in-app update panel are implemented. This workspace has not supplied an authenticated Expo project or Apple signing credentials, so no signed IPA, installation URL, or live OTA release is claimed. End-to-end testing requires: signed standalone installation, airplane-mode launch, publishing a same-runtime update, downloading it, saving/restarting, verifying profile persistence, and checking that development/standalone channels remain isolated.
