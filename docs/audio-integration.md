# Recorded speech

The game bundles 399 individual ElevenLabs v4 MP3 recordings in `assets/speech`. The approved 16 production-test clips are reused without regeneration. Each entry in `manifest.json` records its stable game ID, cast voice, exact spoken text, original script text and provider voice ID. Provider credentials are never shipped in the app.

`src/game/speech.ts` contains static imports so web, iOS and Android exports include the recordings for offline play. Curriculum IDs map to their chapter and question; conversation turns alternate Lesson A and Lesson B. Companion selection uses Coral, Moon or Sunny. Rescue-pet dialogue uses the corresponding dock/café/lagoon/market/park/festival voice, and the keeper uses Market Keeper. Later species-only pets reuse the approved species voice. Pet commands and care requests use Lesson A as assigned in the approved inventory.

The personalized introduction uses the approved generic audio “Hola. Me llamo… ¿Y tú?” instead of speaking a player name. Discovery and speaking screens display that spoken example separately while preserving the learner’s personalized answer and saved progress. No player names are sent to ElevenLabs at runtime.

`useGameSpeech` owns foreground playback. New speech stops the previous utterance; mute, navigation, component cleanup and leaving the foreground stop the owning speaker. Conversation playback waits for the actual end of each turn. Failed or unavailable recordings fall back to device speech, and a failure of both paths leaves the transcript available. Speaking-practice microphone recording stops game narration first; learners’ own recordings remain temporary and local.

The generation receipt records the completed files, reused test IDs and reported credits. Tests verify the full inventory against current curriculum/dialogue/conversations, MP3 signatures, voice selection, once-only playback completion, cancellation, stale event handling, fallback and conversation sequencing. Device listening approval remains separate from automated structural checks.
