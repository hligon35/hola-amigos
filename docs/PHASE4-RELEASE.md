# Phase 4: speaking, listening and release verification

## Implemented source

- Optional speaking studio using learned phrases, with explicit session opt-in,
  platform microphone permission, 30-second clips, playback and deletion.
- Clips are temporary device files/blob URLs. They are never uploaded or stored
  in save/backup JSON. Leaving the screen, changing phrase or backgrounding the
  app attempts to stop recording and delete the clip. Failed deletion can be
  retried. Abrupt OS termination can leave a cache file until OS cache cleanup;
  do not treat temporary cache storage as encrypted archival storage.
- Native recording permission is configured without background recording or
  background playback. Web microphone permission is restricted to this origin;
  CSP allows local blob playback, without adding external upload destinations.
- Six two-speaker conversations across three difficulties, replay, optional
  transcripts and translations controlled by the explorer’s English support.
- Lesson listening uses available Spanish voices and increasing speech rate by
  difficulty. Devices with only one Spanish voice use that voice for both roles.
- Recording never changes mastery, shells or unlocks. The pronunciation feature
  is self-comparison with an example; no automated score is claimed or enabled.
  A remote scoring service requires a separate evaluation and explicit consent.
- Keyboard dismissal on scrolling and readable, labeled audio controls. Existing
  reduced-motion, audio preferences, feedback symbols and backup/update flows remain.

## Required release checks on physical devices

These checks have NOT been performed by automated exports. Complete them before
calling the native release verified. New microphone/file-system native settings
require rebuilding the app; an OTA update cannot supply missing native modules.

| Check | Procedure | Expected |
| --- | --- | --- |
| Microphone consent | Deny, then grant on iPhone/iPad/Safari | Helpful denial, optional retry, lessons remain usable |
| Clip lifecycle | Start/stop, let 30 seconds expire, replay, delete | No microphone left active; deletion clears clip |
| Interruption | Background during recording; navigate/change phrase | Recording stops; clip discarded |
| Offline | Reload installed web app after one online visit | Lessons/progress remain available; unavailable voices explained |
| Voice variety | Play conversations with one/multiple Spanish voices | Available voice fallback, replay/stop works |
| Accessibility | VoiceOver, large text, reduce motion, small display | Controls remain reachable, labeled, readable |
| Save/update | Back up, restore, update/restart after saving | Progress and rewards retained; clips excluded |
| Learning balance | Observe learners across difficulties | Revise content/targets from evidence; no fluency claims |

## Artwork status

The repository’s original icon and existing procedural characters remain in use.
The full commissioned/generated illustration set described in ARTWORK.md is still
pending; this phase does not falsely mark placeholder scenes as finished artwork.
Original character/world artwork must be produced and checked against that brief
before an artwork-complete release can be claimed.

## Delivery status

Source checks cover TypeScript, lint, regression tests, web/iOS export and Worker
packaging. They do not constitute Apple signing, native installation, OTA
publication, live deployment, physical microphone verification or learner testing.
