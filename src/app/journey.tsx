import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import {
  badges,
  claimDaily,
  companions,
  dayKey,
  dueQuestions,
  runFor,
  unlocked,
} from "../game/model";
import { missions } from "../game/content";
import { Character } from "../components/Character";
export default function Journey() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const p = player(id);
  if (!ready)
    return (
      <Screen>
        <Body>Loading your adventure…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen>
        <Body>Choose an explorer first.</Body>
        <Action label="Choose explorer" onPress={() => router.replace("/")} />
      </Screen>
    );
  const due = dueQuestions(p).length;
  const today = p.activity[dayKey()]?.length ?? 0;
  return (
    <Screen>
      <Title>{p.name}’s adventure</Title>
      <Body>
        {p.companion} · {p.coins} shells · {p.pets.length} friends rescued
      </Body>
      <Character event="welcome" />
      <Card>
        <Title>Your daily adventure</Title>
        <Body>
          {today} / {save.settings.dailyGoal} different challenges practiced
          today. Missing a day never takes anything away.
        </Body>
        <Action
          label={
            p.dailyClaims.includes(dayKey())
              ? "Daily reward collected"
              : "Collect 10 shells"
          }
          disabled={
            today < save.settings.dailyGoal || p.dailyClaims.includes(dayKey())
          }
          onPress={() =>
            update((v) => ({
              ...v,
              players: v.players.map((x) =>
                x.id === id ? claimDaily(x, v.settings.dailyGoal) : x,
              ),
            }))
          }
        />
        <Action
          label={
            due
              ? `Memory trail · ${due} ready to revisit`
              : "Practice your learned words"
          }
          secondary
          onPress={() => router.push({ pathname: "/practice", params: { id } })}
        />
      </Card>
      {missions.map((m, i) => {
        const r = runFor(p, m.id);
        const open = unlocked(p, m.id);
        return (
          <Card key={m.id}>
            <Body>
              {i + 1} · {m.place} ·{" "}
              {r.completed ? "Rescued" : open ? "Unlocked" : "Locked"}
            </Body>
            <Title>{m.title}</Title>
            <Body>{m.story}</Body>
            <Body>
              {m.challenges.length} challenges · {m.reward} shells on first
              completion
            </Body>
            <Action
              label={
                !open
                  ? "Finish the previous chapter"
                  : r.completed
                    ? "Visit again"
                    : r.step
                      ? "Continue mission"
                      : "Explore mission"
              }
              disabled={!open}
              onPress={() =>
                router.push({
                  pathname: "/mission",
                  params: { id, mission: m.id },
                })
              }
            />
          </Card>
        );
      })}
      <Action
        label="Practice playground"
        secondary
        onPress={() => router.push({ pathname: "/games", params: { id } })}
      />
      <Action
        label="Visit sanctuary"
        onPress={() => router.push({ pathname: "/sanctuary", params: { id } })}
      />
      <Card>
        <Title>Your badges</Title>
        <Body>
          {badges(p).join(" · ") || "Your first badge is waiting at the dock."}
        </Body>
      </Card>
      <Card>
        <Title>Choose your companion</Title>
        {companions.map((c) => (
          <Action
            key={c}
            label={`${p.companion === c ? "Selected: " : ""}${c}`}
            secondary
            onPress={() =>
              update((v) => ({
                ...v,
                players: v.players.map((x) =>
                  x.id === id ? { ...x, companion: c } : x,
                ),
              }))
            }
          />
        ))}
        <Action
          label={p.guided ? "English help: on" : "English help: off"}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              players: v.players.map((x) =>
                x.id === id ? { ...x, guided: !x.guided } : x,
              ),
            }))
          }
        />
      </Card>
      <Action
        label="Switch explorer"
        secondary
        onPress={() => router.replace("/")}
      />
    </Screen>
  );
}
