import { Sheet } from "../components/Sheet";
import { FactRows, StatTiles } from "../components/InfoPanels";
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
import { adaptiveReview } from "../game/adaptive";
import { missions } from "../game/content";
export default function Practice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const [index, setIndex] = useState(0);
  const [rules, setRules] = useState(false);
  const [started, setStarted] = useState(false);
  const [queue, setQueue] = useState<
    { mission: string; id: string; evidence: Evidence }[]
  >([]);
  const helped = useRef(false);
  const missed = useRef(false);
  if (!ready)
    return (
      <Screen resetKey={`${started}/${index}`}>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen resetKey={`${started}/${index}`}>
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
      <Screen resetKey={`${started}/${index}`}>
        <Title>Memory trail</Title>
        <Body>Follow your memory trail. We’ll start with the phrases that need a little practice.</Body>
        <Action label="How reviews work" secondary icon="info-outline" onPress={() => setRules(true)} />
        <Sheet visible={rules} title="A little practice, a little growth" onClose={() => setRules(false)}>
          <FactRows facts={[
            { label: "Start with the phrases that need practice", detail: "The weakest due phrases come first. Familiar words get fewer clues." },
            { label: "Review at your pace", detail: "Words return sooner when you need help and later as your memory grows." },
            { label: "Earn learning shells", detail: "Scheduled reviews on new days can earn up to five rewards per phrase." },
            { label: "Practise any time", detail: "Free practice is always available. Early repeats do not earn shells or mastery credit." },
          ]} />
        </Sheet>
        <Card>
          <StatTiles stats={[
            { label: "Due for review", value: due.length },
            { label: "Words and phrases learned", value: learned.length },
          ]} />
          <Action
            label={due.length ? "Start due review" : "Practice learned words"}
            disabled={!due.length && !learned.length}
            onPress={() => {
              setQueue(adaptiveReview(p));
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
      <Screen resetKey={`${started}/${index}`}>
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
    <Screen resetKey={`${started}/${index}`}>
      <Title>
        Memory trail · {index + 1} / {queue.length}
      </Title>
      <Progress value={index} total={queue.length} label="Memory trail" />
      <Exercise
        review
        key={index}
        q={reviewChallenge(q, entry.evidence, true)}
        name={p.name}
        companion={p.companion}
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

