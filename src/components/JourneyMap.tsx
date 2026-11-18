import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { difficulties, type DifficultyId } from "../game/difficulties";
import { getMission, missions } from "../game/content";
import { runFor, unlocked, type Player } from "../game/model";
import { nextAdventure } from "../game/navigation";
import { artwork, characterArt, navigation, worldArt } from "../game/artwork";
import { Action, Body } from "./ui";
import { Progress } from "./Playful";
import { Sheet } from "./Sheet";
import { Artwork } from "./Artwork";
import { ChapterArtwork } from "./ChapterArtwork";
import { LearningProgress } from "./LearningProgress";
import { colors, layout } from "./theme";

export function JourneyMap({ player, onOpen, initialMission }: {
  player: Player; onOpen: (mission: string) => void; initialMission?: string;
}) {
  const initial = initialMission ? getMission(initialMission) : undefined;
  const [selected, setSelected] = useState<string | undefined>(initial?.id);
  const [goals, setGoals] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyId>(initial?.difficulty ?? nextAdventure(player)?.difficulty ?? player.unlockedDifficulties.at(-1) ?? "beginner");
  const trail = missions.filter((m) => m.difficulty === difficulty);
  const next = nextAdventure(player);
  const mission = selected ? getMission(selected) : undefined;
  const available = mission ? unlocked(player, mission.id) : false;
  const run = mission ? runFor(player, mission.id) : undefined;
  return <View style={layout.stack}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {difficulties.map((d) => <Pressable key={d.id} accessibilityRole="button" accessibilityState={{ selected: difficulty === d.id }} aria-pressed={difficulty === d.id}
        accessibilityLabel={`${d.label}${player.unlockedDifficulties.includes(d.id) ? "" : ", locked"}`}
        onPress={() => setDifficulty(d.id)} style={[styles.level, difficulty === d.id && styles.selected]}>
        {!player.unlockedDifficulties.includes(d.id) && <MaterialIcons name="lock-outline" size={14} color={colors.muted} />}
        <Text style={[styles.levelText, difficulty === d.id && { color: colors.purpleDark }]}>{d.label}</Text>
      </Pressable>)}
    </ScrollView>
    <Text style={layout.small}>Choose a chapter. Follow the trail at your own pace.</Text>
    <Action label="See the whole journey map" secondary icon="map" onPress={() => setMapOpen(true)} />
    {trail.map((m, index) => {
      const completed = runFor(player, m.id).completed;
      const open = unlocked(player, m.id);
      const current = m.id === next?.id;
      return <Pressable key={m.id} accessibilityRole="button"
        accessibilityLabel={`${m.place}, ${completed ? "rescued" : open ? "ready to explore" : "locked"}`}
        onPress={() => setSelected(m.id)} style={({ pressed }) => [styles.mission, current && styles.selected, !open && { backgroundColor: "#efefe8" }, pressed && { opacity: 0.75 }]}>
        <Artwork source={worldArt(m.id, "island") ?? characterArt(m.id, "happy") ?? navigation.explore} size={70} />
        <View style={[layout.grow, { gap: 4 }]}>
          <Text style={layout.eyebrow}>CHAPTER {index + 1}</Text><Text style={layout.section}>{m.place}</Text>
          <Text style={layout.small}>{m.title}</Text>
          <Text style={[styles.status, current && { color: colors.purpleDark }]}>{completed ? "Rescued ✓" : open ? "Ready to explore" : "Still to discover"}</Text>
        </View>
        <MaterialIcons name={completed ? "check-circle-outline" : open ? "arrow-forward" : "lock-outline"} size={21} color={open ? colors.purpleDark : colors.muted} />
      </Pressable>;
    })}
    <Action label="Learning goals & unlocked worlds" secondary icon="school" onPress={() => setGoals(true)} />
    <Sheet visible={!!mission} title={mission?.place ?? "Your adventure"} onClose={() => setSelected(undefined)}>
      {mission && <>
        <ChapterArtwork mission={mission.id} kind="background" label={`${mission.place} chapter setting`} />
        <Text style={layout.heading}>{mission.title}</Text><Body>{mission.story}</Body>
        <Progress value={run!.completed ? mission.challenges.length : run!.step + Number(run!.solved)} total={mission.challenges.length} label="Chapter progress" />
        {!available && <Body>{player.unlockedDifficulties.includes(mission.difficulty) ? "Finish the previous chapter to meet this friend." : "Complete the previous difficulty’s learning goals to unlock this world."}</Body>}
        <Action label={run!.completed ? "Play again" : run!.step ? "Continue adventure" : "Let’s explore!"} disabled={!available}
          onPress={() => { setSelected(undefined); onOpen(mission.id); }} />
      </>}
    </Sheet>
    <Sheet visible={goals} title="Your learning goals" onClose={() => setGoals(false)}><LearningProgress player={player} /></Sheet>
    <Sheet visible={mapOpen} title="Your whole learning journey" onClose={() => setMapOpen(false)}>
      <Body>Twenty destinations to discover. Choose a chapter in Explore to continue your adventure.</Body>
      <Image source={artwork.journeyMap} resizeMode="contain" accessible accessibilityLabel="Ocean journey map connecting the twenty chapter islands"
        style={{ width: "100%", aspectRatio: 0.5 }} />
    </Sheet>
  </View>;
}

const styles = StyleSheet.create({
  level: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 44, paddingHorizontal: 13, borderRadius: 14, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  levelText: { fontSize: 12, fontWeight: "800", color: colors.muted },
  selected: { backgroundColor: colors.lavender, borderColor: "#b8a3dc" },
  mission: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 23, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, padding: 13, minHeight: 115 },
  status: { fontSize: 12, fontWeight: "700", color: "#54744c" },
});
