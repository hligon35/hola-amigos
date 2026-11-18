import { useRef, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { Burst, Progress, FeedbackPanel } from "../components/Playful";
import { useFeedback } from "../components/FeedbackProvider";
import { Exercise } from "../components/Exercise";
import { useGame } from "../game/store";
import { missions, type Challenge } from "../game/content";
import { reviewAnswer, skillKey } from "../game/model";
type Pair = { key: string; mission: string; q: Challenge };
function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export default function Games() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const { signal } = useFeedback();
  const [lastChoice, setLastChoice] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"menu" | "match" | "listen">("menu");
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [right, setRight] = useState<Pair[]>([]);
  const [selected, setSelected] = useState("");
  const [matched, setMatched] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [index, setIndex] = useState(0);
  const mistakes = useRef(new Set<string>());
  const helped = useRef(false);
  const solved = useRef(new Set<string>());
  if (!ready)
    return (
      <Screen resetKey={`${mode}/${index}`}>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen resetKey={`${mode}/${index}`}>
        <Body>Choose an explorer first.</Body>
      </Screen>
    );
  const learned = missions
    .flatMap((m) =>
      m.challenges
        .filter((q) => p.skills[skillKey(m.id, q.id)]?.correct > 0)
        .map((q) => ({ key: skillKey(m.id, q.id), mission: m.id, q })),
    )
    .filter(
      (v, i, a) =>
        a.findIndex(
          (x) => x.q.spanish === v.q.spanish || x.q.meaning === v.q.meaning,
        ) === i,
    );
  const start = (kind: "match" | "listen") => {
    const pool = shuffle(learned).slice(0, 6);
    setPairs(pool);
    setRight(shuffle(pool));
    setMatched([]);
    setSelected("");
    setIndex(0);
    setFeedback("");
    helped.current = false;
    mistakes.current.clear();
    solved.current.clear();
    setMode(kind);
  };
  const record = (key: string, correct: boolean, extraHelp = false) =>
    update((v) => ({
      ...v,
      players: v.players.map((x) =>
        x.id === id
          ? reviewAnswer(
              x,
              key,
              correct,
              extraHelp || mistakes.current.has(key),
            )
          : x,
      ),
    }));
  if (mode === "menu")
    return (
      <Screen resetKey={`${mode}/${index}`}>
        <Title>Practice playground</Title>
        <Body>
          Play with words you have already learned. No timer, no lost lives.
        </Body>
        <Card>
          <Title>Match the friends</Title>
          <Body>Choose a Spanish phrase, then find its English meaning.</Body>
          <Action
            label="Play matching"

            icon="extension"
            disabled={learned.length < 2}
            onPress={() => start("match")}
          />
        </Card>
        <Card>
          <Title>Listening hunt</Title>
          <Body>
            Hear a Spanish phrase and choose its meaning. Show words whenever
            you need help.
          </Body>
          <Action
            label="Play listening hunt"

            icon="hearing"
            disabled={learned.length < 2}
            onPress={() => start("listen")}
          />
        </Card>
        {learned.length < 2 && (
          <Body>
            Finish a few adventure challenges to unlock the playground.
          </Body>
        )}
        <Action
          label="Back to journey"

          icon="explore"
          secondary
          onPress={() =>
            router.replace({ pathname: "/journey", params: { id } })
          }
        />
      </Screen>
    );
  const done =
    mode === "match" ? matched.length === pairs.length : index >= pairs.length;
  if (done)
    return (
      <Screen resetKey={`${mode}/${index}`}>
        <Title>¡Buen trabajo!</Title>
        <Burst />
        <Body>
          You practiced {pairs.length} phrases. Your memory trail has been
          updated.
        </Body>
        <Action label="Play another game" icon="sports-esports" onPress={() => setMode("menu")} />
        <Action
          label="Return to journey"

          icon="explore"
          secondary
          onPress={() =>
            router.replace({ pathname: "/journey", params: { id } })
          }
        />
      </Screen>
    );
  if (mode === "listen") {
    const current = pairs[index];
    const q: Challenge = {
      ...current.q,
      kind: "listen",
      prompt: "Listen and choose the meaning.",
      options: right.map((x) => x.q.meaning),
      answer: current.q.meaning,
    };
    return (
      <Screen resetKey={`${mode}/${index}`}>
        <Title>
          Listening hunt · {index + 1} / {pairs.length}
        </Title>
        <Progress value={index} total={pairs.length} label="Listening hunt" />
        <Exercise
          review
          key={index}
          q={q}
          name={p.name}
        companion={p.companion}
          guided={false}
          mission={current.mission}
          onHelp={() => {
            helped.current = true;
          }}
          onAnswer={(ok, hint) => {
            record(current.key, ok, hint || helped.current);
            if (!ok) mistakes.current.add(current.key);
          }}
          onNext={() => {
            helped.current = false;
            setIndex((v) => v + 1);
          }}
        />
        <Action label="Leave game" icon="pause" secondary onPress={() => setMode("menu")} />
      </Screen>
    );
  }
  return (
    <Screen resetKey={`${mode}/${index}`}>
      <Title>Match the friends</Title>
      <Progress
        value={matched.length}
        total={pairs.length}
        label="Pairs found"
      />
      <Card>
        <Title>1 · Choose Spanish</Title>
        {pairs.map((pair) => (
          <Action
            key={pair.key}
            label={`${selected === pair.key ? "Selected: " : ""}${pair.q.spanish.replaceAll("{name}", p.name)}`}
            disabled={matched.includes(pair.key)}
            secondary
            tone={
              matched.includes(pair.key)
                ? "success"
                : selected === pair.key
                  ? "selected"
                  : "neutral"
            }
            onPress={() => {
              setSelected(pair.key);
              setLastChoice("");
            }}
          />
        ))}
      </Card>
      <Card>
        <Title>2 · Choose the meaning</Title>
        {right.map((pair) => (
          <Action
            key={pair.key}
            label={pair.q.meaning.replaceAll("{name}", p.name)}
            tone={
              matched.includes(pair.key)
                ? "success"
                : lastChoice === pair.key && result === false
                  ? "retry"
                  : "neutral"
            }
            secondary
            disabled={!selected || matched.includes(pair.key)}
            onPress={() => {
              if (solved.current.has(selected)) return;
              const ok = pair.key === selected;
              setLastChoice(pair.key);
              setResult(ok);
              signal(ok ? "success" : "retry");
              record(selected, ok);
              if (ok) {
                solved.current.add(selected);
                setMatched((v) => [...v, selected]);
                setFeedback("¡Muy bien! A matching pair.");
                setSelected("");
              } else {
                mistakes.current.add(selected);
                setFeedback("Not quite. Try another meaning; there’s no rush.");
              }
            }}
          />
        ))}
      </Card>
      {!!feedback && (
        <FeedbackPanel success={!!result}>
          <Body>{feedback}</Body>
          {result && <Burst seed={matched.length} />}
        </FeedbackPanel>
      )}
      <Action label="Leave game" icon="pause" secondary onPress={() => setMode("menu")} />
    </Screen>
  );
}

