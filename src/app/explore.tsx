import { router, useLocalSearchParams } from "expo-router";
import { Screen, Body, Action } from "../components/ui";
import { PageHeading, ActivityCard } from "../components/CompactCards";
import { JourneyMap } from "../components/JourneyMap";
import { navigation } from "../game/artwork";
import { useGame } from "../game/store";

export default function Explore() {
  const { id, mission } = useLocalSearchParams<{ id: string; mission?: string }>();
  const { player, ready } = useGame();
  const p = player(id);
  if (!ready || !p) return <Screen><Body>{ready ? "Choose an explorer first." : "Loading your world…"}</Body>
    {ready && <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />}</Screen>;
  return <Screen>
    <PageHeading eyebrow="ADVENTURE TRAIL" title="One friend at a time." subtitle="Every little step leads to a new discovery." />
    <ActivityCard title="The friendship map" subtitle="Story discoveries with the market keeper" source={navigation.explore}
      onPress={() => router.push({ pathname: "/adventure", params: { id } })} />
    <JourneyMap key={`${id}-${mission ?? ""}`} initialMission={mission} player={p}
      onOpen={(mission) => router.push({ pathname: "/mission", params: { id, mission } })} />
  </Screen>;
}

