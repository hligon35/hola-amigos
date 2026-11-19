import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { Sheet } from "../components/Sheet";
import { FeatureCard, PageHeading, SectionHeading } from "../components/CompactCards";
import { colors, layout } from "../components/theme";
import { LearningProgress } from "../components/LearningProgress";
import { Wallet, Progress } from "../components/Playful";
import { artwork, badgeArtwork, characterArt, navigation, worldArt } from "../game/artwork";
import { ChapterArtwork } from "../components/ChapterArtwork";
import { badges, claimDaily, dayKey, dueQuestions, runFor, unlocked } from "../game/model";
import { missions } from "../game/content";
import { nextAdventure } from "../game/navigation";
import { useGame } from "../game/store";

export default function Journey() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const [panel, setPanel] = useState<"badges" | "progress" | null>(null);
  const p = player(id);
  if (!ready || !p) return <Screen><Body>{ready ? "Choose an explorer to begin." : "Loading your adventure…"}</Body>
    {ready && <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />}</Screen>;
  const next = nextAdventure(p);
  const run = next ? runFor(p, next.id) : undefined;
  const today = p.activity[dayKey()]?.length ?? 0;
  const claimed = p.dailyClaims.includes(dayKey());
  const earnedBadges = badges(p);
  const due = dueQuestions(p).length;
  const trail = missions.filter((m) => m.difficulty === (next?.difficulty ?? p.unlockedDifficulties.at(-1)));
  const nearby = next ? trail.slice(Math.max(0, trail.indexOf(next) - 1), Math.max(0, trail.indexOf(next) - 1) + 3) : trail.slice(-3);
  return (
    <Screen>
      <View style={layout.spread}>
        <View style={layout.grow}>
          <PageHeading title={`¡Hola, ${p.name}!`} subtitle="Ready for a little adventure?" />
        </View>
        <Wallet coins={p.coins} insideShell />
      </View>
      <Card color={colors.cream}>
        <Text style={layout.eyebrow}>{next ? "YOUR NEXT ADVENTURE" : "YOUR LEARNING VOYAGE"}</Text>
        {next && <ChapterArtwork mission={next.id} kind="background" compact label={`${next.place} chapter setting`} />}
        <View style={layout.row}>
          <View style={[layout.grow, { gap: 8 }]}>
            <Text accessibilityRole="header" style={styles.heroTitle}>{next?.title ?? "Keep your words growing."}</Text>
            <Text style={layout.small}>{next ? `${next.place} · one little step at a time` : "Review familiar phrases to grow your mastery."}</Text>
          </View>
        </View>
        {next && <Progress value={run!.step + Number(run!.solved)} total={next.challenges.length} label="Chapter progress" />}
        <Action label={next ? run!.step ? "Continue adventure" : "Let’s explore!" : "Follow the memory trail"} icon="arrow-forward"
          onPress={() => router.push(next ? { pathname: "/mission", params: { id, mission: next.id } } : { pathname: "/practice", params: { id } })} />
      </Card>
      <Card>
        <View style={layout.row}>
          <Artwork source={claimed ? artwork.reward : artwork.rewardClosed} size={48} />
          <View style={layout.grow}><Progress value={Math.min(today, save.settings.dailyGoal)} total={save.settings.dailyGoal} label="Today’s little quest" color="#84af80" /></View>
        </View>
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
            <Artwork source={worldArt(mission.id, "island") ?? characterArt(mission.id, "happy") ?? navigation.explore} size={55} />
            <Text style={styles.worldName}>{mission.place}</Text><Text style={layout.small}>{complete ? "Rescued ✓" : mission.id === next?.id ? "Up next" : unlocked(p, mission.id) ? "Ready" : "Locked"}</Text>
          </Pressable>;
        })}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Pressable accessibilityRole="button" style={styles.detailLink} onPress={() => setPanel("badges")}><Text style={styles.companionText}>Your badges · {badges(p).length}</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.detailLink} onPress={() => setPanel("progress")}><Text style={styles.companionText}>Learning progress →</Text></Pressable>
      </View>
      <Sheet visible={panel !== null} title={panel === "badges" ? "Your little discoveries" : "Your learning voyage"} headingArt={panel === "progress" ? navigation.explore : undefined} onClose={() => setPanel(null)}>
        {panel === "badges" && <>
          {!earnedBadges.length && <Body>Your first badge is waiting at the dock.</Body>}
          {Object.keys(badgeArtwork).map((badge) => {
            const earned = earnedBadges.includes(badge);
            return <View key={badge} style={layout.row}>
              <Artwork source={badgeArtwork[badge]} tint={earned ? undefined : "#93899e"} size={56} />
              <View style={layout.grow}><Text style={layout.section}>{badge}</Text><Text style={layout.small}>{earned ? "Earned" : "Still to discover"}</Text></View>
            </View>;
          })}
        </>}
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
  companionText: { fontSize: 12, fontWeight: "700", color: colors.purpleDark, textAlign: "center" },
  detailLink: { flex: 1, minWidth: 120, minHeight: 44, padding: 10, backgroundColor: "#f0eee7", borderRadius: 14, justifyContent: "center" },
});

