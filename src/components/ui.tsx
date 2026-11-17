import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGame } from "../game/store";
export function Screen({ children }: { children: ReactNode }) {
  const { error, retry, ready } = useGame();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#eff9f6" }}>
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
          {children}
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
export function Card({ children }: { children: ReactNode }) {
  return <View style={s.card}>{children}</View>;
}
export function Action({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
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
        (disabled || pressed) && { opacity: 0.5 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: "#14574a" }]}>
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
    backgroundColor: "#166b58",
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
  secondary: { backgroundColor: "#e4f3ec" },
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
