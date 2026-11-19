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

export function SettingRow({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  return <View style={styles.row}><Label label={label} description={description} />{children}</View>;
}

export function ToggleRow({ label, description, value, onValueChange }: {
  label: string; description?: string; value: boolean; onValueChange: (value: boolean) => void;
}) {
  return <SettingRow label={label} description={description}>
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

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", minHeight: 64, gap: 12, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 14, borderBottomWidth: 1, borderColor: colors.line },
  label: { fontSize: 15, lineHeight: 22, fontWeight: "700", color: colors.ink },
  control: { minWidth: 48, minHeight: 44, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  selected: { backgroundColor: colors.lavender },
});
