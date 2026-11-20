import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { artwork } from "../game/artwork";
import { missions } from "../game/content";
import { difficulties } from "../game/difficulties";
import { difficultyProgress, masteryLabel, skillKey, skillGroups, type Player } from "../game/model";
import { Artwork } from "./Artwork";
import { Progress } from "./Playful";
import { DisclosureRow } from "./SettingsRow";
import { FactRows, InfoNote, StatTiles } from "./InfoPanels";
import { colors, layout } from "./theme";

export function LearningProgress({ player, compact = false }: { player: Player; compact?: boolean }) {
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [phraseChapter, setPhraseChapter] = useState<string>();
  const levels = difficulties.map((d) => difficultyProgress(player, d.id));
  const unlocked = levels.filter((d) => d.unlocked);
  const levelCard = (d: (typeof levels)[number]) => <View key={d.id} style={styles.overview}>
      <View style={layout.row}>
        <Artwork source={artwork.shell} size={34} />
        <View style={layout.grow}>
          <Text accessibilityRole="header" style={layout.section}>{d.label}</Text>
          <Text style={layout.small}>{d.difficulty} · {d.complete ? "Completed" : d.unlocked ? "Unlocked" : "Locked"}</Text>
        </View>
      </View>
      <Progress value={d.shells} total={d.target} label="Learning shells" color="#177b70" compact />
      {d.available ? <>
        <StatTiles stats={[
          { label: "Chapters complete", value: `${d.completed} / ${d.chapters}` },
          { label: "Required phrases mastered", value: `${d.mastered} / ${d.requiredMastered}` },
        ]} />
        {levelsOpen && (d.complete
          ? <InfoNote icon="check-circle" title={d.id === "advanced" ? "World Voyager mastery badge earned" : "Next destination unlocked"}>
              {`${d.skills} phrases in this difficulty.`}
            </InfoNote>
          : <View style={styles.detailGroup}>
              <Text accessibilityRole="header" style={styles.detailHeading}>Still needed</Text>
              <FactRows facts={[
                { label: "Chapters", value: d.chapters - d.completed },
                { label: "Learning shells", value: Math.max(0, d.target - d.shells) },
                { label: "Mastered phrases", value: Math.max(0, d.requiredMastered - d.mastered) },
                { label: "Total phrases in this difficulty", value: d.skills },
              ]} />
            </View>)}
      </> : <Text style={layout.small}>New lessons coming in a later phase.</Text>}
    </View>;
  return <View style={styles.stack}>
    {unlocked.map(levelCard)}
    {!compact && <View style={styles.details}>
      <DisclosureRow label="Difficulty details" expanded={levelsOpen} onPress={() => setLevelsOpen(!levelsOpen)} />
      {levelsOpen && <View style={styles.detailBody}>
        {levels.filter((d) => !d.unlocked).map(levelCard)}
        <InfoNote icon="info-outline" title={`${levels.reduce((n, d) => n + d.shells, 0)} learning shells earned`}>
          Shop purchases keep this total intact. Bonuses and pet care do not count toward unlocks.
        </InfoNote>
        <Text accessibilityRole="header" style={styles.detailHeading}>How to earn learning shells</Text>
        <FactRows facts={[
          { label: "First correct answer", detail: "Without help", value: "+5" },
          { label: "First correct answer with help", value: "+2" },
          { label: "Scheduled review", detail: "Without help on a new day. Up to five rewards per phrase.", value: "+3" },
          { label: "First mastery", value: "+10" },
        ]} />
        <Text accessibilityRole="header" style={styles.detailHeading}>What counts toward mastery</Text>
        <FactRows facts={[
          { label: "Successful scheduled reviews", value: "3 different days" },
          { label: "Recall and recognition", detail: "Practise both ways." },
          { label: "Memory level", value: 3 },
        ]} />
        <InfoNote tone="lavender">Mistakes return phrases to practice. Earned shells and unlocked difficulties stay yours.</InfoNote>
      </View>}
      <DisclosureRow label="Skill mastery" expanded={skillsOpen} onPress={() => setSkillsOpen(!skillsOpen)} />
      {skillsOpen && <View style={styles.detailBody}>
        {unlocked.map((d) => <View key={d.id} style={styles.detailGroup}>
          <Text style={styles.detailHeading}>{d.label} skill groups</Text>
          <FactRows facts={skillGroups(player, d.id).map((group) => ({
            label: group.name,
            detail: group.masteredGroup ? "Group mastered" : "In progress",
            value: `${group.mastered} / ${group.total}`,
          }))} />
        </View>)}
        <Text accessibilityRole="header" style={styles.detailHeading}>Phrases by chapter</Text>
        {missions.filter((m) => player.unlockedDifficulties.includes(m.difficulty)).map((m) => (
          <View key={m.id} style={styles.chapter}>
            <DisclosureRow label={m.title} description={`${m.challenges.length} phrases`} expanded={phraseChapter === m.id}
              onPress={() => setPhraseChapter(phraseChapter === m.id ? undefined : m.id)} />
            {phraseChapter === m.id && <FactRows facts={m.challenges.map((q) => {
              const progress = player.skills[skillKey(m.id, q.id)];
              return { id: q.id, label: q.spanish.replaceAll("{name}", player.name), detail: masteryLabel(progress),
                value: `${progress?.recallDays.length ?? 0} / 3 review days` };
            })} />}
          </View>
        ))}
      </View>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  overview: { gap: 8, padding: 12, borderWidth: 1, borderColor: "#d4e6da", borderRadius: 17, backgroundColor: "#eef6ef" },
  details: { borderWidth: 1, borderColor: colors.line, borderRadius: 17, backgroundColor: colors.white },
  detailBody: { padding: 10, gap: 8 },
  detailGroup: { gap: 4 },
  chapter: { borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper },
  detailHeading: { fontSize: 14, fontWeight: "800", color: colors.ink },
});
