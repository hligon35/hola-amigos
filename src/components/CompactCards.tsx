import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type ImageSourcePropType } from "react-native";
import { Artwork } from "./Artwork";
import { colors, layout } from "./theme";
import { Glyph } from "./Glyph";

export function PageHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return <View style={{ gap: 6, maxWidth: "100%", flexShrink: 1 }}>{eyebrow && <Text style={layout.eyebrow}>{eyebrow}</Text>}
    <Text accessibilityRole="header" style={layout.heading}>{title}</Text>
    {subtitle && <Text style={layout.subtitle}>{subtitle}</Text>}</View>;
}

export function SectionHeading({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  return <View style={[layout.spread, { flexWrap: "wrap" }]}><Text accessibilityRole="header" style={[layout.section, { flexGrow: 1, flexShrink: 1, minWidth: 120 }]}>{title}</Text>
    {action && <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}><Text style={styles.linkText}>{action} →</Text></Pressable>}</View>;
}

export function FeatureCard({ title, subtitle, source, color = colors.lavender, onPress }: {
  title: string; subtitle: string; source: ImageSourcePropType; color?: string; onPress: () => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} onPress={onPress}
    style={({ pressed }) => [styles.feature, { backgroundColor: color }, pressed && { opacity: 0.75 }]}>
    <Text style={styles.featureTitle}>{title}</Text><Text style={layout.small}>{subtitle}</Text>
    <View pointerEvents="none" style={styles.featureArt}><Glyph name="arrow-forward" size={19} color={colors.purpleDark} /><Artwork source={source} size={50} /></View>
  </Pressable>;
}

export function ActivityCard({ title, subtitle, onPress, source, icon = "arrow-forward", disabled = false }: {
  title: string; subtitle: string; onPress: () => void; source?: ImageSourcePropType;
  icon?: keyof typeof MaterialIcons.glyphMap; disabled?: boolean;
}) {
  // Phones show the bare artwork 10% larger; tablet and desktop keep the tinted icon container.
  const mobile = useWindowDimensions().width < 768;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.activity, disabled && { opacity: 0.55 }, pressed && { backgroundColor: colors.lavender }]}>
    <View style={[styles.activityArt, mobile && styles.activityArtPlain]}>{source ? <Artwork source={source} size={mobile ? 47 : 43} /> : <MaterialIcons name={icon} size={mobile ? 29 : 26} color={colors.purpleDark} />}</View>
    <View style={layout.grow}><Text style={styles.activityTitle}>{title}</Text><Text style={layout.small}>{subtitle}</Text></View>
    <Glyph name={disabled ? "lock-outline" : "arrow-forward"} size={20} color={colors.purpleDark} />
  </Pressable>;
}

const styles = StyleSheet.create({
  link: { minHeight: 44, maxWidth: "100%", justifyContent: "center", paddingHorizontal: 8 },
  linkText: { color: colors.purpleDark, fontSize: 12, fontWeight: "800" },
  feature: { flex: 1, minWidth: 130, borderWidth: 1, borderColor: "#ded8e8", minHeight: 137, borderRadius: 21, padding: 14, overflow: "hidden", gap: 4 },
  featureTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  featureArt: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 4 },
  activity: { flexDirection: "row", alignItems: "center", minHeight: 83, gap: 12, padding: 13, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.line },
  activityArt: { width: 48, height: 48, borderRadius: 15, backgroundColor: colors.lavender, alignItems: "center", justifyContent: "center" },
  activityArtPlain: { backgroundColor: "transparent", borderRadius: 0 },
  activityTitle: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "800", marginBottom: 3 },
});

