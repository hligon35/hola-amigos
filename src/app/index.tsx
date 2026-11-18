import { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Action, Body, Card, Screen, Title, s } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { PageHeading } from "../components/CompactCards";
import { Sheet } from "../components/Sheet";
import { layout } from "../components/theme";
import { artwork, characterArt, companionIdentity, explorerArt } from "../game/artwork";
import { useGame } from "../game/store";
import { createPlayer } from "../game/model";

export default function Profiles() {
  const { save, ready, update } = useGame();
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  return <Screen>
    <View style={{ alignItems: "center" }}><Artwork source={artwork.welcome} size={150} /></View>
    <PageHeading title="Your adventure starts here." subtitle="Choose an explorer. Everyone has their own progress, pets and discoveries." />
    {!ready ? <Body>Loading your adventure…</Body> : <>
      {save.players.map((p) => <Card key={p.id}>
        <View style={layout.row}>
          <Artwork source={explorerArt(p.name) ?? characterArt(companionIdentity(p.companion), "happy")!} size={80} />
          <View style={[layout.grow, { gap: 5 }]}><Title>{p.name}</Title><Body>{p.pets.length ? `${p.pets.length} happy friends` : "Critter Cove awaits"}</Body></View>
        </View>
        <Action label={`Play as ${p.name}`} onPress={() => router.replace({ pathname: "/journey", params: { id: p.id } })} />
      </Card>)}
      <Action label={save.players.length ? "Add an explorer" : "Create your explorer"} icon="person-add" secondary={!!save.players.length}
        disabled={save.players.length >= 12} onPress={() => setCreating(true)} />
      <Action label="Family corner" icon="family-restroom" secondary onPress={() => router.push("/family")} />
    </>}
    <Sheet visible={creating} title="A new little explorer" onClose={() => setCreating(false)}>
      <Body>What should we call you?</Body>
      <TextInput accessibilityLabel="Explorer name" placeholder="First name or nickname" maxLength={20} value={name} onChangeText={setName} style={s.input} autoCapitalize="words" />
      <Action label="Let’s explore!" disabled={!ready || !name.trim() || save.players.length >= 12} onPress={() => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        update((v) => ({ ...v, players: [...v.players, createPlayer(name, id)] }));
        setName(""); setCreating(false); router.replace({ pathname: "/journey", params: { id } });
      }} />
    </Sheet>
  </Screen>;
}
