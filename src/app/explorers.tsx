import { Text, View } from "react-native";
import { router } from "expo-router";
import { Action, Body, Card, Screen } from "../components/ui";
import { PageHeading } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { characterArt, companionIdentity, explorerArt } from "../game/artwork";
import { layout } from "../components/theme";
import { useGame } from "../game/store";

export default function Explorers() {
  const { save, ready } = useGame();
  return <Screen>
    <PageHeading eyebrow="CHOOSE YOUR EXPLORER" title="Who’s going on an adventure?" subtitle="Your own character. Your own little world." />
    {!ready ? <Body>Loading your explorers…</Body> : <>
      {save.players.map((p) => <Card key={p.id}>
        <View style={layout.row}>
          <Artwork source={explorerArt(p.name, p.avatar) ?? characterArt(companionIdentity(p.companion), "happy")!} width={80} height={112} />
          <View style={layout.grow}><Text style={layout.heading}>{p.name}</Text><Body>{p.pets.length ? `${p.pets.length} happy friends` : "Critter Cove awaits"}</Body></View>
        </View>
        <Action label={p.avatar ? `Play as ${p.name}` : `Choose ${p.name}’s character`} onPress={() => router.replace({ pathname: p.avatar ? "/journey" : "/characters", params: { id: p.id } })} />
      </Card>)}
      <Action label={save.players.length ? "Add an explorer" : "Create your explorer"} icon="person-add" secondary={!!save.players.length}
        disabled={save.players.length >= 12} onPress={() => router.push("/characters")} />
      <Action label="Family corner" icon="family-restroom" secondary onPress={() => router.push("/family")} />
    </>}
  </Screen>;
}
