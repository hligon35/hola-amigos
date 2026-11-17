import { missions, type Challenge } from "./content.ts";
import type { Evidence } from "./model.ts";

// The same phrase is retrieved in a different format, without the teaching card.
export function reviewChallenge(q: Challenge, evidence: Evidence): Challenge {
  if (evidence === "recall")
    return {
      ...q,
      kind: "cloze",
      prompt: `Write in Spanish: “${q.meaning}”`,
      options: [],
      answer: q.spanish,
    };
  const meanings = [
    ...new Set(missions.flatMap((m) => m.challenges.map((x) => x.meaning))),
  ].filter((x) => x !== q.meaning);
  const offset = [...q.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const options = [
    meanings[offset % meanings.length],
    meanings[(offset + 1) % meanings.length],
  ];
  options.splice(offset % 3, 0, q.meaning);
  return {
    ...q,
    kind: "listen",
    prompt: "Listen and choose the meaning.",
    options,
    answer: q.meaning,
  };
}
