import { useState } from "react";
import { router } from "expo-router";
import { Image, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { claimFamily, familyEligible } from "../game/adventure";
import { activityIcons, artwork, characterArt, companionIdentity, explorerArt, worldArt } from "../game/artwork";
import { difficulties, type DifficultyId } from "../game/difficulties";
import { claimSibling } from "../game/model";
import { useGame } from "../game/store";
import { Artwork } from "./Artwork";
import { useExplorerId } from "./ExplorerProvider";
import { FactRows } from "./InfoPanels";
import { Progress } from "./Playful";
import { DisclosureRow } from "./SettingsRow";
import { Sheet } from "./Sheet";
import { colors, layout } from "./theme";
import { Action, Body } from "./ui";

const phrases = [
  ["Hola, ¿cómo estás?", "Hi, how are you?"],
  ["Me llamo…", "My name is…"],
  ["¡Gracias, amigo!", "Thank you, friend!"],
  ["Vamos a jugar.", "Let’s play."],
] as const;

export function FamilyQuests() {
  const { save, update } = useGame();
  const activeId = useExplorerId();
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 760 && fontScale < 1.4;
  const [nextStep, setNextStep] = useState(false);
  const [phrase, setPhrase] = useState(0);
  const [open, setOpen] = useState<DifficultyId | null>(null);
  const completed = save.players.filter((player) => player.runs.dock?.completed);
  const incomplete = save.players.filter((player) => !player.runs.dock?.completed);
  const next = incomplete.find((player) => player.id === activeId) ?? incomplete[0];
  const slots = [...completed, ...(next ? [next] : []), ...incomplete.filter((player) => player.id !== next?.id)].slice(0, 2);
  const count = Math.min(2, completed.length);
  const [spanish, english] = phrases[phrase];
  const nextTitle = next ? `${next.name}’s next step` : "Add a second explorer";

  return <View style={[styles.dashboard, wide && styles.wide]}>
    <View style={[styles.card, wide && styles.lead]}>
      <View style={styles.landscape}>
        <Image source={worldArt("dock", "background")} style={[StyleSheet.absoluteFill, styles.fill]} resizeMode="cover" accessible={false} />
        <View style={styles.rewardBadge}>
          <Artwork source={artwork.shell} size={22} />
          <Text style={styles.rewardText}>20 shop shells each</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.copy}>
          <Text accessibilityRole="header" style={styles.title}>Welcome two friends</Text>
          <Text style={layout.subtitle}>Two explorers each complete the dock rescue.</Text>
        </View>
        <Progress label="Dock rescues completed" value={count} total={2} compact color="#388873" />
        {slots.length > 0 && <View style={styles.people}>
          {slots.map((player) => <View key={player.id} style={styles.person}>
            <Artwork source={explorerArt(player.name, player.avatar) ?? characterArt(companionIdentity(player.companion), "happy")!} width={28} height={38} />
            <View style={layout.grow}>
              <Text style={styles.personName}>{player.name}</Text>
              <Text style={[layout.small, player.runs.dock?.completed && styles.done]}>
                {player.runs.dock?.completed ? "✓ Rescue complete" : "Rescue still to do"}
              </Text>
            </View>
          </View>)}
          {slots.length === 1 && <View style={styles.person}>
            <View style={layout.grow}>
              <Text style={styles.personName}>Second explorer</Text>
              <Text style={layout.small}>Needed for the team reward</Text>
            </View>
          </View>}
        </View>}
        {completed.length > 2 && !save.siblingClaimed && <Text style={layout.small}>
          {completed.length - 2} more {completed.length === 3 ? "explorer qualifies" : "explorers qualify"}.
        </Text>}
        {save.siblingClaimed ? <View style={styles.collected}>
          <Text accessibilityLiveRegion="polite" style={styles.done}>Team reward collected</Text>
          <Text style={layout.small}>Each eligible explorer received 20 shop shells.</Text>
        </View> : count === 2
          ? <Action label="Collect team reward" artwork={artwork.rewardClosed} onPress={() => update(claimSibling)} />
          : save.players.length
            ? <Action label="See next step" onPress={() => setNextStep(true)} />
            : <Action label="Begin your learning journey" onPress={() => router.push("/")} />}
      </View>
    </View>
    <View style={[styles.secondary, wide && styles.side]}>
      <View style={[styles.card, styles.phraseCard]}>
        <View style={styles.cardBody}>
          <View style={layout.row}>
            <Artwork source={activityIcons.learnTogether} size={48} />
            <View style={[layout.grow, styles.copy]}>
              <Text accessibilityRole="header" style={styles.title}>Say it together</Text>
              <Text style={layout.subtitle}>Take turns saying the phrase to each other.</Text>
            </View>
          </View>
          <View style={styles.phrase} accessibilityLiveRegion="polite">
            <Text accessibilityLanguage="es-MX" style={styles.spanish}>{spanish}</Text>
            <Text style={layout.subtitle}>{english}</Text>
          </View>
          <Action label="Try another phrase" secondary onPress={() => setPhrase((value) => (value + 1) % phrases.length)} />
        </View>
      </View>
      <View style={[styles.card, styles.list]}>
        <Text accessibilityRole="header" style={styles.listHeading}>More team quests</Text>
        {difficulties.map(({ id, label }) => {
          const eligible = Math.min(2, save.players.filter((player) => familyEligible(player, id)).length);
          const claimed = save.familyQuests?.includes(id);
          const expanded = open === id;
          return <View key={id}>
            <DisclosureRow label={label} description={claimed ? "Reward collected" : eligible === 2 ? "Reward ready" : undefined}
              trailing={`${eligible} / 2`} expanded={expanded} onPress={() => setOpen(expanded ? null : id)} />
            {expanded && <View style={styles.details}>
              <FactRows facts={[
                { label: "What to do", detail: "Two explorers each recover a story map page in this difficulty." },
                { label: "Reward per eligible explorer", value: "20 shop shells" },
              ]} />
              {!claimed && eligible === 2 && <Action label="Collect discovery reward" artwork={artwork.rewardClosed}
                onPress={() => update((value) => claimFamily(value, id))} />}
            </View>}
          </View>;
        })}
      </View>
    </View>
    <Sheet visible={nextStep} title={nextTitle} onClose={() => setNextStep(false)}>
      {next ? <>
        <Body>Finish A friend at the dock in Explore to count this explorer’s rescue toward the team reward.</Body>
        <Action label={next.id === activeId ? "Open the dock chapter" : `Continue as ${next.name}`} onPress={() => {
          setNextStep(false);
          update((value) => value.activeExplorerId === next.id ? value : { ...value, activeExplorerId: next.id });
          const destination = { pathname: "/explore" as const, params: { id: next.id, mission: "dock" } };
          if (next.id === activeId) router.push(destination);
          else router.replace(destination);
        }} />
      </> : <>
        <Body>Add another explorer from the profile icon in the top-right corner. Say it together is available now.</Body>
        <Action label="Done" secondary onPress={() => setNextStep(false)} />
      </>}
    </Sheet>
  </View>;
}

const styles = StyleSheet.create({
  dashboard: { gap: 12 },
  wide: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
  lead: { flex: 1.2, minWidth: 0 },
  side: { flex: 1, minWidth: 0 },
  secondary: { gap: 12 },
  card: { backgroundColor: "#fffdf7", borderWidth: 1, borderColor: colors.line, borderRadius: 20, overflow: "hidden" },
  landscape: { height: 94, backgroundColor: "#b7e3df", alignItems: "flex-end", justifyContent: "flex-end", padding: 8 },
  fill: { width: "100%", height: "100%" },
  cardBody: { padding: 13, gap: 10 },
  copy: { gap: 3 },
  title: { ...layout.section, fontSize: 21, lineHeight: 26 },
  rewardBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 14, backgroundColor: "#fff4d4" },
  rewardText: { color: "#5f421c", fontSize: 12, fontWeight: "800" },
  people: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  person: { flexGrow: 1, flexBasis: 105, flexDirection: "row", alignItems: "center", gap: 5,
    padding: 7, borderRadius: 12, borderWidth: 1, borderColor: "#e4e6da", backgroundColor: "#f6f7ef" },
  personName: { color: colors.ink, fontSize: 13, fontWeight: "800" },
  done: { color: "#245947", fontWeight: "800" },
  collected: { padding: 9, gap: 3, borderRadius: 12, backgroundColor: colors.mint },
  phraseCard: { backgroundColor: colors.lavender, borderColor: "#e2d6f2" },
  phrase: { padding: 10, gap: 2, borderRadius: 12, backgroundColor: "#fffdf8", borderWidth: 1, borderColor: "#e7def4" },
  spanish: { color: colors.purpleDark, fontSize: 19, fontWeight: "800" },
  list: { padding: 7 },
  listHeading: { ...layout.section, paddingHorizontal: 9, paddingTop: 4, paddingBottom: 3 },
  details: { gap: 6, paddingHorizontal: 7, paddingVertical: 7 },
});
