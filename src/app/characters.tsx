import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useGameSpeech } from "../components/useGameSpeech";
import { Action, Body, Screen, s } from "../components/ui";
import { PageHeading } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { characterArt, companionIdentity, explorerArt } from "../game/artwork";
import { recordings } from "../game/speech";
import { colors, layout } from "../components/theme";
import { companions, createPlayer, type Player } from "../game/model";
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
  const [step, setStep] = useState<"explorer" | "companion">("explorer");
  const [explorerId, setExplorerId] = useState(player?.id ?? "");
  const [companion, setCompanion] = useState(player?.companion ?? companions[0]);
  const { play, stop } = useGameSpeech(save.settings.audio);
  const [speaking, setSpeaking] = useState("");
  if (step === "companion") return <Screen>
    <PageHeading eyebrow="ONE MORE FRIEND" title="Choose your companion." subtitle="Your companion cheers you on through every adventure." />
    <View accessibilityRole="radiogroup" accessibilityLabel="Adventure companion" style={s.wrap}>
      {companions.map((choice) => <Pressable key={choice} accessibilityRole="radio" accessibilityLabel={`${choice} companion`}
        accessibilityState={{ checked: companion === choice }}
        onPress={() => {
          setCompanion(choice);
          // A short recorded hello greets the choice; silent when spoken audio is off.
          if (save.settings.audio) {
            const recording = recordings[`${companionIdentity(choice)}/welcome-0${1 + Math.floor(Math.random() * 3)}`];
            if (recording) {
              const settle = () => setSpeaking((value) => value === choice ? "" : value);
              void play({ id: recording.id, text: recording.text, language: "en-US",
                onStart: () => setSpeaking(choice), onDone: settle, onStopped: settle, onError: settle });
            }
          }
        }}
        style={[styles.character, companion === choice && { backgroundColor: colors.lavender, borderColor: colors.purple }]}>
        <Artwork source={characterArt(companionIdentity(choice), speaking === choice ? "speaking" : companion === choice ? "celebrate" : "happy")!} size={96} />
        <Text style={[layout.section, { textAlign: "center" }]}>{choice.split(" ")[0]}</Text>
        <MaterialIcons name={companion === choice ? "check-circle" : "radio-button-unchecked"} size={24} color={colors.purpleDark} />
      </Pressable>)}
    </View>
    <Action label="Start exploring" icon="arrow-forward" disabled={!companion} onPress={() => {
      stop();
      update((v) => ({ ...v, players: v.players.map((p) => p.id === explorerId ? { ...p, companion } : p) }));
      router.replace({ pathname: "/journey", params: { id: explorerId } });
    }} />
  </Screen>;
  return <Screen>
    <PageHeading eyebrow="YOUR ADVENTURE, YOUR WAY" title="Choose your character." subtitle="Pick your explorer’s look, then add a first name or nickname." />
    <View accessibilityRole="radiogroup" accessibilityLabel="Explorer character" style={s.wrap}>
      {(["aubrey", "lakelynn"] as const).map((choice) => <Pressable key={choice} accessibilityRole="radio" accessibilityLabel={choice === "aubrey" ? "Aubrey character" : "Lake’lynn character"}
        accessibilityState={{ checked: avatar === choice }} onPress={() => setAvatar(choice)}
        style={[styles.character, avatar === choice && { backgroundColor: colors.lavender, borderColor: colors.purple }]}>
        <Artwork source={explorerArt("", choice)!} width={104} height={156} />
        <Text style={[layout.section, { textAlign: "center" }]}>{choice === "aubrey" ? "Aubrey" : "Lake’lynn (Lake)"}</Text>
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
      setExplorerId(id);
      setStep("companion");
    }} />
  </Screen>;
}

const styles = StyleSheet.create({
  character: { flex: 1, minWidth: 128, minHeight: 238, borderRadius: 24, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: "center", padding: 12, gap: 8 },
});
