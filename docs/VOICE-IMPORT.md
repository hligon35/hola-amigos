# Import existing HolaVerse recorded dialogue

The source MP3s remain in your Windows Codex workspace. This process **does not generate voices** and does not alter the originals.

## One-time local import

In PowerShell, use the **current checked-out** `hola-amigos` repository (not the temporary Codex project):

```powershell
cd "C:\Users\Harold Ligon\Documents\AlphaZoneLabs\Clients\hola-amigos"
git pull origin main
npm ci
npm run speech:import -- --source "C:\Users\Harold Ligon\Documents\Codex\2026-11-17\start-task-17-and-create-the\work\hola-artwork-game\assets\speech"
Get-Content .\speech-import-report.json
npm run typecheck
npm run lint
npm test
npm run build:web
```

**Adjust the first `cd` directory to your actual clone**; the Codex source directory above comes from the supplied file listing.

The import copies usable MP3s to `assets/speech`, writes static Expo asset mappings in `src/game/recorded-speech.ts`, and produces `speech-import-report.json`. The complete recordings and mappings are already committed; importing is only needed for future replacements. No original source MP3s are moved or deleted. Runtime playback uses the text-aware `src/game/speech.ts` registry, which must also be updated when scripts or cast assignments change.

## Completed recordings

All 399 recordings are now bundled: 180 character lines, 189 curriculum examples, 24 conversation turns, three pet commands and three care requests. The approved 16 test clips are reused; the remaining 383 were generated once. Playback and cancellation are managed by `useGameSpeech` and the shared speech controller, with device speech as a fallback. The manifest records exact script text and voice assignments; automated checks do not replace listening on a device.

Clip identities: `coral`, `moon`, `sunny`, `keeper`, and `pet-dock`, `pet-cafe`, `pet-lagoon`, `pet-market`, `pet-park`, `pet-festival`. Character events are `welcome`, `correct`, `retry`, `rescue`, `review`, and `care`, each with three variants. The audio is selected only when the exact approved response variant has a matching file. Unknown or mismatched lines use TTS.

Curriculum files follow `curriculum/<mission-id>/<challenge-id>.mp3`; the names must match the current source content IDs. Conversation files follow `conversations/<1-based-conversation>/<turn-1-through-4>.mp3`. The importer also supports `pet-training/{come,search,rest}.mp3` and `care/{1,2,3}.mp3`; both are wired into the corresponding game actions. The personalized introduction uses the generic spoken example “Hola. Me llamo… ¿Y tú?” while retaining the learner’s own name in answers.

## Review and push imported audio

After validating the report, speech playback in web/iOS, file content, privacy and audio consistency:

```powershell
git status --short
git add assets/speech src/game/recorded-speech.ts speech-import-report.json
git commit -m "Import approved HolaVerse voice recordings"
git push origin main
```

Run the import command again whenever new MP3s arrive. **Never commit recordings you have not reviewed or obtained the necessary usage rights for.** Keep copies of your original audio outside Git. A web/iOS export does not replace testing speech playback and interruptions on devices.
