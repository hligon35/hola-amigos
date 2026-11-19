import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useGameSpeech } from "../components/useGameSpeech";
import { Action, Body, Screen, s } from "../components/ui";
import { PageHeading } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { characterArt, companionIdentity, explorerArt } from "../game/artwork";
import { recordings } from "../game/speech";
import { colors, layout } from "../components/theme";
import { companions, createPlayer, type Player } from "../game/model";
import { useGame } from "../game/store";
import { Glyph } from "../components/Glyph";

export default function Characters() {
  const { id, add } = useLocalSearchParams<{ id?: string; add?: string }>();
  const { player, ready, save } = useGame();
  const p = id ? player(id) : undefined;
  if (!ready) return <Screen><Body>Loading your characters…</Body></Screen>;
  if ((id && !p) || (!id && save.players.length > 0 && add !== "1")) return <Redirect href="/" />;
  return <CharacterSelection key={id ?? "new"} player={p} />;
}

function CharacterSelection({ player }: { player?: Player }) {
  const { save, update } = useGame();
  const [name, setName] = useState(player?.name ?? "");
  const [avatar, setAvatar] = useState<Player["avatar"]>(player?.avatar ?? (player?.name.toLowerCase() === "aubrey" ? "aubrey" : player?.name.toLowerCase().replace(/[^a-z]/g, "") === "lakelynn" ? "lakelynn" : undefined));
  const [step, setStep] = useState<"explorer" | "companion">("explorer");
  const [companion, setCompanion] = useState(player?.companion ?? companions[0]);
  const submitted = useRef(false);
  const { play, stop } = useGameSpeech(save.settings.audio);
  const [speaking, setSpeaking] = useState("");
  if (step === "companion") return <Screen>
    <PageHeading title="Choose your companion." subtitle="Your companion cheers you on through every adventure." />
    <View accessibilityRole="radiogroup" accessibilityLabel="Adventure companion" style={styles.companions}>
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
        style={[styles.companion, companion === choice && styles.selected]}>
        <Artwork source={characterArt(companionIdentity(choice), speaking === choice ? "speaking" : companion === choice ? "celebrate" : "happy")!} size={68} />
        <Text style={styles.companionName}>{choice.split(" ")[0]}</Text>
        <Glyph name={companion === choice ? "check-circle" : "radio-button-unchecked"} size={20} color={colors.purpleDark} />
      </Pressable>)}
    </View>
    <Action label="Start exploring" icon="arrow-forward" disabled={!companion || (!player && save.players.length >= 12)} onPress={() => {
      if (submitted.current || !avatar || !name.trim() || (!player && save.players.length >= 12)) return;
      submitted.current = true;
      stop();
      const id = player?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      update((v) => player
        ? { ...v, activeExplorerId: id, players: v.players.map((p) => p.id === id ? { ...p, companion } : p) }
        : v.players.length < 12
          ? { ...v, activeExplorerId: id, players: [...v.players, { ...createPlayer(name, id), avatar, companion }] }
          : v);
      router.replace({ pathname: "/journey", params: { id } });
    }} />
    <Action label="Back to character" secondary onPress={() => { stop(); setStep("explorer"); }} />
  </Screen>;
  return <Screen>
    <PageHeading title="Choose your character." subtitle="Pick your explorer’s look, then add a first name or nickname." />
    <View accessibilityRole="radiogroup" accessibilityLabel="Explorer character" style={s.wrap}>
      {(["aubrey", "lakelynn"] as const).map((choice) => <Pressable key={choice} accessibilityRole="radio" accessibilityLabel={choice === "aubrey" ? "Aubrey character" : "Lake’lynn character"}
        accessibilityState={{ checked: avatar === choice }} onPress={() => setAvatar(choice)}
        style={[styles.character, avatar === choice && styles.selected]}>
        <Artwork source={explorerArt("", choice)!} width={104} height={156} />
        <Text style={[layout.section, { textAlign: "center" }]}>{choice === "aubrey" ? "Aubrey" : "Lake’lynn (Lake)"}</Text>
        <Glyph name={avatar === choice ? "check-circle" : "radio-button-unchecked"} size={24} color={colors.purpleDark} />
      </Pressable>)}
    </View>
    <Text style={layout.section}>What should we call you?</Text>
    <TextInput accessibilityLabel="Explorer name" placeholder="First name or nickname" maxLength={20} value={name} onChangeText={setName} style={s.input} autoCapitalize="words" />
    <Action label={player ? "Save my character" : "Choose companion"} icon="arrow-forward" disabled={!avatar || !name.trim() || (!player && save.players.length >= 12)} onPress={() => {
      if (!avatar || !name.trim()) return;
      if (player) update((v) => ({ ...v, players: v.players.map((p) => p.id === player.id ? { ...p, name: name.trim(), avatar } : p) }));
      setStep("companion");
    }} />
  </Screen>;
}

const styles = StyleSheet.create({
  character: { flex: 1, minWidth: 128, minHeight: 238, borderRadius: 24, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: "center", padding: 12, gap: 8 },
  companions: { flexDirection: "row", gap: 8 },
  companion: { flex: 1, minWidth: 0, borderRadius: 20, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.white, alignItems: "center", paddingVertical: 10, paddingHorizontal: 4, gap: 4 },
  companionName: { color: colors.ink, fontSize: 15, fontWeight: "800", textAlign: "center" },
  selected: { backgroundColor: colors.lavender, borderColor: colors.purple },
});
