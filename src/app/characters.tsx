import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Screen, s } from "../components/ui";
import { PageHeading } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { explorerArt } from "../game/artwork";
import { colors, layout } from "../components/theme";
import { createPlayer, type Player } from "../game/model";
import { useGame } from "../game/store";

export default function Characters() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { player, ready } = useGame();
  const p = id ? player(id) : undefined;
  if (!ready) return <Screen><Body>Loading your characters…</Body></Screen>;
  if (id && !p) return <Screen><Body>Choose an explorer first.</Body><Action label="Choose explorer" onPress={() => router.replace("/explorers")} /></Screen>;
  return <CharacterSelection key={id ?? "new"} player={p} />;
}

function CharacterSelection({ player }: { player?: Player }) {
  const { save, update } = useGame();
  const [name, setName] = useState(player?.name ?? "");
  const [avatar, setAvatar] = useState<Player["avatar"]>(player?.avatar ?? (player?.name.toLowerCase() === "aubrey" ? "aubrey" : player?.name.toLowerCase().replace(/[^a-z]/g, "") === "lakelynn" ? "lakelynn" : undefined));
  return <Screen>
    <PageHeading eyebrow="YOUR ADVENTURE, YOUR WAY" title="Choose your character." subtitle="Pick your explorer’s look, then add a first name or nickname." />
    <View accessibilityRole="radiogroup" accessibilityLabel="Explorer character" style={s.wrap}>
      {(["aubrey", "lakelynn"] as const).map((choice) => <Pressable key={choice} accessibilityRole="radio" accessibilityLabel={choice === "aubrey" ? "Aubrey character" : "Lake’lynn character"}
        accessibilityState={{ checked: avatar === choice }} onPress={() => setAvatar(choice)}
        style={[styles.character, avatar === choice && { backgroundColor: colors.lavender, borderColor: colors.purple }]}>
        <Artwork source={explorerArt("", choice)!} width={104} height={156} />
        <Text style={[layout.section, { textAlign: "center" }]}>{choice === "aubrey" ? "Aubrey" : "Lake’lynn"}</Text>
        <MaterialIcons name={avatar === choice ? "check-circle" : "radio-button-unchecked"} size={24} color={colors.purpleDark} />
      </Pressable>)}
    </View>
    <Text style={layout.section}>What should we call you?</Text>
    <TextInput accessibilityLabel="Explorer name" placeholder="First name or nickname" maxLength={20} value={name} onChangeText={setName} style={s.input} autoCapitalize="words" />
    <Action label={player ? "Save my character" : "Let’s explore!"} icon="arrow-forward" disabled={!avatar || !name.trim() || (!player && save.players.length >= 12)} onPress={() => {
      if (!avatar || !name.trim()) return;
      const id = player?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      update((v) => ({ ...v, players: player ? v.players.map((p) => p.id === id ? { ...p, name: name.trim(), avatar } : p)
        : v.players.length < 12 ? [...v.players, { ...createPlayer(name, id), avatar }] : v.players }));
      router.replace({ pathname: "/journey", params: { id } });
    }} />
  </Screen>;
}

const styles = StyleSheet.create({
  character: { flex: 1, minWidth: 128, minHeight: 238, borderRadius: 24, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: "center", padding: 12, gap: 8 },
});
