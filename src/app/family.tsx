import { Body, Screen } from "../components/ui";
import { FamilyQuests } from "../components/FamilyQuests";
import { FloatingCompanion } from "../components/FloatingCompanion";
import { useExplorerId } from "../components/ExplorerProvider";
import { useGame } from "../game/store";

export default function Family() {
  const { ready, player } = useGame();
  const id = useExplorerId();
  const explorer = id ? player(id) : undefined;
  return <Screen>
    {ready ? <FamilyQuests /> : <Body>Loading your family’s adventures…</Body>}
    {explorer && <FloatingCompanion key={explorer.id} player={explorer} inline />}
  </Screen>;
}
