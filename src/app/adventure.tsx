import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { PageHeading } from "../components/CompactCards";
import { Glyph } from "../components/Glyph";
import { FloatingCompanion } from "../components/FloatingCompanion";
import { InfoNote } from "../components/InfoPanels";
import { Progress } from "../components/Playful";
import { colors, layout } from "../components/theme";
import { useGame } from "../game/store";
import { chooseStory, storyChapters, storyReady } from "../game/adventure";
import { artwork, navigation, worldArt } from "../game/artwork";
import type { Player } from "../game/model";

type Chapter = (typeof storyChapters)[number];
const pageSize = 6;

function chapterStatus(player: Player, chapter: Chapter) {
  const step = player.story?.[chapter.id] ?? 0;
  if (step >= chapter.steps.length) return "Recovered";
  if (!storyReady(player, chapter.id)) return "Locked";
  return step ? "In progress" : "Ready";
}

export default function Adventure() {
  const { id, mission } = useLocalSearchParams<{ id: string; mission?: string }>();
  const { player, update, ready } = useGame();
  const explorer = player(id);
  if (!ready || !explorer) return <Screen>
    <Body>{ready ? "Choose an explorer first." : "Loading your story…"}</Body>
    {ready && <Action label="Return to HolaVerse" onPress={() => router.replace("/")} />}
  </Screen>;

  return <FriendshipMap key={`${id}/${mission ?? ""}`} explorer={explorer} mission={mission}
    onAnswer={(chapter, step, choice) => update((save) => ({
      ...save, players: save.players.map((item) => item.id === id ? chooseStory(item, chapter, step, choice) : item),
    }))} />;
}

function FriendshipMap({ explorer, mission, onAnswer }: {
  explorer: Player; mission?: string; onAnswer: (chapter: string, step: number, choice: string) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 760 && fontScale < 1.45;
  const columns = wide ? 6 : fontScale >= 1.55 ? 2 : 3;
  const [selected, setSelected] = useState(() => {
    const requested = storyChapters.findIndex((chapter) => chapter.id === mission);
    if (requested >= 0) return requested;
    const next = storyChapters.findIndex((chapter) => ["Ready", "In progress"].includes(chapterStatus(explorer, chapter)));
    return Math.max(next, 0);
  });
  const [page, setPage] = useState(() => Math.floor(selected / pageSize));
  const chapter = storyChapters[selected];
  const recovered = storyChapters.filter((item) => chapterStatus(explorer, item) === "Recovered").length;
  const start = page * pageSize;
  const destinations = storyChapters.slice(start, start + pageSize);
  const rows = Array.from({ length: Math.ceil(destinations.length / columns) }, (_, index) =>
    destinations.slice(index * columns, (index + 1) * columns));
  const setDestinationPage = (nextPage: number) => {
    setPage(nextPage);
    setSelected(nextPage * pageSize);
  };

  return <Screen>
    <View style={wide ? layout.spread : styles.heading}>
      <PageHeading title="The friendship map" subtitle="Recover the map with the sanctuary keeper." />
      <View style={styles.pageProgress}>
        <Progress value={recovered} total={storyChapters.length} label="Pages recovered" compact color="#398878" />
      </View>
    </View>
    <View style={styles.map}>
      <Image source={artwork.journeyMap} resizeMode="cover" accessible={false}
        style={[StyleSheet.absoluteFill, styles.fill]} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.mapTint]} />
      {rows.map((row, rowIndex) => <View key={row[0].id} style={styles.destinationRow}>
        <View pointerEvents="none" aria-hidden style={[styles.path, wide && styles.widePath]}>
          {Array.from({ length: wide ? 34 : 16 }, (_, dot) => <View key={dot} style={styles.pathDot} />)}
        </View>
        {row.map((item, index) => {
          const status = chapterStatus(explorer, item);
          const position = start + rowIndex * columns + index;
          const active = position === selected;
          return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`${item.place}, ${status.toLowerCase()}`}
            accessibilityState={{ selected: active }} aria-pressed={active} onPress={() => setSelected(position)}
            style={({ pressed }) => [styles.destination, active && styles.selected, pressed && { opacity: 0.75 }]}>
            <View style={styles.island}>
              <Artwork source={worldArt(item.id, "island") ?? navigation.explore} size={wide ? 80 : 58} />
              {status === "Locked" && <View pointerEvents="none" style={styles.islandLock}>
                <Glyph name="lock-outline" size={18} color={colors.ink} />
              </View>}
            </View>
            <Text style={styles.place}>{item.place}</Text>
            <Text style={styles.destinationStatus}>{status}</Text>
          </Pressable>;
        })}
      </View>)}
      <View style={styles.mapNavigation}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous destinations" accessibilityState={{ disabled: page === 0 }}
          disabled={page === 0} onPress={() => setDestinationPage(page - 1)} style={[styles.mapArrow, page === 0 && styles.disabled]}>
          <Glyph name="arrow-back" size={19} color={colors.purpleDark} />
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.destinationRange}>{start + 1}–{start + destinations.length} of {storyChapters.length} destinations</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next destinations" accessibilityState={{ disabled: start + destinations.length >= storyChapters.length }}
          disabled={start + destinations.length >= storyChapters.length} onPress={() => setDestinationPage(page + 1)}
          style={[styles.mapArrow, start + destinations.length >= storyChapters.length && styles.disabled]}>
          <Glyph name="arrow-forward" size={19} color={colors.purpleDark} />
        </Pressable>
      </View>
    </View>
    <DiscoveryCard key={chapter.id} chapter={chapter} explorer={explorer} wide={wide}
      onAnswer={(step, choice) => onAnswer(chapter.id, step, choice)} />
    <FloatingCompanion player={explorer} inline />
    <Action label="Return to journey" secondary icon="explore" onPress={() => router.replace({ pathname: "/journey", params: { id: explorer.id } })} />
  </Screen>;
}

function DiscoveryCard({ chapter, explorer, wide, onAnswer }: {
  chapter: Chapter; explorer: Player; wide: boolean; onAnswer: (step: number, choice: string) => void;
}) {
  const step = explorer.story?.[chapter.id] ?? 0;
  const status = chapterStatus(explorer, chapter);
  const recovered = status === "Recovered";
  const [playing, setPlaying] = useState(step > 0);
  const [feedback, setFeedback] = useState("");
  const [scouted, setScouted] = useState(false);
  const scene = chapter.steps[step];
  const illustration = worldArt(chapter.id, recovered ? "rescue" : "background") ?? artwork.journeyMap;

  return <View style={[styles.card, wide && styles.wideCard]}>
    <View style={[styles.scene, wide && styles.wideScene]}>
      <Image source={illustration} resizeMode={recovered ? "contain" : "cover"} style={[StyleSheet.absoluteFill, styles.fill]}
        accessible accessibilityLabel={`${chapter.place}: ${recovered ? "discovery complete" : "chapter setting"}`} />
    </View>
    <View style={[styles.cardContent, wide && layout.grow]}>
      <Text style={styles.location}>{chapter.place}</Text>
      <Text accessibilityRole="header" style={styles.chapterTitle}>{chapter.title}</Text>
      {(status === "Locked" || !playing) && <Body>{chapter.opening}</Body>}
      <View style={styles.steps} accessibilityLabel="Discovery scenes">
        {chapter.steps.map((_, index) => {
          const current = playing && status !== "Locked" && index === step;
          return <View key={index} style={[styles.step, current && styles.currentStep]}>
            <Text style={[styles.stepText, current && styles.currentStepText]}
              accessibilityLabel={`Scene ${index + 1}${index < step ? " complete" : current ? " current" : ""}`}>
              {index < step ? "✓ Done" : `Scene ${index + 1}`}
            </Text>
          </View>;
        })}
      </View>
      {status === "Locked" ? <>
        <InfoNote icon="lock-outline" tone="cream" title="To unlock this discovery">
          Complete this chapter’s lessons and recover the previous map page.
        </InfoNote>
        <Action label="Discovery locked" secondary disabled onPress={() => {}} />
      </> : recovered ? <View style={styles.reward} accessibilityLiveRegion="polite">
        <Text accessibilityRole="header" style={layout.section}>Page recovered!</Text>
        <Body>{chapter.discovery} · 15 shop shells earned. Your pet’s bond has grown.</Body>
      </View> : !playing ? (
        <Action label="Start discovery" onPress={() => setPlaying(true)} />
      ) : (
        <>
          <View style={styles.prompt}>
            <Text style={styles.promptText}>{scene.task}</Text>
            <Text style={styles.promptText}>How do you say “{scene.meaning.replaceAll("{name}", explorer.name)}” in Spanish?</Text>
          </View>
          {explorer.training?.[chapter.id]?.includes("search") && <Action
            secondary label="Ask your pet to scout · Busca la pelota" onPress={() => setScouted(true)} />}
          {scouted && <InfoNote icon="lightbulb-outline" tone="cream" title="Your pet found a clue">
            <Text accessibilityLanguage="es-MX" style={layout.section}>{scene.answer.replaceAll("{name}", explorer.name)}</Text>
          </InfoNote>}
          <View style={styles.answers}>
            {scene.choices.map((choice) => <Action key={choice} secondary label={choice.replaceAll("{name}", explorer.name)}
              onPress={() => {
                const correct = chooseStory(explorer, chapter.id, step, choice) !== explorer;
                setFeedback(correct ? "¡Muy bien! Your choice moves the story forward." : "Try another phrase.");
                setScouted(false);
                if (correct) onAnswer(step, choice);
              }} />)}
          </View>
          {!!feedback && <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>}
        </>
      )}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  heading: { gap: 9 },
  pageProgress: { width: 166, maxWidth: "100%" },
  map: { overflow: "hidden", backgroundColor: "#83dae1", borderRadius: 23, padding: 8, gap: 4 },
  fill: { width: "100%", height: "100%" },
  mapTint: { backgroundColor: "#c9f5ed46" },
  destinationRow: { flexDirection: "row", gap: 3 },
  path: { position: "absolute", left: "8%", right: "8%", top: 35, flexDirection: "row", justifyContent: "space-between" },
  widePath: { top: 47 },
  pathDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff7d1", borderWidth: 1, borderColor: "#597a76" },
  destination: { flex: 1, minWidth: 0, alignItems: "center", gap: 2, paddingHorizontal: 3, paddingVertical: 5,
    borderRadius: 16, borderWidth: 1, borderColor: "transparent" },
  selected: { backgroundColor: "#fff8e9f2", borderColor: "#fffdf5" },
  island: { position: "relative" },
  islandLock: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  place: { color: "#183d37", fontWeight: "800", fontSize: 13, textAlign: "center", textShadowColor: "#eafff7",
    textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  destinationStatus: { color: "#234b43", fontSize: 11, fontWeight: "800", textAlign: "center",
    textShadowColor: "#eafff7", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  mapNavigation: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 4 },
  destinationRange: { color: "#234b43", fontSize: 12, fontWeight: "800", textAlign: "center", flexShrink: 1,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: "#fff8e9ef" },
  mapArrow: { width: 44, minHeight: 44, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#fff8e9ef" },
  disabled: { opacity: 0.45 },
  card: { overflow: "hidden", backgroundColor: "#fffcf5", borderRadius: 23, borderWidth: 1, borderColor: "#e7dfca" },
  wideCard: { flexDirection: "row", alignItems: "flex-start" },
  scene: { width: "100%", aspectRatio: 2.65, backgroundColor: "#c6e9ea" },
  wideScene: { width: "47%", aspectRatio: 1.2 },
  cardContent: { padding: 15, gap: 9 },
  location: { color: "#236357", fontSize: 13, fontWeight: "800" },
  chapterTitle: { ...layout.section, fontSize: 23, lineHeight: 28 },
  steps: { flexDirection: "row", gap: 5 },
  step: { flex: 1, minWidth: 0, minHeight: 29, justifyContent: "center", padding: 4, borderRadius: 8, backgroundColor: "#eaf0e6" },
  currentStep: { backgroundColor: "#ede3fd" },
  stepText: { color: "#436057", fontSize: 12, fontWeight: "800", textAlign: "center" },
  currentStepText: { color: colors.purpleDark },
  prompt: { gap: 4, padding: 11, backgroundColor: colors.white, borderWidth: 1, borderRadius: 12, borderColor: "#5fa99d" },
  promptText: { color: colors.purpleDark, fontSize: 15, lineHeight: 21, fontWeight: "700" },
  answers: { gap: 6 },
  feedback: { color: colors.purpleDark, fontWeight: "800" },
  reward: { backgroundColor: colors.mint, borderRadius: 13, padding: 12, gap: 4 },
});
