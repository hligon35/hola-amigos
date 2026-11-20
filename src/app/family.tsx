import { Body, Screen } from "../components/ui";
import { FamilyQuests } from "../components/FamilyQuests";
import { useGame } from "../game/store";

export default function Family() {
  const { ready } = useGame();
  return <Screen>
    {ready ? <FamilyQuests /> : <Body>Loading your family’s adventures…</Body>}
  </Screen>;
}
