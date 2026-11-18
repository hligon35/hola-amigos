import { Action, Body, Card, Title } from "./ui";
import { useGame } from "../game/store";
import { claimSibling } from "../game/model";
import { claimFamily, familyEligible } from "../game/adventure";
import { difficulties } from "../game/difficulties";

export function FamilyQuests() {
  const { save, update } = useGame();
  const count = save.players.filter((p) => p.runs.dock?.completed).length;
  return <>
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
  </>;
}
