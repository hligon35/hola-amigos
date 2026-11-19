import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { artwork } from "../game/artwork";
import { missions } from "../game/content";
import { difficulties } from "../game/difficulties";
import { difficultyProgress, masteryLabel, skillKey, skillGroups, type Player } from "../game/model";
import { Artwork } from "./Artwork";
import { Progress } from "./Playful";
import { DisclosureRow } from "./SettingsRow";
import { colors, layout } from "./theme";

export function LearningProgress({ player, compact = false }: { player: Player; compact?: boolean }) {
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [levelsOpen, setLevelsOpen] = useState(false);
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
        <View style={styles.totals}>
          <View style={styles.total}><Text style={styles.number}>{d.completed} / {d.chapters}</Text><Text style={layout.small}>Chapters complete</Text></View>
          <View style={styles.total}><Text style={styles.number}>{d.mastered} / {d.requiredMastered}</Text><Text style={layout.small}>Required phrases mastered</Text></View>
        </View>
        {levelsOpen && <Text style={layout.small}>
          {d.complete
            ? d.id === "advanced" ? "World Voyager mastery badge earned." : "Your next destination is unlocked."
            : `Still needed: ${d.chapters - d.completed} chapters, ${Math.max(0, d.target - d.shells)} learning shells, and ${Math.max(0, d.requiredMastered - d.mastered)} mastered phrases.`}
          {" "}{d.skills} phrases in this difficulty.
        </Text>}
      </> : <Text style={layout.small}>New lessons coming in a later phase.</Text>}
    </View>;
  return <View style={styles.stack}>
    {unlocked.map(levelCard)}
    {!compact && <View style={styles.details}>
      <DisclosureRow label="Difficulty details" expanded={levelsOpen} onPress={() => setLevelsOpen(!levelsOpen)} />
      {levelsOpen && <View style={styles.detailBody}>
        {levels.filter((d) => !d.unlocked).map(levelCard)}
        <Text style={layout.small}>{levels.reduce((n, d) => n + d.shells, 0)} learning shells earned. Shop purchases keep this total intact.</Text>
        <Text style={layout.small}>First answers earn 5 shells without help or 2 with help. Scheduled unassisted reviews on new days earn 3, up to five times per phrase. First mastery earns 10. Bonuses and pet care do not count toward unlocks.</Text>
        <Text style={layout.small}>Mastery requires successful scheduled reviews on three different days, recall, recognition, and memory level 3. Mistakes return phrases to practice. Earned shells and unlocked difficulties stay yours.</Text>
      </View>}
      <DisclosureRow label="Skill mastery" expanded={skillsOpen} onPress={() => setSkillsOpen(!skillsOpen)} />
      {skillsOpen && <View style={styles.detailBody}>
        {unlocked.map((d) => <View key={d.id} style={styles.detailGroup}>
          <Text style={styles.detailHeading}>{d.label} skill groups</Text>
          {skillGroups(player, d.id).map((group) => <Text key={group.name} style={layout.small}>
            {group.name}: {group.mastered}/{group.total} objectives mastered · {group.masteredGroup ? "Group mastered" : "In progress"}
          </Text>)}
        </View>)}
        {missions.filter((m) => player.unlockedDifficulties.includes(m.difficulty)).map((m) => (
          <View key={m.id} style={styles.detailGroup}>
            <Text style={styles.detailHeading}>{m.title}</Text>
            {m.challenges.map((q) => {
              const progress = player.skills[skillKey(m.id, q.id)];
              return <Text key={q.id} style={layout.small}>
                {q.spanish.replaceAll("{name}", player.name)} · {masteryLabel(progress)} · {progress?.recallDays.length ?? 0}/3 review days
              </Text>;
            })}
          </View>
        ))}
      </View>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  overview: { gap: 8, padding: 12, borderWidth: 1, borderColor: "#d4e6da", borderRadius: 17, backgroundColor: "#eef6ef" },
  totals: { flexDirection: "row", gap: 7 },
  total: { flex: 1, minWidth: 0, padding: 8, borderRadius: 11, backgroundColor: colors.white },
  number: { fontSize: 18, fontWeight: "800", color: colors.ink, fontVariant: ["tabular-nums"] },
  details: { borderWidth: 1, borderColor: colors.line, borderRadius: 17, backgroundColor: colors.white },
  detailBody: { padding: 10, gap: 8 },
  detailGroup: { gap: 4 },
  detailHeading: { fontSize: 14, fontWeight: "800", color: colors.ink },
});
