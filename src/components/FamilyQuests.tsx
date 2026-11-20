import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { claimFamily, familyEligible } from "../game/adventure";
import { artwork } from "../game/artwork";
import { difficulties, type DifficultyId } from "../game/difficulties";
import { claimSibling } from "../game/model";
import { useGame } from "../game/store";
import { Artwork } from "./Artwork";
import { Progress } from "./Playful";
import { DisclosureRow } from "./SettingsRow";
import { FactRows, InfoNote } from "./InfoPanels";
import { colors, layout } from "./theme";
import { Action } from "./ui";

export function FamilyQuests() {
  const { save, update } = useGame();
  const count = Math.min(2, save.players.filter((p) => p.runs.dock?.completed).length);
  const [open, setOpen] = useState<DifficultyId | null>(null);
  return <View style={styles.stack}>
    <View style={styles.feature}>
      <View style={layout.row}>
        <Artwork source={save.siblingClaimed ? artwork.reward : artwork.rewardClosed} size={38} />
        <View style={layout.grow}>
          <Text accessibilityRole="header" style={layout.section}>Welcome two friends</Text>
          <Text style={layout.small}>Sister quest · Dock rescue</Text>
        </View>
      </View>
      <Progress label="Dock rescues completed" value={count} total={2} color="#8c722f" compact />
      <FactRows facts={[
        { label: "What to do", detail: "Two explorers each complete the dock rescue." },
        { label: "Reward per eligible explorer", value: "20 shells" },
      ]} />
      {save.siblingClaimed ? <Text style={styles.reward}>Team reward collected</Text> :
        count === 2 && <Action label="Collect team reward" artwork={artwork.rewardClosed} onPress={() => update(claimSibling)} />}
    </View>
    <View style={styles.list}>
      {difficulties.map(({ id, label }) => {
        const eligible = Math.min(2, save.players.filter((p) => familyEligible(p, id)).length);
        const claimed = save.familyQuests?.includes(id);
        const expanded = open === id;
        return <View key={id}>
          <DisclosureRow label={label}
            description={claimed ? "Reward collected" : eligible === 2 ? "Reward ready" : undefined}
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
    <InfoNote icon="info-outline" title="Shared quests">
      Each qualifying explorer can collect once. Individual learning progress stays separate.
    </InfoNote>
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  feature: { gap: 7, padding: 12, backgroundColor: "#fcf4db", borderColor: "#e9dbb6", borderWidth: 1, borderRadius: 17 },
  list: { backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 17 },
  details: { gap: 6, paddingHorizontal: 12, paddingBottom: 10 },
  reward: { fontSize: 13, fontWeight: "800", color: "#654e20" },
});
