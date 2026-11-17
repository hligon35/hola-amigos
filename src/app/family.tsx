import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import { badges, claimSibling, dueQuestions } from "../game/model";
import { LearningProgress } from "../components/LearningProgress";
import { claimFamily, familyEligible } from "../game/adventure";
import { difficulties } from "../game/difficulties";
import { missions } from "../game/content";
import { router } from "expo-router";
export default function Family() {
  const { save, update, ready } = useGame();
  const count = save.players.filter((p) => p.runs.dock?.completed).length;
  return (
    <Screen>
      <Title>Family progress</Title>
      <Body>
        Each explorer grows at her own pace. This is a shared family view,
        without a parent PIN.
      </Body>
      {ready && (
        <>
          <Card>
            <Title>Sister quest: welcome two friends</Title>
            <Body>
              Two explorers each complete the dock rescue. {Math.min(count, 2)}{" "}
              / 2 complete. Each qualifying explorer receives 20 shells once.
            </Body>
            <Action
              label={
                save.siblingClaimed
                  ? "Team reward collected"
                  : "Collect team reward"
              }
              disabled={save.siblingClaimed || count < 2}
              onPress={() => update(claimSibling)}
            />
          </Card>
          {difficulties.map((difficulty) => {
            const count = save.players.filter((p) =>
              familyEligible(p, difficulty.id),
            ).length;
            return (
              <Card key={difficulty.id}>
                <Title>{difficulty.label} team discovery</Title>
                <Body>
                  Two different explorers each recover a story map page in this
                  difficulty. {count}/2 explorers ready. Eligible explorers
                  receive 20 shop shells once; individual learning progress
                  stays separate.
                </Body>
                <Action
                  label={
                    save.familyQuests?.includes(difficulty.id)
                      ? "Team reward collected"
                      : "Collect discovery reward"
                  }
                  disabled={
                    count < 2 || save.familyQuests?.includes(difficulty.id)
                  }
                  onPress={() => update((v) => claimFamily(v, difficulty.id))}
                />
              </Card>
            );
          })}
          {save.players.map((p) => {
            const stats = Object.values(p.skills);
            const correct = stats.reduce((n, x) => n + x.correct, 0);
            const attempts = stats.reduce((n, x) => n + x.attempts, 0);
            return (
              <Card key={p.id}>
                <Title>{p.name}</Title>
                <Body>
                  {p.pets.length} / {missions.length} rescues · {p.coins} shells
                  · {dueQuestions(p).length} reviews ready
                </Body>
                <Body>
                  {correct} correct responses / {attempts} attempts. Includes
                  retries; this is practice history, not a fluency score.
                </Body>
                <Body>
                  {badges(p).join(" · ") || "First badge in progress"}
                </Body>
                <Body>
                  Memory levels: {stats.filter((x) => x.level >= 3).length}{" "}
                  phrases remembered across longer review intervals.
                </Body>
                <LearningProgress player={p} compact />
                <Action
                  label={`Open ${p.name}’s journey`}
                  secondary
                  onPress={() =>
                    router.push({ pathname: "/journey", params: { id: p.id } })
                  }
                />
              </Card>
            );
          })}
          <Card>
            <Title>Practice together</Title>
            <Body>
              Say “Hola” and introduce yourselves. At snack time, try “Agua, por
              favor.” Let each child choose a phrase to teach the family.
            </Body>
          </Card>
          <Action
            label="Settings and backup"
            icon="settings"
            secondary
            onPress={() => router.push("/settings")}
          />
        </>
      )}
      <Action
        label="Choose explorer"
        icon="switch-account"
        secondary
        onPress={() => router.replace("/")}
      />
    </Screen>
  );
}
