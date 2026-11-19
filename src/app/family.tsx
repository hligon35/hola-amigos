import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Action, Body, Card, Screen } from "../components/ui";
import { PageHeading, SectionHeading, ActivityCard } from "../components/CompactCards";
import { Artwork } from "../components/Artwork";
import { Sheet } from "../components/Sheet";
import { FamilyQuests } from "../components/FamilyQuests";
import { LearningProgress } from "../components/LearningProgress";
import { useExplorerId } from "../components/ExplorerProvider";
import { colors, layout } from "../components/theme";
import { badges, dueQuestions } from "../game/model";
import { activityIcons, badgeArtwork, characterArt, companionIdentity, explorerArt, navigation } from "../game/artwork";
import { useGame } from "../game/store";

export default function Family() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const activeId = useExplorerId();
  const { save, ready } = useGame();
  const [panel, setPanel] = useState<{ type: "quests" } | { type: "player"; id: string } | null>(null);
  const selectedId = panel?.type === "player" ? panel.id : undefined;
  const explorer = save.players.find((p) => selectedId === p.id);
  const pets = save.players.reduce((n, p) => n + p.pets.length, 0);
  const phrases = save.players.reduce((n, p) => n + Object.values(p.skills).filter((skill) => skill.correct > 0).length, 0);
  return <Screen>
    <PageHeading eyebrow="FAMILY CORNER" title="Every explorer shines." subtitle="Their own journeys. Lots of little discoveries." />
    {!ready ? <Body>Loading your family’s adventures…</Body> : <>
      {!save.players.length && <Card><Body>Create an explorer to begin your family’s adventure.</Body><Action label="Choose an explorer" onPress={() => router.push("/explorers")} /></Card>}
      {save.players.map((p) => <Card key={p.id}>
        <View style={layout.row}>
          <Artwork source={explorerArt(p.name, p.avatar) ?? characterArt(companionIdentity(p.companion), "happy")!} size={74} />
          <View style={[layout.grow, { gap: 5 }]}>
            <Text accessibilityRole="header" style={layout.section}>{p.name}</Text>
            <Text style={layout.small}>{Object.values(p.skills).filter((skill) => skill.correct > 0).length} phrases explored · {p.pets.length} happy pets</Text>
            <Text style={[layout.small, { color: colors.purpleDark, fontWeight: "800" }]}>{p.id === activeId ? "Exploring now" : "Their own adventure"}</Text>
          </View>
        </View>
        <View style={[layout.row, { flexWrap: "wrap" }]}>
          <Pressable accessibilityRole="button" style={styles.link} onPress={() => router.replace({ pathname: "/journey", params: { id: p.id } })}>
            <Text style={styles.linkText}>Play as {p.name} →</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Learning details for ${p.name}`} style={styles.link} onPress={() => setPanel({ type: "player", id: p.id })}>
            <Text style={styles.linkText}>Learning details</Text>
          </Pressable>
        </View>
      </Card>)}
      <SectionHeading title="Our little discoveries" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {[[phrases, "Phrases practiced"], [pets, "Happy friends"], [save.players.length, "Unique journeys"]].map(([value, label]) => <View key={label} style={styles.stat}>
          <Text style={styles.statValue}>{value}</Text><Text style={[layout.small, { textAlign: "center" }]}>{label}</Text>
        </View>)}
      </View>
      <ActivityCard title="Team discoveries" subtitle="Shared quests & earned family rewards" source={activityIcons.teamDiscoveries} onPress={() => setPanel({ type: "quests" })} />
      <Card color={colors.cream}><View style={layout.row}>
        <Artwork source={badgeArtwork["Festival friend"]} size={53} />
        <View style={layout.grow}><Text style={layout.section}>Better, together</Text><Body>Say “Hola” and introduce yourselves. Let each explorer choose a phrase to teach the family.</Body></View>
      </View></Card>
      <ActivityCard title="Grown-up settings" subtitle="Sound, motion, updates & save backups" source={navigation.settings}
        onPress={() => router.push({ pathname: "/settings", params: id || activeId ? { id: id ?? activeId } : {} })} />
      <Text style={[layout.small, { textAlign: "center" }]}>A shared family view, without a parent PIN. Each explorer grows at their own pace.</Text>
    </>}
    <Sheet visible={panel !== null} title={panel?.type === "quests" ? "Team discoveries" : `${explorer?.name ?? "Explorer"}’s learning`} headingArt={panel?.type === "quests" ? activityIcons.teamDiscoveries : undefined} onClose={() => setPanel(null)}>
      {panel?.type === "quests" && <FamilyQuests />}
      {explorer && <>
        <Body>{explorer.pets.length} rescues · {explorer.coins} shells · {dueQuestions(explorer).length} reviews ready</Body>
        <Body>{Object.values(explorer.skills).reduce((n, skill) => n + skill.correct, 0)} correct responses / {Object.values(explorer.skills).reduce((n, skill) => n + skill.attempts, 0)} attempts. Includes retries; this is practice history, not a fluency score.</Body>
        <Body>{badges(explorer).join(" · ") || "First badge in progress"}</Body>
        <LearningProgress key={explorer.id} player={explorer} />
      </>}
    </Sheet>
  </Screen>;
}

const styles = StyleSheet.create({
  link: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
  linkText: { fontSize: 13, fontWeight: "800", color: colors.purpleDark },
  stat: { flex: 1, minWidth: 85, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 18, alignItems: "center", padding: 13, gap: 5 },
  statValue: { fontSize: 25, fontWeight: "800", color: colors.purpleDark },
});

