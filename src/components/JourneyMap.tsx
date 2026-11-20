import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { difficulties, type DifficultyId } from "../game/difficulties";
import { getMission, missions, type Mission } from "../game/content";
import { runFor, unlocked, type Player } from "../game/model";
import { nextAdventure } from "../game/navigation";
import { artwork, navigation, worldArt } from "../game/artwork";
import { Action, Body } from "./ui";
import { Progress } from "./Playful";
import { Sheet } from "./Sheet";
import { Artwork } from "./Artwork";
import { ChapterArtwork } from "./ChapterArtwork";
import { LearningProgress } from "./LearningProgress";
import { InfoNote } from "./InfoPanels";
import { colors, layout } from "./theme";
import { Glyph } from "./Glyph";

export function JourneyMap({ player, onOpen, initialMission }: {
  player: Player; onOpen: (mission: string) => void; initialMission?: string;
}) {
  const initial = initialMission ? getMission(initialMission) : undefined;
  const [selected, setSelected] = useState<string | undefined>(initial?.id);
  const [goals, setGoals] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyId>(initial?.difficulty ?? nextAdventure(player)?.difficulty ?? player.unlockedDifficulties.at(-1) ?? "beginner");
  const closePreview = () => setSelected(undefined);
  const trail = missions.filter((m) => m.difficulty === difficulty);
  const mission = selected ? getMission(selected) : undefined;
  const available = mission ? unlocked(player, mission.id) : false;
  const run = mission ? runFor(player, mission.id) : undefined;
  return <View style={layout.stack}>
    <View accessibilityRole="tablist" accessibilityLabel="Learning tiers" style={styles.tiers}>
      {difficulties.map((d) => <Pressable key={d.id} accessibilityRole="tab" accessibilityState={{ selected: difficulty === d.id }}
        aria-selected={difficulty === d.id}
        accessibilityLabel={`${d.label}${player.unlockedDifficulties.includes(d.id) ? "" : ", locked"}`}
        aria-controls={`journey-${d.id}`} nativeID={`tier-${d.id}`}
        onPress={() => setDifficulty(d.id)} style={[styles.level, difficulty === d.id && styles.selected]}>
        <Text style={[styles.levelText, difficulty === d.id && { color: colors.purpleDark }]}>{d.label.replace(" ", "\n")}</Text>
      </Pressable>)}
    </View>
    <IslandTrail difficulty={difficulty} chapters={trail} player={player} onSelect={setSelected} />
    <Action label="Learning goals & unlocked worlds" secondary icon="school" onPress={() => setGoals(true)} />
    <Sheet visible={!!mission} title={mission?.place ?? "Chapter preview"} onClose={closePreview}>
      {mission && run && <>
        <ChapterArtwork mission={mission.id} kind="background" label={`${mission.place} chapter setting`} />
        <Text style={layout.heading}>{mission.title}</Text><Body>{mission.story}</Body>
        <Progress value={run.completed ? mission.challenges.length : run.step + Number(run.solved)} total={mission.challenges.length} label="Chapter progress" />
        {!available && <InfoNote title="Chapter locked" icon="lock-outline" tone="cream">
          {player.unlockedDifficulties.includes(mission.difficulty) ? "Finish the previous chapter to meet this friend." : "Complete the previous difficulty’s learning goals to unlock this world."}
        </InfoNote>}
        <Action label={run.completed ? "Play again" : run.step ? "Continue adventure" : "Let’s explore!"} disabled={!available}
          onPress={() => { closePreview(); onOpen(mission.id); }} />
      </>}
    </Sheet>
    <Sheet visible={goals} title="Your learning goals" headingArt={navigation.explore} onClose={() => setGoals(false)}><LearningProgress player={player} /></Sheet>
  </View>;
}

const mapWidthLimit = 520;

function IslandTrail({ difficulty, chapters, player, onSelect }: {
  difficulty: DifficultyId; chapters: Mission[]; player: Player; onSelect: (id: string) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const mapWidth = measuredWidth || Math.min(Math.max(width - 36, 1), mapWidthLimit);
  const islandSize = Math.min(164, Math.floor(mapWidth * 0.46));
  const wordCount = Math.max(...chapters.map(({ place }) => place.split(/\s+/).length));
  const rowHeight = islandSize + 12 + wordCount * Math.ceil(18 * Math.max(1, fontScale));
  const horizontalDistance = mapWidth / 2;
  const distance = Math.hypot(horizontalDistance, rowHeight);
  const angle = Math.atan2(rowHeight, horizontalDistance);
  const dotCount = Math.ceil(distance / 14);

  return <View role="tabpanel" aria-labelledby={`tier-${difficulty}`} nativeID={`journey-${difficulty}`}
    style={styles.map} onLayout={({ nativeEvent }) => setMeasuredWidth(nativeEvent.layout.width)}>
    <Image source={artwork.journeyMap} resizeMode="cover" accessible={false} style={[StyleSheet.absoluteFill, styles.backdrop]} />
    {chapters.slice(1).map(({ id }, index) => (
      <View key={id} pointerEvents="none" aria-hidden style={[styles.path, {
        width: distance, left: (mapWidth - distance) / 2,
        top: 12 + (index + 0.5) * rowHeight + islandSize / 2 - 4,
        transform: [{ rotate: `${index % 2 ? -angle : angle}rad` }],
      }]}>
        {Array.from({ length: dotCount }, (_, dot) => <View key={dot} style={styles.dot} />)}
      </View>
    ))}
    {chapters.map((chapter, index) => {
      const completed = runFor(player, chapter.id).completed;
      const available = unlocked(player, chapter.id);
      return <Pressable key={chapter.id} accessibilityRole="button"
        accessibilityLabel={`Map stop: ${chapter.place}, ${completed ? "rescued" : available ? "ready to explore" : "locked"}`}
        onPress={() => onSelect(chapter.id)}
        style={({ pressed }) => [styles.stop, { minHeight: rowHeight }, index % 2 === 1 && styles.rightStop, pressed && { opacity: 0.7 }]}>
        <View style={styles.island}>
          <Artwork source={worldArt(chapter.id, "island") ?? navigation.explore} size={islandSize} />
          {!available && <View pointerEvents="none" style={styles.lock}>
            <Glyph name="lock-outline" size={28} color={colors.ink} />
          </View>}
          {completed && <View pointerEvents="none" style={styles.rescued}>
            <Glyph name="check-circle" size={22} color={colors.purpleDark} />
          </View>}
        </View>
        <Text textBreakStrategy="simple" style={styles.mapLabel}>{chapter.place.replace(/\s+/g, "\n")}</Text>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  tiers: { flexDirection: "row", gap: 6, alignSelf: "center", width: "100%", maxWidth: mapWidthLimit },
  level: { flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center", minHeight: 48, padding: 5,
    borderRadius: 14, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  levelText: { fontSize: 12, fontWeight: "800", color: colors.muted, textAlign: "center" },
  selected: { backgroundColor: colors.lavender, borderColor: "#b8a3dc" },
  map: { alignSelf: "center", width: "100%", maxWidth: mapWidthLimit, borderRadius: 22, overflow: "hidden",
    backgroundColor: "#73d0d8", paddingVertical: 12 },
  backdrop: { width: "100%", height: "100%" },
  path: { position: "absolute", height: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff4cf", borderColor: "#597a76", borderWidth: 1 },
  stop: { width: "50%", alignItems: "center", justifyContent: "flex-start", gap: 1, zIndex: 1 },
  rightStop: { alignSelf: "flex-end" },
  island: { position: "relative" },
  lock: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  rescued: { position: "absolute", bottom: 8, right: 10 },
  mapLabel: { paddingHorizontal: 4, color: "#153b3e", fontSize: 15, lineHeight: 18, fontWeight: "900", textAlign: "center",
    textShadowColor: "#f7ffff", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
