# Cloudflare hosting and AI activation

The repository contains the Worker and custom-domain configuration for `hola.alphazonelabs.com`. Configuration and a dry run do not mean the hostname is live. This workspace currently has no authenticated Wrangler account, and Cloudflare Dashboard also requires sign-in.

## Deploy from your computer

In the checked-out `hola-amigos` folder:

```sh
npm ci
npx wrangler login
npx wrangler whoami
npm run deploy
```

Choose the Cloudflare account that owns `alphazonelabs.com`. The domain must be an active zone in that account. Wrangler's `custom_domain` route provisions the hostname and certificate; do not add a competing manual DNS record. If `hola` already points to another service, review that existing configuration before replacing it. Use `CLOUDFLARE_ACCOUNT_ID` to select the owning account if you have multiple accounts.

Deploy uses the default production configuration explicitly; `npm run deploy:preview` uses a separate preview Worker without the production custom domain. Preview and production use separate rate-limit namespaces. If the suggested namespace IDs conflict with existing account usage, choose unused numeric IDs.

Verify after deployment:

```sh
curl https://hola.alphazonelabs.com/api/health
```

Open the root URL in Safari. Create two test explorers, finish a rescue, reload, and verify isolated progress. Check `/api/missing` returns a JSON 404 and a direct `/journey?id=...` navigation loads the app. The web app runs in Safari and can be added to the Home Screen. This does not distribute a native App Store/Expo build.

## AI activation is intentionally deferred

The app works fully with local, character-specific responses. Artwork and external API activation are the remaining integration steps. The Worker has an `AI` binding, but `AI_ENABLED` defaults to `false`; no inference runs in that state. The device AI setting also defaults to off.

To activate later:

1. Verify Workers AI availability and usage allowances in the owning account. Confirm the configured model is still available; edit `AI_MODEL` if necessary.
2. Set `AI_ENABLED` to `"true"` in production `wrangler.jsonc` and redeploy.
3. In app Family settings, enable optional AI requests on each device.
4. Test `POST /api/dialogue` with this bounded event payload:

```json
{"event":"correct","character":"axolotl","mission":"dock","streakBand":"learning"}
```

AI chooses only an approved line index and a response delay. It cannot send free-form generated dialogue to a child. The characters have distinct approved voice libraries. The Worker validates input, rejects extra fields, bounds request bodies, applies a Cloudflare rate-limit binding, times out the response path, and validates the model result. Missing bindings, timeout, unavailable models, and malformed outputs fall back to approved local dialogue. The UI cancels stale requests and delays the displayed response naturally.

No child name, typed answer, recording, or saved progress is submitted for AI. Network metadata still reaches Cloudflare. Request-body logging is not implemented and Worker observability is off by default. Rate limiting is per Cloudflare location and is not a global billing cap. A timed-out response does not guarantee the model invocation itself is cancelled. Configure account usage controls before enabling live inference.

The app never contains Cloudflare API tokens. Native builds default to `https://hola.alphazonelabs.com` for the dialogue endpoint; use `EXPO_PUBLIC_API_BASE_URL` for another API origin. Browser builds use same-origin requests. Custom domains/preview origins are isolated with origin checks. There is no anonymous cloud profile API: all explorers and progress remain local.

## Local Worker preview

```sh
npm run build:web
npm run dev
```

This runs Wrangler locally in the preview environment. Live AI is not required. `npm run worker:check` validates and bundles without deployment.

## Offline and updates

The build generates a service worker that precaches the exported application screens and assets. The first load must finish caching with a working connection. APIs are never cached. Later offline navigation uses the cached app shell; local progress continues working. A new service worker takes over after older tabs close, avoiding asset removal during an active lesson. Reopen the app after an update if an older version remains active. Browser storage/cache eviction can remove offline data, so keep a progress backup.

## Remaining release checks

- Actual iPhone and iPad touch layout, keyboard, VoiceOver, audio, silent mode, persistence, and installed web app checks.
- Airplane-mode launch after cache completion and update behavior across two open tabs.
- Real Workers AI inference, quotas, latency, and production rate-limit verification after activation.
- Custom artwork, character animation, app icons, and final visual polish.
- Native signing and distribution if desired; the hosted web app needs no App Store submission.

## Verification in this implementation session

TypeScript, lint, model/Worker tests, web export, iOS export, and Wrangler dry run are the automated checks. The managed local browser preview could not start because Wrangler encountered `uv_interface_addresses` in this environment. No browser play-through, real offline launch, or real-device verification is claimed. Cloudflare Dashboard is at sign-in and Wrangler is unauthenticated; the production hostname has not been published by this session.
