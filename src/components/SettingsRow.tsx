import type { ReactNode } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Switch, Text, View, type ImageSourcePropType } from "react-native";
import { Artwork } from "./Artwork";
import { colors, layout } from "./theme";
import { Glyph } from "./Glyph";

function Label({ label, description }: { label: string; description?: string }) {
  return <View style={[layout.grow, { gap: 4 }]}><Text style={styles.label}>{label}</Text>
    {description && <Text style={layout.small}>{description}</Text>}</View>;
}

export function SettingRow({ label, description, children, compact = false }: { label: string; description?: string; children: ReactNode; compact?: boolean }) {
  return <View style={[styles.row, compact && styles.compact]}><Label label={label} description={description} />{children}</View>;
}

export function ToggleRow({ label, description, value, onValueChange, compact }: {
  label: string; description?: string; value: boolean; onValueChange: (value: boolean) => void; compact?: boolean;
}) {
  return <SettingRow label={label} description={description} compact={compact}>
    <View style={styles.control}><Switch accessibilityLabel={label} value={value} onValueChange={onValueChange}
      trackColor={{ false: "#a5afa6", true: colors.purple }} thumbColor={colors.white} /></View>
  </SettingRow>;
}

export function ButtonRow({ label, description, icon = "chevron-right", artwork, onPress, disabled = false, selected }: {
  label: string; description?: string; icon?: keyof typeof MaterialIcons.glyphMap; artwork?: ImageSourcePropType; onPress: () => void; disabled?: boolean; selected?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }}
    disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.row, selected && styles.selected, disabled && { opacity: 0.5 }, pressed && { backgroundColor: colors.lavender }]}>
    {artwork && <Artwork source={artwork} size={40} />}
    <Label label={label} description={description} />
    <View style={styles.control}><Glyph name={selected ? "check-circle" : icon} size={24} color={colors.purpleDark} /></View>
  </Pressable>;
}

export function DisclosureRow({ label, description, trailing, expanded, onPress }: {
  label: string; description?: string; trailing?: string; expanded: boolean; onPress: () => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={trailing ? `${label}, ${trailing} explorers ready` : label}
    accessibilityHint={description} accessibilityState={{ expanded }} onPress={onPress}
    style={({ pressed }) => [styles.row, styles.compact, pressed && styles.selected]}>
    <Label label={label} description={description} />
    {trailing && <Text style={layout.small}>{trailing}</Text>}
    <Glyph name={expanded ? "expand-more" : "chevron-right"} size={20} color={colors.purpleDark} />
  </Pressable>;
}

const styles = StyleSheet.create({
  compact: { minHeight: 46, paddingVertical: 2, paddingHorizontal: 10, gap: 7 },
  row: { flexDirection: "row", alignItems: "center", minHeight: 64, gap: 12, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 14, borderBottomWidth: 1, borderColor: colors.line },
  label: { fontSize: 15, lineHeight: 22, fontWeight: "700", color: colors.ink },
  control: { minWidth: 48, minHeight: 44, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  selected: { backgroundColor: colors.lavender },
});
