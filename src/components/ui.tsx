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
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  tone?: "neutral" | "success" | "retry" | "selected";
}) {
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
      <Text
        style={[
          s.buttonText,
          secondary && { color: "#4a426a" },
          tone !== "neutral" && {
            color:
              tone === "success"
                ? "#16532e"
                : tone === "retry"
                  ? "#84351f"
                  : "#51368b",
          },
        ]}
      >
        {tone === "success" ? "✓ " : tone === "retry" ? "↻ " : ""}
        {label}
      </Text>
    </Pressable>
  );
}
export const s = StyleSheet.create({
  page: { padding: 20, paddingBottom: 48 },
  content: { width: "100%", maxWidth: 740, alignSelf: "center", gap: 18 },
  title: { color: "#124e45", fontSize: 30, fontWeight: "800" },
  body: { color: "#294d47", fontSize: 18, lineHeight: 28 },
  card: {
    padding: 22,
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
    padding: 16,
    minHeight: 52,
    justifyContent: "center",
    borderRadius: 16,
  },
  buttonText: {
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
