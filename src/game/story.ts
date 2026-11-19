// Story beats: what the scene shows and says at each moment of a chapter.
// Pure so the same rules drive every chapter, difficulty and challenge format.
import { approvedLines } from "./dialogue.ts";
import { personalize, type Challenge } from "./content.ts";
import type { DifficultyId } from "./difficulties.ts";
import type { Pose } from "./artwork.ts";

export type Species = "puppy" | "kitten" | "axolotl";
export type StoryMoment = "intro" | "teach" | "prompt" | "success" | "retry" | "rescue";
export type StorySpeech = { id?: string; text: string; voice?: string; language: string; rate?: number };
export type StoryBeat = {
  /** Changes only when the story moves on, so replays and re-renders never restart audio. */
  key: string;
  moment: StoryMoment;
  speaker: "pet" | "companion";
  line: string;
  /** Secondary bubble text: a translation, revealed transcript, or the question during a reaction. */
  detail?: string;
  petPose: Pose;
  speech?: StorySpeech;
  autoplay: boolean;
};

const species: Record<string, Species> = {
  dock: "puppy", market: "puppy", cafe: "kitten", park: "kitten", lagoon: "axolotl", festival: "axolotl",
};
export const speciesFor = (identity?: string): Species => species[identity ?? ""] ?? "puppy";

export const lessonRate = (difficulty?: DifficultyId) =>
  difficulty === "advanced" ? 1 : difficulty === "intermediate" ? 0.88 : 0.78;

const seedOf = (text: string) => [...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
const pick = (lines: readonly string[], seed: number) => lines[Math.abs(seed) % lines.length];

/** Chapter opening and homecoming are spoken by the chapter's pet in its own recorded voice. */
export function chapterBeat(moment: "intro" | "rescue", { mission, pet, petVoice }: {
  mission: string; pet: Species; petVoice: string;
}): StoryBeat {
  const line = pick(approvedLines(moment === "intro" ? "welcome" : "rescue", pet), seedOf(mission));
  return {
    key: `${moment}/${mission}`, moment, speaker: "pet", line,
    petPose: moment === "intro" ? "happy" : "celebrate",
    speech: { text: line, voice: petVoice, language: "en-US", rate: 0.9 },
    autoplay: true,
  };
}

/**
 * One challenge as a story: the pet teaches or asks, the player answers, and the companion reacts.
 * Listening prompts never print the Spanish until the transcript clue is used.
 */
export function exerciseBeat({ q, mission, name, phase, correct, attempt, transcript, guided, difficulty, companionVoice }: {
  q: Challenge; mission: string; name: string; phase: "learn" | "try"; correct: boolean; attempt: number;
  transcript: boolean; guided: boolean; difficulty?: DifficultyId; companionVoice: string;
}): StoryBeat {
  const text = (value: string) => personalize(value, name);
  const phrase: StorySpeech = {
    id: `curriculum/${mission}/${q.id}`, text: text(q.spanish), language: "es-MX", rate: lessonRate(difficulty),
  };
  if (phase === "learn")
    return {
      key: `teach/${mission}/${q.id}`, moment: "teach", speaker: "pet", line: text(q.spanish),
      detail: guided ? text(q.meaning) : undefined, petPose: "happy", speech: phrase, autoplay: true,
    };
  const listening = q.kind === "listen";
  const revealed = listening && transcript ? text(q.spanish) : undefined;
  if (correct || attempt) {
    const event = correct ? "correct" : "retry";
    const line = pick(approvedLines(event, "axolotl"), seedOf(q.id) + attempt);
    return {
      key: `${event}/${mission}/${q.id}/${attempt}`, moment: correct ? "success" : "retry", speaker: "companion", line,
      // A retry keeps the question in view so the player never loses what was asked.
      detail: correct ? undefined : [text(q.prompt), revealed].filter(Boolean).join(" · "),
      petPose: correct ? "celebrate" : "encouraging",
      speech: { text: line, voice: companionVoice, language: "en-US", rate: 0.9 },
      autoplay: attempt > 0,
    };
  }
  return {
    key: `prompt/${mission}/${q.id}`, moment: "prompt", speaker: "pet", line: text(q.prompt),
    detail: revealed, petPose: "thinking",
    speech: listening ? phrase : { text: text(q.prompt), language: "en-US", rate: 0.9 },
    autoplay: listening,
  };
}
