import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { characterArt, companionIdentity, storyIcons } from "../game/artwork";
import { companions, type Player } from "../game/model";
import { useGame } from "../game/store";
import { Artwork } from "./Artwork";
import { Sheet } from "./Sheet";
import { Character } from "./Character";
import { useCompanion } from "./CompanionProvider";
import { ButtonRow, ToggleRow } from "./SettingsRow";
import { colors, layout } from "./theme";

/** Inline placement sits among a lesson's answer controls instead of floating over the page. */
export function FloatingCompanion({ player, inline = false }: { player: Player; inline?: boolean }) {
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const hint = useCompanion();
  const { update } = useGame();
  const updatePlayer = (change: Partial<Player>) => update((save) => ({ ...save, players: save.players.map((p) => p.id === player.id ? { ...p, ...change } : p) }));
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Talk to ${player.companion}. Adventure help and hints`}
      accessibilityHint="Opens your companion’s help panel" accessibilityState={{ expanded: open }} onPress={() => { setChoosing(false); setOpen(true); }}
      style={({ pressed }) => [styles.bubble, inline && styles.inline, pressed && { opacity: 0.8 }]}>
      <Artwork source={characterArt(companionIdentity(player.companion), hint?.event === "correct" ? "celebrate" : hint?.event === "retry" ? "encouraging" : "happy")!} size={inline ? 56 : 64} />
      <View style={styles.help}><MaterialIcons name="chat-bubble-outline" size={15} color={colors.purpleDark} /></View>
    </Pressable>
    <Sheet visible={open} title={choosing ? "Choose your companion" : `${player.companion.split(" ")[0]} is here to help`} onClose={() => setOpen(false)}>
      {open && (choosing ? companions.map((companion) => <View key={companion} style={layout.row}>
        <Artwork source={characterArt(companionIdentity(companion), "happy")!} size={56} />
        <View style={layout.grow}><ButtonRow label={companion} selected={player.companion === companion}
          onPress={() => { updatePlayer({ companion }); setChoosing(false); }} /></View>
      </View>) : <>
        <Character event={hint?.event ?? "welcome"} mission={hint?.mission} companion={player.companion} />
        {hint ? <>
          <ButtonRow label={hint.used ? "Hint shown" : "Give me a hint"} artwork={storyIcons.hintClue} disabled={hint.used || hint.disabled}
            description={hint.disabled ? "Clues are available while answering a question." : "A clue helps you learn; this answer will count as assisted."}
            onPress={() => hint.onHint()} />
          {hint.used && <Text accessibilityLiveRegion="polite" style={styles.hint}>{hint.text}</Text>}
        </> : <ButtonRow label="Find an adventure" description="Open a lesson or memory trail to ask me for a hint." icon="explore"
          onPress={() => { setOpen(false); router.push({ pathname: "/explore", params: { id: player.id } }); }} />}
        <ToggleRow label="English help" description="Show translations on discovery cards." value={player.guided} onValueChange={(guided) => updatePlayer({ guided })} />
        <ButtonRow label="Change companion" description={player.companion} onPress={() => setChoosing(true)} />
      </>)}
    </Sheet>
  </>;
}

const styles = StyleSheet.create({
  bubble: { width: 76, height: 76, alignItems: "center", justifyContent: "center", borderRadius: 38, backgroundColor: colors.lavender, borderWidth: 2, borderColor: colors.white, boxShadow: "0 3px 12px #243d3930" },
  inline: { width: 66, height: 66, borderRadius: 33, alignSelf: "center", boxShadow: "0 2px 8px #243d3926" },
  help: { position: "absolute", right: -1, bottom: -1, width: 25, height: 25, borderRadius: 14, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  hint: { fontSize: 17, lineHeight: 25, color: colors.purpleDark, backgroundColor: colors.lavender, borderRadius: 16, padding: 14 },
});
