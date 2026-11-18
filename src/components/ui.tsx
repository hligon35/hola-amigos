import { Artwork } from "./Artwork";
import { navigation } from "../game/artwork";
import type { ImageSourcePropType } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Enter } from "./Playful";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGame } from "../game/store";
export function Screen({ children }: { children: ReactNode }) {
  const { error, retry, ready } = useGame();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f1fc" }}>
      <ScrollView
        contentContainerStyle={s.page}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={s.content}>
          {!!error && (
            <Card>
              <Text accessibilityRole="alert">{error}</Text>
              <Action
                label={ready ? "Retry save" : "Retry loading"}
                onPress={retry}
              />
            </Card>
          )}
          <Enter>{children}</Enter>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={s.title}>
      {children}
    </Text>
  );
}
export function Body({ children }: { children: ReactNode }) {
  return <Text style={s.body}>{children}</Text>;
}
export function Card({
  children,
  color,
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <View style={[s.card, color ? { backgroundColor: color } : undefined]}>
      {children}
    </View>
  );
}
export function Action({
  label,
  onPress,
  disabled = false,
  secondary = false,
  tone = "neutral",
  icon,
  artwork,
}: {
  artwork?: ImageSourcePropType;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  tone?: "neutral" | "success" | "retry" | "selected";
  icon?: keyof typeof MaterialIcons.glyphMap;
}) {
  const textColor = secondary
    ? "#4a426a"
    : tone === "success"
      ? "#16532e"
      : tone === "retry"
        ? "#84351f"
        : tone === "selected"
          ? "#51368b"
          : "#fff";
  const glyph =
    icon ??
    (tone === "success"
      ? "check-circle"
      : tone === "retry"
        ? "refresh"
        : undefined);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        tone === "success" && {
          backgroundColor: "#ddf5e5",
          borderColor: "#21804b",
        },
        tone === "retry" && {
          backgroundColor: "#ffebe2",
          borderColor: "#bc5637",
        },
        tone === "selected" && {
          backgroundColor: "#ede4ff",
          borderColor: "#7353c1",
        },
        disabled && tone === "neutral" && { opacity: 0.45 },
        pressed && { transform: [{ translateY: 2 }], opacity: 0.85 },
      ]}
    >
      <View style={s.buttonRow}>
        {artwork || (icon && navigation[icon]) ? (
          <Artwork source={(artwork ?? navigation[icon!])} size={40} />
        ) : !!glyph && <MaterialIcons name={glyph} size={22} color={textColor} />}
        <Text style={[s.buttonText, { color: textColor }]}>{label}</Text>
      </View>
    </Pressable>
  );
}
export const s = StyleSheet.create({
  page: { padding: 16, paddingBottom: 48 },
  content: { width: "100%", maxWidth: 740, alignSelf: "center", gap: 18 },
  title: { color: "#124e45", fontSize: 28, lineHeight: 34, fontWeight: "800" },
  body: { color: "#294d47", fontSize: 17, lineHeight: 26 },
  card: {
    padding: 18,
    borderRadius: 24,
    backgroundColor: "#fff",
    gap: 14,
    borderWidth: 1,
    borderColor: "#d4e9e1",
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  button: {
    backgroundColor: "#7353c1",
    borderWidth: 2,
    borderColor: "transparent",
    borderBottomWidth: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 52,
    justifyContent: "center",
    borderRadius: 16,
  },
  buttonRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    flexShrink: 1,
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  secondary: { backgroundColor: "#eee7fa" },
  input: {
    backgroundColor: "#fff",
    borderColor: "#6d9488",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 19,
    color: "#163f37",
  },
});
