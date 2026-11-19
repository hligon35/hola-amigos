import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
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
import { Glyph } from "./Glyph";

export function JourneyMap({ player, onOpen, initialMission }: {
  player: Player; onOpen: (mission: string) => void; initialMission?: string;
}) {
  const initial = initialMission ? getMission(initialMission) : undefined;
  const [selected, setSelected] = useState<string | undefined>(initial?.id);
  const [goals, setGoals] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyId>(initial?.difficulty ?? nextAdventure(player)?.difficulty ?? player.unlockedDifficulties.at(-1) ?? "beginner");
  const closePreview = () => { setSelected(undefined); setMapOpen(false); };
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
        {!player.unlockedDifficulties.includes(d.id) && <Glyph name="lock-outline" size={14} color={colors.muted} />}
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
        <Glyph name={completed ? "check-circle-outline" : open ? "lock-open" : "lock-outline"} size={21} color={open ? colors.purpleDark : colors.muted} />
      </Pressable>;
    })}
    <Action label="Learning goals & unlocked worlds" secondary icon="school" onPress={() => setGoals(true)} />
    <Sheet visible={!!mission || mapOpen} title={mission?.place ?? "Your whole learning journey"}
      headingArt={!mission && mapOpen ? navigation.explore : undefined} onClose={closePreview}>
      {mission ? <>
        {mapOpen && <Action label="Back to journey map" secondary onPress={() => setSelected(undefined)} />}
        <ChapterArtwork mission={mission.id} kind="background" label={`${mission.place} chapter setting`} />
        <Text style={layout.heading}>{mission.title}</Text><Body>{mission.story}</Body>
        <Progress value={run!.completed ? mission.challenges.length : run!.step + Number(run!.solved)} total={mission.challenges.length} label="Chapter progress" />
        {!available && <Body>{player.unlockedDifficulties.includes(mission.difficulty) ? "Finish the previous chapter to meet this friend." : "Complete the previous difficulty’s learning goals to unlock this world."}</Body>}
        <Action label={run!.completed ? "Play again" : run!.step ? "Continue adventure" : "Let’s explore!"} disabled={!available}
          onPress={() => { closePreview(); onOpen(mission.id); }} />
      </> : mapOpen && <JourneyPreview player={player} onSelect={setSelected} />}
    </Sheet>
    <Sheet visible={goals} title="Your learning goals" headingArt={navigation.explore} onClose={() => setGoals(false)}><LearningProgress player={player} /></Sheet>
  </View>;
}

function JourneyPreview({ player, onSelect }: { player: Player; onSelect: (id: string) => void }) {
  const { fontScale } = useWindowDimensions();
  const columns = fontScale >= 1.75 ? 2 : fontScale >= 1.35 ? 3 : 4;
  const tileWidth = `${100 / columns}%` as const;
  return <>
    <Body>Choose a destination to preview its chapter.</Body>
    <View style={styles.preview}>
      <Image source={artwork.journeyMap} resizeMode="stretch" accessible={false} style={styles.previewBackdrop} />
      {difficulties.map((level) => <View key={level.id} style={styles.previewGroup}>
        <Text accessibilityRole="header" style={styles.previewHeading}>{level.label}</Text>
        <View style={styles.previewRow}>
          {missions.filter((chapter) => chapter.difficulty === level.id).map((chapter) => {
            const completed = runFor(player, chapter.id).completed;
            const available = unlocked(player, chapter.id);
            const status = completed ? "rescued" : available ? "ready to explore" : "locked";
            return <View key={chapter.id} style={{ width: tileWidth, padding: 2 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Map stop: ${chapter.place}, ${status}`}
                onPress={() => onSelect(chapter.id)}
                style={({ pressed }) => [styles.mapStop, available && styles.availableStop, pressed && { opacity: 0.7 }]}>
                <View style={styles.mapArtwork}>
                  <Artwork source={worldArt(chapter.id, "island") ?? navigation.explore} size={40} />
                  <View style={styles.mapStatus}>
                    <Glyph name={completed ? "check-circle" : available ? "arrow-forward" : "lock-outline"} size={12} color={colors.purpleDark} />
                  </View>
                </View>
                <Text style={styles.mapLabel}>{chapter.place}</Text>
              </Pressable>
            </View>;
          })}
        </View>
      </View>)}
    </View>
  </>;
}

const styles = StyleSheet.create({
  preview: { alignSelf: "center", width: "100%", maxWidth: 420, backgroundColor: "#73d0d8", borderRadius: 18, overflow: "hidden", padding: 8, gap: 8 },
  previewBackdrop: { position: "absolute", width: "100%", height: "100%", top: 0, left: 0 },
  previewGroup: { gap: 4 },
  previewHeading: { alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#fff3cb",
    color: colors.ink, fontWeight: "800", fontSize: 13 },
  previewRow: { flexDirection: "row", flexWrap: "wrap" },
  mapStop: { flex: 1, minHeight: 67, padding: 4, alignItems: "center", justifyContent: "flex-start", borderWidth: 1, borderColor: "transparent",
    borderRadius: 12, backgroundColor: "#ffffffe0" },
  availableStop: { backgroundColor: "#fff7d9", borderColor: "#c79536" },
  mapArtwork: { position: "relative" },
  mapStatus: { position: "absolute", right: -5, bottom: 0, borderRadius: 8, backgroundColor: colors.white },
  mapLabel: { fontSize: 11, lineHeight: 14, fontWeight: "800", color: colors.ink, textAlign: "center" },
  level: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 44, paddingHorizontal: 13, borderRadius: 14, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  levelText: { fontSize: 12, fontWeight: "800", color: colors.muted },
  selected: { backgroundColor: colors.lavender, borderColor: "#b8a3dc" },
  mission: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 23, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, padding: 13, minHeight: 115 },
  status: { fontSize: 12, fontWeight: "700", color: "#54744c" },
});
