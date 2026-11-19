import { setAudioModeAsync } from "expo-audio";

// expo-audio resets omitted fields to defaults, and iOS mutes `playsInSilentMode: false`
// sessions with the ringer switch. Every mode change therefore states the full intent.
const playback = { playsInSilentMode: true, allowsRecording: false } as const;
const recording = { playsInSilentMode: true, allowsRecording: true } as const;

let configured: Promise<void> | undefined;

/** Learning audio plays like media: audible with the ringer switch on silent. */
export function playbackSession() {
  configured ??= setAudioModeAsync(playback).catch(() => {});
  return configured;
}

/** Microphone capture for the speaking studio; call `playbackSession` when it ends. */
export async function recordingSession() {
  configured = undefined;
  await setAudioModeAsync(recording);
}
