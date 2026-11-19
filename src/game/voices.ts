/**
 * Stable, device-local speech profiles. These are synthetic system voices, not
 * recordings or voice clones of the children who inspired the game.
 * No remote audio requests or personal data are sent by this module.
 */
import type { Voice } from "expo-speech";
import type { Character } from "./dialogue";

export type SpeechRole = Character | "companion-coral" | "companion-moon" | "companion-sunny";

export const speechProfiles: Record<SpeechRole, { language: string; rate: number; pitch: number; voiceSlot: number }> = {
  axolotl: { language: "en-US", rate: 0.90, pitch: 1.08, voiceSlot: 0 },
  puppy: { language: "en-US", rate: 1.02, pitch: 1.16, voiceSlot: 1 },
  kitten: { language: "en-US", rate: 0.94, pitch: 1.12, voiceSlot: 2 },
  keeper: { language: "en-US", rate: 0.83, pitch: 0.94, voiceSlot: 3 },
  "companion-coral": { language: "en-US", rate: 0.91, pitch: 1.07, voiceSlot: 0 },
  "companion-moon": { language: "en-US", rate: 0.84, pitch: 0.97, voiceSlot: 1 },
  "companion-sunny": { language: "en-US", rate: 1.01, pitch: 1.15, voiceSlot: 2 },
};

/** Fallback is deterministic even when a device has only one installed voice. */
export function chooseSpeechVoice(voices: Pick<Voice, "identifier" | "language">[], language: string, slot: number): string | undefined {
  const locale = language.toLowerCase();
  const base = locale.split("-")[0];
  const supported = voices
    .filter((voice) => voice.language?.toLowerCase().split(/[-_]/)[0] === base)
    .sort((a, b) => a.identifier.localeCompare(b.identifier));
  if (!supported.length) return undefined;
  const exact = supported.filter((voice) => voice.language.toLowerCase().replace("_", "-") === locale);
  const pool = exact.length ? exact : supported;
  return pool[((slot % pool.length) + pool.length) % pool.length]?.identifier;
}

/** Stable turn-to-speaker mapping; never alternate a voice within one role. */
export function conversationVoice(voices: Pick<Voice, "identifier" | "language">[], speaker: number): string | undefined {
  return chooseSpeechVoice(voices, "es-MX", speaker);
}
