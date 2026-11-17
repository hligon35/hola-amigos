import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { Burst, Progress } from "../components/Playful";
import { Exercise } from "../components/Exercise";
import { useGame } from "../game/store";
import {
  dueQuestions,
  reviewAnswer,
  skillKey,
  type Evidence,
} from "../game/model";
import { reviewChallenge } from "../game/review";
import { missions } from "../game/content";
export default function Practice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [queue, setQueue] = useState<
    { mission: string; id: string; evidence: Evidence }[]
  >([]);
  const helped = useRef(false);
  const missed = useRef(false);
  if (!ready)
    return (
      <Screen>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen>
        <Body>Choose an explorer first.</Body>
      </Screen>
    );
  const due = dueQuestions(p);
  const learned = missions.flatMap((m) =>
    m.challenges
      .filter((q) => p.skills[skillKey(m.id, q.id)]?.correct > 0)
      .map((q) => ({ mission: m.id, q })),
  );
  if (!started)
    return (
      <Screen>
        <Title>Memory trail</Title>
        <Body>
          Practice focuses on your weakest due phrases first. Review familiar words with fewer clues. Words return sooner when you
          need help, and later as your memory grows. Scheduled reviews on new
          days earn learning shells, up to five rewards per phrase. Free
          practice is always available; early repeats do not earn shells or
          mastery credit.
        </Body>
        <Card>
          <Body>
            {due.length} due for review · {learned.length} words and phrases
            learned
          </Body>
          <Action
            label={due.length ? "Start due review" : "Practice learned words"}
            disabled={!due.length && !learned.length}
            onPress={() => {
              setQueue(
                [...(due.length ? due : learned)]
                  .sort((a, b) => {
                    const left = p.skills[skillKey(a.mission, a.q.id)];
                    const right = p.skills[skillKey(b.mission, b.q.id)];
                    return left.level - right.level ||
                      left.correct / Math.max(1, left.attempts) - right.correct / Math.max(1, right.attempts) ||
                      left.due - right.due;
                  })
                  .slice(0, 8)
                  .map((x) => ({
                    mission: x.mission,
                    id: x.q.id,
                    evidence: p.skills[
                      skillKey(x.mission, x.q.id)
                    ]?.forms.includes("recall")
                      ? ("recognition" as const)
                      : ("recall" as const),
                  })),
              );
              setStarted(true);
            }}
          />
        </Card>
        <Action
          label="Return to journey"
          icon="explore"
          secondary
          onPress={() => router.back()}
        />
      </Screen>
    );
  const entry = queue[index];
  const q =
    entry &&
    missions
      .find((m) => m.id === entry.mission)
      ?.challenges.find((q) => q.id === entry.id);
  if (!entry || !q)
    return (
      <Screen>
        <Title>Memory trail complete!</Title>
        <Burst />
        <Body>
          Great practice. Your next reviews are scheduled on this device.
        </Body>
        <Action
          label="Back to journey"
          icon="explore"
          onPress={() =>
            router.replace({ pathname: "/journey", params: { id } })
          }
        />
      </Screen>
    );
  return (
    <Screen>
      <Title>
        Memory trail · {index + 1} / {queue.length}
      </Title>
      <Progress value={index} total={queue.length} label="Memory trail" />
      <Exercise
        review
        key={index}
        q={reviewChallenge(q, entry.evidence)}
        name={p.name}
        guided={false}
        mission={entry.mission}
        onHelp={() => {
          helped.current = true;
        }}
        onAnswer={(ok, hint) => {
          update((v) => ({
            ...v,
            players: v.players.map((x) =>
              x.id === id
                ? reviewAnswer(
                    x,
                    skillKey(entry.mission, q.id),
                    ok,
                    helped.current || hint || missed.current,
                    Date.now(),
                    entry.evidence,
                  )
                : x,
            ),
          }));
          if (!ok) missed.current = true;
        }}
        onNext={() => {
          helped.current = false;
          missed.current = false;
          setIndex((i) => i + 1);
        }}
      />
      <Action
        label="Finish practice later"
        icon="pause"
        secondary
        onPress={() => router.back()}
      />
    </Screen>
  );
}
