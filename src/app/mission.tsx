import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import {
  answer,
  advance,
  help,
  runFor,
  unlocked,
  type Player,
} from "../game/model";
import { getMission } from "../game/content";
import { Exercise } from "../components/Exercise";
import { Burst, Progress, Wallet } from "../components/Playful";
import { Character } from "../components/Character";
import { ChapterArtwork } from "../components/ChapterArtwork";
export default function Mission() {
  const { id, mission = "dock" } = useLocalSearchParams<{
    id: string;
    mission: string;
  }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const m = getMission(mission);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState(0);
  const [round, setRound] = useState(0);
  if (!ready)
    return (
      <Screen resetKey={`${mission}/${round}/${finished}`}>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p || !m || !unlocked(p, mission))
    return (
      <Screen resetKey={`${mission}/${round}/${finished}`}>
        <Body>This mission isn’t available yet.</Body>
        <Action
          label="Choose explorer"
          icon="switch-account"
          onPress={() => router.replace("/explorers")}
        />
      </Screen>
    );
  const r = runFor(p, mission);
  const q = m.challenges[r.step];
  const change = (fn: (p: Player) => Player) =>
    update((v) => ({
      ...v,
      players: v.players.map((x) => (x.id === id ? fn(x) : x)),
    }));
  if (finished)
    return (
      <Screen resetKey={`${mission}/${round}/${finished}`}>
        <Title>A new friend is home!</Title>
        <ChapterArtwork mission={mission} kind="rescue" label={`${m.place}: ${m.pet} welcomed safely home`} />
        <Burst />
        <Wallet coins={p.coins} />
        <Body>
          {earned
            ? `+${earned} rescue bonus shells!`
            : "A lovely adventure together!"}
        </Body>
        <Character
          event="rescue"
          pet
          mission={mission}
          character={
            m.pet.includes("kitten") || m.pet === "Kitten"
              ? "kitten"
              : m.pet.includes("axolotl") || m.pet === "Axolotl"
                ? "axolotl"
                : "puppy"
          }
        />
        <Card>
          <Body>
            {r.completed
              ? `${m.pet} has a cozy home in your sanctuary. First-time rescues earn ${m.reward} bonus shells for the shop. Learning shells are earned separately through answers and scheduled reviews.`
              : ""}
          </Body>
          <Action
            label="Visit sanctuary"
            icon="pets"
            onPress={() =>
              router.replace({ pathname: "/sanctuary", params: { id } })
            }
          />
          <Action
            label="Continue journey"
            icon="explore"
            secondary
            onPress={() =>
              router.replace({ pathname: "/journey", params: { id } })
            }
          />
        </Card>
      </Screen>
    );
  return (
    <Screen resetKey={`${mission}/${round}/${finished}`}>
      <Body>
        {m.place} · {p.companion}
      </Body>
      <Title>{m.title}</Title>
      <Progress
        value={r.step + Number(r.solved)}
        total={m.challenges.length}
        label="Rescue progress"
      />
      {r.step === 0 && !r.solved && <ChapterArtwork mission={mission} kind="mission" compact label={`${m.place}: ${m.story}`} />}
      {q.finale && (
        <Card>
          <Title>Chapter finale</Title>
          <Body>
            Use what you learned without the discovery card. Clues and retries
            are always available. After using help, try the step again
            independently to continue.
          </Body>
        </Card>
      )}
      <Exercise
        key={`${mission}-${r.step}-${round}`}
        q={q}
        nextLabel={
          q.finale && (r.helped || r.misses > 0)
            ? "Try finale again without clues"
            : "Continue"
        }
        name={p.name}
        companion={p.companion}
        guided={p.guided}
        solved={r.solved}
        mission={mission}
        onHelp={() => change((x) => help(x, mission))}
        onAnswer={(ok) => change((x) => answer(x, ok, mission))}
        onNext={() => {
          const last = r.step === m.challenges.length - 1;
          const retryFinale = q.finale && (r.helped || r.misses > 0);
          change((x) => advance(x, mission));
          setRound((value) => value + 1);
          if (last && !retryFinale) {
            setEarned(r.completed ? 0 : m.reward);
            setFinished(true);
          }
        }}
      />
      <Action
        label="Pause · keep my progress"
        icon="pause"
        secondary
        onPress={() => router.replace({ pathname: "/journey", params: { id } })}
      />
    </Screen>
  );
}

