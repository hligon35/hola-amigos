/**
 * Generated mappings are filled by npm run speech:import.
 * Keep this stub checked in: fresh clones can run using TTS until audio is imported.
 * The importer writes static require() calls here for Expo/Metro bundling.
 */
import type { AudioSource } from "expo-audio";
export const recordedSpeech: Record<string, AudioSource> = {};
export function characterRecording(identity: string, event: string, variant: number): AudioSource | undefined {
  return recordedSpeech[`character/${identity}/${event}-${String(variant).padStart(2, "0")}`];
}
export function curriculumRecording(mission: string, objective: string): AudioSource | undefined {
  return recordedSpeech[`curriculum/${mission}/${objective}`];
}
export function conversationRecording(conversationIndex: number, turn: number): AudioSource | undefined {
  return recordedSpeech[`conversations/${conversationIndex + 1}/turn-${turn + 1}`];
}
