import { missions, type Challenge } from "./content.ts";
import type { Evidence } from "./model.ts";

// The same phrase is retrieved in a different format, without the teaching card.
export function reviewChallenge(
  q: Challenge,
  evidence: Evidence,
  contextual = false,
): Challenge {
  if (evidence === "recall")
    return {
      ...q,
      kind: "cloze",
      prompt:
        contextual && q.context
          ? q.context
          : `Write in Spanish: “${q.meaning}”`,
      options: [],
      answer: q.spanish,
    };
  const chapter = missions.find((m) => m.challenges.includes(q));
  const pool = missions
    .filter((m) => !chapter || m.difficulty === chapter.difficulty)
    .flatMap((m) => m.challenges);
  const related = pool.filter(
    (item) => item.skill === q.skill && item.meaning !== q.meaning,
  );
  const candidates =
    new Set(related.map((item) => item.meaning)).size >= 2 ? related : pool;
  const meanings = [...new Set(candidates.map((item) => item.meaning))].filter(
    (meaning) => meaning !== q.meaning,
  );
  const offset = [...q.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const options = [
    meanings[offset % meanings.length],
    meanings[(offset + 1) % meanings.length],
  ];
  options.splice(offset % 3, 0, q.meaning);
  return {
    ...q,
    kind: "listen",
    acceptedAnswers: undefined,
    prompt: "Listen and choose the meaning.",
    options,
    answer: q.meaning,
  };
}
