import { useState } from "react";
import { InfoNote } from "./InfoPanels";
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { characterArt, petIdentity, storyIcons } from "../game/artwork";
import { bond, commands, trainPet } from "../game/adventure";
import { normalize } from "../game/content";
import type { Player } from "../game/model";
import { useGame } from "../game/store";
import { Artwork } from "./Artwork";
import { Glyph } from "./Glyph";
import { Reaction } from "./Playful";
import { colors, layout } from "./theme";
import { Action, s } from "./ui";
import { useGameSpeech } from "./useGameSpeech";

type Command = (typeof commands)[number];
type Stage = "teach" | "practice" | "hint" | "success";

export function PetTraining({ player, mission, name, change }: {
  player: Player; mission: string; name: string; change: (fn: (p: Player) => Player) => void;
}) {
  const { save } = useGame();
  const audio = save.settings.audio;
  const { width, fontScale } = useWindowDimensions();
  const { play, stop } = useGameSpeech(audio);
  const [command, setCommand] = useState<Command>(commands[0]);
  const [stage, setStage] = useState<Stage>("teach");
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");
  const [audioError, setAudioError] = useState(false);
  const [successes, setSuccesses] = useState(0);
  const friendship = bond(player, mission);
  const learned = player.training?.[mission] ?? [];
  const identity = petIdentity(mission);
  const petArt = identity && characterArt(identity, command.id === "rest" ? "resting" : "celebrate");

  const moveTo = (next: Stage) => {
    stop();
    setStage(next);
    setInput("");
    setNotice("");
    setAudioError(false);
  };
  const hear = () => {
    setAudioError(false);
    void play({ id: `pet-training/${command.id}`, text: command.spanish, language: "es-MX",
      onError: () => setAudioError(true) });
  };
  const submit = () => {
    if (stage !== "practice" || !input.trim()) return;
    if (normalize(input) !== normalize(command.spanish)) {
      setNotice("Try again. You can ask for a hint if you need one.");
      return;
    }
    change((p) => trainPet(p, mission, command.id, input));
    setSuccesses((count) => count + 1);
    moveTo("success");
  };

  return <View style={styles.stack}>
    <View style={styles.bond}>
      <Artwork source={storyIcons.companionFriendship} size={37} />
      <View style={layout.grow}>
        <Text style={styles.bold}>{friendship.label}</Text>
        <Text style={layout.small}>Friendship bond</Text>
      </View>
      <View accessible accessibilityLabel={`${friendship.points} of 4 discoveries`} style={styles.bondScore}>
        <Text style={styles.bold}>{friendship.points} / 4</Text>
        <View style={styles.pips}>
          {Array.from({ length: 4 }, (_, i) => <View key={i} style={[styles.pip, i < friendship.points && styles.pipFilled]} />)}
        </View>
      </View>
    </View>
    <View accessibilityLabel="Choose a command" style={styles.commands}>
      {commands.map((item) => <Pressable key={item.id} accessibilityRole="button"
        accessibilityLabel={`${item.meaning}${learned.includes(item.id) ? ", learned" : ""}`}
        accessibilityState={{ selected: command.id === item.id }}
        onPress={() => { setCommand(item); moveTo("teach"); }}
        style={[styles.command, command.id === item.id && styles.commandSelected]}>
        <Text style={styles.commandText}>{item.meaning}{learned.includes(item.id) ? " ✓" : ""}</Text>
      </Pressable>)}
    </View>
    {(stage === "teach" || stage === "hint") && <>
      <View style={styles.lesson}>
        <View style={layout.grow}>
          <Text style={styles.spanish} accessibilityLanguage="es-MX">{command.spanish}</Text>
          <Text style={layout.small}>{command.meaning}</Text>
        </View>
        {audio && <Pressable accessibilityRole="button" accessibilityLabel="Hear the command" style={styles.listen} onPress={hear}>
          <Glyph name="volume-up" size={22} color={colors.purpleDark} />
        </Pressable>}
      </View>
      <Action label={stage === "teach" ? "Ready to try" : "Try again"} onPress={() => moveTo("practice")} />
    </>}
    {stage === "practice" && <>
      <View style={styles.lesson}><Text accessibilityRole="header" style={styles.prompt}>Ask {name} to {command.meaning.toLowerCase()}.</Text></View>
      <View style={width >= 375 && fontScale <= 1.2 ? layout.row : styles.stack}>
        <TextInput accessibilityLabel="Spanish pet command" placeholder="Type it in Spanish" value={input}
          onChangeText={(value) => { setInput(value); setNotice(""); }} onSubmitEditing={submit} returnKeyType="go"
          style={[styles.input, width >= 375 && fontScale <= 1.2 && layout.grow]} autoCapitalize="none" autoCorrect={false} />
        <Action label="Give command" disabled={!input.trim()} onPress={submit} />
      </View>
      <View style={styles.help}>
        {audio && <Pressable accessibilityRole="button" accessibilityLabel="Hear a hint" onPress={hear} style={styles.helpButton}>
          <Glyph name="volume-up" size={18} color={colors.purpleDark} /><Text style={styles.helpText}>Hear a hint</Text>
        </Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel="Show me" onPress={() => moveTo("hint")} style={styles.helpButton}>
          <Text style={styles.helpText}>Show me</Text>
        </Pressable>
      </View>
    </>}
    {stage === "success" && <>
      <Reaction result="success" attempt={successes}>
        <View style={[styles.bond, styles.result]}>
          {petArt && <Artwork source={petArt} size={76} />}
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.bold, layout.grow]}>{command.reaction}</Text>
        </View>
      </Reaction>
      <Action label="Practice again" secondary onPress={() => moveTo("practice")} />
    </>}
    {!!notice && <Text accessibilityRole="alert" style={layout.small}>{notice}</Text>}
    {audioError && <Text accessibilityRole="alert" style={layout.small}>Audio is unavailable. You can still read the command.</Text>}
    <InfoNote icon="favorite" title="Build your friendship bond">
      Commands build your bond without earning learning shells. Your bond stays safe while you’re away.
    </InfoNote>
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  bond: { ...layout.row, padding: 10, borderRadius: 15, backgroundColor: colors.mint },
  bold: { fontSize: 14, fontWeight: "800", color: colors.ink },
  bondScore: { alignItems: "flex-end", gap: 5 },
  pips: { flexDirection: "row", gap: 3 },
  pip: { width: 12, height: 5, borderRadius: 3, backgroundColor: "#b8d2c4" },
  pipFilled: { backgroundColor: "#177b70" },
  commands: { flexDirection: "row", gap: 5 },
  command: { flex: 1, minWidth: 0, minHeight: 46, alignItems: "center", justifyContent: "center", padding: 5,
    borderWidth: 1, borderColor: "#ded2ea", borderRadius: 12, backgroundColor: colors.white },
  commandSelected: { backgroundColor: colors.lavender, borderColor: colors.purple },
  commandText: { fontSize: 13, fontWeight: "800", color: colors.purpleDark, textAlign: "center" },
  lesson: { ...layout.row, minHeight: 58, borderWidth: 1.5, borderColor: "#5b9b8d", borderRadius: 14,
    backgroundColor: colors.white, paddingVertical: 7, paddingHorizontal: 10 },
  spanish: { fontSize: 22, fontWeight: "800", color: colors.purpleDark },
  prompt: { flexShrink: 1, fontSize: 17, fontWeight: "800", color: colors.purpleDark },
  listen: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.lavender },
  input: { ...s.input, fontSize: 16, minHeight: 46, paddingVertical: 8 },
  help: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  helpButton: { ...layout.row, minHeight: 44, borderRadius: 12, paddingHorizontal: 10, backgroundColor: colors.lavender },
  helpText: { fontSize: 13, fontWeight: "800", color: colors.purpleDark },
  result: { minHeight: 84 },
});
