import { missions } from "./content.ts";
import {
  dueQuestions,
  skillKey,
  unlocked,
  type Evidence,
  type Player,
} from "./model.ts";

export function adaptiveReview(p: Player, now = Date.now(), limit = 8) {
  const due = dueQuestions(p, now);
  const learned = missions
    .filter((m) => unlocked(p, m.id))
    .flatMap((m) =>
      m.challenges
        .filter((q) => p.skills[skillKey(m.id, q.id)]?.correct > 0)
        .map((q) => ({ mission: m.id, q })),
    );
  return [...(due.length ? due : learned)]
    .sort((a, b) => {
      const left = p.skills[skillKey(a.mission, a.q.id)];
      const right = p.skills[skillKey(b.mission, b.q.id)];
      return (
        left.level - right.level ||
        left.correct / Math.max(1, left.attempts) -
          right.correct / Math.max(1, right.attempts) ||
        left.due - right.due
      );
    })
    .slice(0, Math.max(0, limit))
    .map((x) => {
      const progress = p.skills[skillKey(x.mission, x.q.id)];
      // Fill missing evidence first, then alternate formats as correct counts grow.
      const evidence: Evidence = !progress.forms.includes("recall")
        ? "recall"
        : !progress.forms.includes("recognition")
          ? "recognition"
          : progress.correct % 2
            ? "recall"
            : "recognition";
      return { mission: x.mission, id: x.q.id, evidence };
    });
}
