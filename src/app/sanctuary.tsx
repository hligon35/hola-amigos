import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen, Body, Action, Card } from "../components/ui";
import { PetCard } from "../components/PetCard";
import { SanctuaryShop } from "../components/SanctuaryShop";
import { SanctuaryScene } from "../components/SanctuaryScene";
import { ActivityCard, PageHeading } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { Sheet } from "../components/Sheet";
import { Wallet } from "../components/Playful";
import { colors, layout } from "../components/theme";
import { activityIcons, artwork, characterArt, navigation } from "../game/artwork";
import { useGame } from "../game/store";
import type { Player } from "../game/model";

export default function Sanctuary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, ready } = useGame();
  const p = player(id);
  if (!ready || !p) return <Screen><Body>{ready ? "Choose an explorer first." : "Loading your sanctuary…"}</Body>
    {ready && <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />}</Screen>;
  return <SanctuaryContent key={p.id} p={p} />;
}

function SanctuaryContent({ p }: { p: Player }) {
  const { save, update } = useGame();
  const [selectedPet, setSelectedPet] = useState("");
  const [panel, setPanel] = useState<"home" | "shop" | null>(null);
  const active = p.pets.find((pet) => pet.mission === selectedPet) ?? p.pets[0];
  const change = (fn: (p: Player) => Player) => update((v) => ({ ...v, players: v.players.map((x) => x.id === p.id ? fn(x) : x) }));
  return <Screen>
    <View style={[layout.spread, { flexWrap: "wrap" }]}><PageHeading eyebrow="YOUR SANCTUARY" title="Hello, little friends." /><Wallet coins={p.coins} /></View>
    {p.pets.length ? <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9 }}>
        {p.pets.map((pet) => <Pressable key={pet.mission} accessibilityRole="button" accessibilityLabel={`Select ${pet.name}`}
          accessibilityState={{ selected: active?.mission === pet.mission }} aria-pressed={active?.mission === pet.mission} onPress={() => setSelectedPet(pet.mission)}
          style={{ minHeight: 58, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, borderWidth: 1,
            borderColor: active?.mission === pet.mission ? "#b8a3dc" : colors.line, borderRadius: 18, backgroundColor: active?.mission === pet.mission ? colors.lavender : colors.white }}>
          <Artwork source={characterArt(pet.mission, "happy") ?? navigation.pets} size={40} /><Text style={[layout.small, { fontWeight: "800", color: colors.ink }]}>{pet.name}</Text>
        </Pressable>)}
      </ScrollView>
      <PetCard key={active.mission} pet={active} p={p} change={change} audio={save.settings.audio} />
    </> : <Card color={colors.mint}>
      <View style={{ alignItems: "center" }}><Artwork source={artwork.emptyPet} size={150} /></View>
      <Body>Your first puppy is waiting at the dock. Finish the rescue to welcome your friend home.</Body>
      <Action label="Meet your first friend" onPress={() => router.push({ pathname: "/explore", params: { id: p.id } })} />
    </Card>}
    <ActivityCard title="A cozy little home" subtitle="Bed, outfits & decorations" source={activityIcons.cozyHome} onPress={() => setPanel("home")} />
    <ActivityCard title="Shop & decorate" subtitle="Little treasures for your earned shells" source={activityIcons.shopDecorate} onPress={() => setPanel("shop")} />
    <Sheet visible={panel === "home"} title="Home, sweet sanctuary" headingArt={activityIcons.cozyHome} onClose={() => setPanel(null)}>
      <SanctuaryScene player={p} selected={active?.mission ?? ""} onSelect={(mission) => { setSelectedPet(mission); setPanel(null); }} onDecorate={() => setPanel("shop")} />
    </Sheet>
    <SanctuaryShop key={p.id} visible={panel === "shop"} player={p} change={change} onClose={() => setPanel(null)} />
  </Screen>;
}

