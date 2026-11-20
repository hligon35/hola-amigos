import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Glyph, type GlyphName } from "./Glyph";
import { colors, layout } from "./theme";

type Stat = { label: string; value: string | number };

export function StatTiles({ stats }: { stats: Stat[] }) {
  return <View style={styles.tiles}>
    {stats.map(({ label, value }) => <View key={label} style={styles.tile}>
      <Text style={styles.value}>{value}</Text>
      <Text style={layout.small}>{label}</Text>
    </View>)}
  </View>;
}

export function FactRows({ facts }: { facts: { id?: string; label: string; value?: Stat["value"]; detail?: string }[] }) {
  return <View style={styles.facts}>
    {facts.map(({ id, label, detail, value }) => <View key={id ?? label} style={styles.fact}>
      <View style={[layout.grow, styles.copy]}>
        <Text style={styles.label}>{label}</Text>
        {detail && <Text style={layout.small}>{detail}</Text>}
      </View>
      {value !== undefined && <Text style={styles.factValue}>{value}</Text>}
    </View>)}
  </View>;
}

export function InfoNote({ title, icon, children, tone = "mint" }: {
  title?: string; icon?: GlyphName; children?: ReactNode; tone?: "mint" | "cream" | "lavender";
}) {
  return <View style={[styles.note, { backgroundColor: colors[tone] }]}>
    {icon && <Glyph name={icon} size={19} color={colors.purpleDark} />}
    <View style={[layout.grow, styles.copy]}>
      {title && <Text accessibilityRole="header" style={styles.label}>{title}</Text>}
      {children && (typeof children === "string" ? <Text style={layout.small}>{children}</Text> : children)}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  tile: { flexBasis: 96, flexGrow: 1, padding: 8, gap: 2, borderRadius: 12, backgroundColor: colors.white,
    borderColor: colors.line, borderWidth: 1 },
  value: { color: colors.ink, fontSize: 18, fontWeight: "800", fontVariant: ["tabular-nums"] },
  facts: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.line, overflow: "hidden" },
  fact: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  note: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 10, borderRadius: 12 },
  copy: { gap: 2 },
  label: { color: colors.ink, fontWeight: "800", fontSize: 13, lineHeight: 18 },
  factValue: { maxWidth: "45%", color: colors.purpleDark, textAlign: "right", fontSize: 13, fontWeight: "800", fontVariant: ["tabular-nums"] },
});
