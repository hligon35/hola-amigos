import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { Sheet } from "../components/Sheet";
import { FeatureCard, PageHeading, SectionHeading, ActivityCard } from "../components/CompactCards";
import { colors, layout } from "../components/theme";
import { LearningProgress } from "../components/LearningProgress";
import { Wallet, Progress } from "../components/Playful";
import { artwork, badgeArtwork, characterArt, companionIdentity, navigation } from "../game/artwork";
import { badges, claimDaily, companions, dayKey, dueQuestions, runFor, unlocked } from "../game/model";
import { missions } from "../game/content";
import { nextAdventure } from "../game/navigation";
import { useGame } from "../game/store";

export default function Journey() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const [panel, setPanel] = useState<"companions" | "badges" | "progress" | null>(null);
  const p = player(id);
  if (!ready || !p) return <Screen><Body>{ready ? "Choose an explorer to begin." : "Loading your adventure…"}</Body>
    {ready && <Action label="Choose explorer" onPress={() => router.replace("/")} />}</Screen>;
  const next = nextAdventure(p);
  const run = next ? runFor(p, next.id) : undefined;
  const today = p.activity[dayKey()]?.length ?? 0;
  const claimed = p.dailyClaims.includes(dayKey());
  const due = dueQuestions(p).length;
  const buddy = characterArt(companionIdentity(p.companion), "happy")!;
  const trail = missions.filter((m) => m.difficulty === (next?.difficulty ?? p.unlockedDifficulties.at(-1)));
  const nearby = next ? trail.slice(Math.max(0, trail.indexOf(next) - 1), Math.max(0, trail.indexOf(next) - 1) + 3) : trail.slice(-3);
  return (
    <Screen>
      <View style={[layout.spread, { flexWrap: "wrap" }]}>
        <PageHeading title={`¡Hola, ${p.name}!`} subtitle="Ready for a little adventure?" />
        <Wallet coins={p.coins} />
      </View>
      <Card color={colors.cream}>
        <Text style={layout.eyebrow}>{next ? "YOUR NEXT ADVENTURE" : "YOUR LEARNING VOYAGE"}</Text>
        <View style={layout.row}>
          <View style={[layout.grow, { gap: 8 }]}>
            <Text accessibilityRole="header" style={styles.heroTitle}>{next?.title ?? "Keep your words growing."}</Text>
            <Text style={layout.small}>{next ? `${next.place} · one little step at a time` : "Review familiar phrases to grow your mastery."}</Text>
          </View>
          <Artwork source={buddy} size={118} />
        </View>
        {next && <Progress value={run!.step + Number(run!.solved)} total={next.challenges.length} label="Chapter progress" />}
        <Action label={next ? run!.step ? "Continue adventure" : "Let’s explore!" : "Follow the memory trail"} icon="arrow-forward"
          onPress={() => router.push(next ? { pathname: "/mission", params: { id, mission: next.id } } : { pathname: "/practice", params: { id } })} />
      </Card>
      <Card>
        <Progress value={Math.min(today, save.settings.dailyGoal)} total={save.settings.dailyGoal} label="Today’s little quest" color="#84af80" />
        {claimed ? <Text style={layout.small}>✓ Daily reward collected. Every little step counts.</Text>
          : today >= save.settings.dailyGoal && <Action label="Collect 10 shells" artwork={artwork.reward}
            onPress={() => update((v) => ({ ...v, players: v.players.map((x) => x.id === id ? claimDaily(x, v.settings.dailyGoal) : x) }))} />}
      </Card>
      <SectionHeading title="A little more fun" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <FeatureCard title="Practice" subtitle={due ? `${due} phrases ready to revisit` : "Little games. Big discoveries."} source={navigation.school}
          onPress={() => router.push({ pathname: "/play", params: { id } })} />
        <FeatureCard title="My pets" subtitle={p.pets.length ? `${p.pets.length} happy friends` : "Your first friend is waiting"} source={characterArt(p.pets[0]?.mission ?? "dock", "happy") ?? navigation.pets}
          color={colors.mint} onPress={() => router.push({ pathname: "/sanctuary", params: { id } })} />
      </View>
      <SectionHeading title="Your world" action="See all" onPress={() => router.push({ pathname: "/explore", params: { id } })} />
      <View style={styles.worlds}>
        {nearby.map((mission) => {
          const complete = runFor(p, mission.id).completed;
          return <Pressable key={mission.id} accessibilityRole="button" accessibilityLabel={`Explore ${mission.place}`}
            style={[styles.world, mission.id === next?.id && { backgroundColor: colors.lavender, borderColor: "#b8a3dc" }]}
            onPress={() => router.push({ pathname: "/explore", params: { id, mission: mission.id } })}>
            <Artwork source={characterArt(mission.id, "happy") ?? navigation.explore} size={55} />
            <Text style={styles.worldName}>{mission.place}</Text><Text style={layout.small}>{complete ? "Rescued ✓" : mission.id === next?.id ? "Up next" : unlocked(p, mission.id) ? "Ready" : "Locked"}</Text>
          </Pressable>;
        })}
      </View>
      <Pressable accessibilityRole="button" style={styles.companion} onPress={() => setPanel("companions")}>
        <Text style={styles.companionText}>Exploring with {p.companion.split(" ")[0]} · change buddy</Text>
      </Pressable>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Pressable accessibilityRole="button" style={styles.detailLink} onPress={() => setPanel("badges")}><Text style={styles.companionText}>Your badges · {badges(p).length}</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.detailLink} onPress={() => setPanel("progress")}><Text style={styles.companionText}>Learning progress →</Text></Pressable>
      </View>
      <Sheet visible={panel !== null} title={panel === "companions" ? "Choose your adventure buddy" : panel === "badges" ? "Your little discoveries" : "Your learning voyage"} onClose={() => setPanel(null)}>
        {panel === "companions" && <>
          {companions.map((c) => <ActivityCard key={c} title={c} subtitle={p.companion === c ? "Exploring with you" : "Choose this companion"}
            source={characterArt(companionIdentity(c), "happy")} onPress={() => {
              update((v) => ({ ...v, players: v.players.map((x) => x.id === id ? { ...x, companion: c } : x) })); setPanel(null);
            }} />)}
          <Action label={`English help: ${p.guided ? "on" : "off"}`} secondary onPress={() => update((v) => ({ ...v, players: v.players.map((x) => x.id === id ? { ...x, guided: !x.guided } : x) }))} />
        </>}
        {panel === "badges" && (badges(p).length ? badges(p).map((badge) => <View key={badge} style={layout.row}>
          <Artwork source={badgeArtwork[badge]} size={56} /><Text style={[layout.section, layout.grow]}>{badge}</Text>
        </View>) : <Body>Your first badge is waiting at the dock.</Body>)}
        {panel === "progress" && <LearningProgress player={p} />}
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroTitle: { fontSize: 24, lineHeight: 29, fontWeight: "800", color: colors.ink, letterSpacing: -0.5 },
  worlds: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  world: { flex: 1, minWidth: 85, padding: 10, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 19, alignItems: "center", gap: 5 },
  worldName: { fontSize: 12, fontWeight: "800", color: colors.ink, textAlign: "center" },
  companion: { alignItems: "center", minHeight: 44, justifyContent: "center" },
  companionText: { fontSize: 12, fontWeight: "700", color: colors.purpleDark, textAlign: "center" },
  detailLink: { flex: 1, minHeight: 44, padding: 10, backgroundColor: "#f0eee7", borderRadius: 14, justifyContent: "center" },
});
