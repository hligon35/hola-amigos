import { StyleSheet } from "react-native";

export const colors = {
  paper: "#faf8f3", ink: "#243d39", muted: "#65756b", line: "#e3e5da",
  purple: "#7253bc", purpleDark: "#563497", lavender: "#eee7fa",
  mint: "#e3f3e9", cream: "#fff0c9", white: "#ffffff",
};

export const layout = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  spread: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  stack: { gap: 14 },
  eyebrow: { fontSize: 11, fontWeight: "800", letterSpacing: 1.1, color: colors.muted },
  heading: { fontSize: 27, lineHeight: 33, fontWeight: "800", letterSpacing: -0.7, color: colors.ink },
  subtitle: { fontSize: 13, lineHeight: 20, color: colors.muted },
  small: { fontSize: 12, lineHeight: 18, color: colors.muted },
  section: { fontSize: 18, lineHeight: 24, fontWeight: "800", color: colors.ink },
});
