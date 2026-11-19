import { Artwork } from "./Artwork";
import { glyphArt, navigation } from "../game/artwork";
import type { ImageSourcePropType } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { Enter } from "./Playful";
import { useEffect, useRef, type ComponentRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppShell } from "./AppShell";
import { colors } from "./theme";
import { useGame } from "../game/store";
export function Screen({ children, resetKey, fit = false, immersive = false }: {
  children: ReactNode; resetKey?: string | number; fit?: boolean; immersive?: boolean;
}) {
  const { error, retry, ready } = useGame();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    if (resetKey !== undefined) scroll.current?.scrollTo({ y: 0, animated: false });
  }, [resetKey]);
  const errorCard = !!error && (
    <Card>
      <Text accessibilityRole="alert">{error}</Text>
      <Action
        label={ready ? "Retry save" : "Retry loading"}
        onPress={retry}
      />
    </Card>
  );
  return (
    <AppShell immersive={immersive}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={immersive ? s.pageImmersive : [s.page, fit && s.pageFit]}
          alwaysBounceVertical={!immersive}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {immersive ? <View style={s.contentImmersive}>{errorCard}{children}</View> : <View style={[s.content, fit && s.contentFit]}>
            {errorCard}
            <Enter>{children}</Enter>
          </View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppShell>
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
  // Navigation art first, then the matching sticker glyph from the UI icon sheet.
  const art = artwork ?? (icon && navigation[icon]) ?? glyphArt(glyph);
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
        {art ? <Artwork source={art} size={32} /> : !!glyph && <MaterialIcons name={glyph} size={22} color={textColor} />}
        <Text style={[s.buttonText, { color: textColor }]}>{label}</Text>
      </View>
    </Pressable>
  );
}
export const s = StyleSheet.create({
  page: { padding: 18, paddingBottom: 104 },
  // Fit mode keeps a screen inside the viewport; the ScrollView still rescues very short displays.
  pageFit: { flexGrow: 1, paddingBottom: 18 },
  content: { width: "100%", maxWidth: 740, alignSelf: "center", gap: 14 },
  contentFit: { flex: 1, justifyContent: "space-evenly" },
  // Immersive scenes are full-bleed; the ScrollView only engages when content outgrows the viewport.
  pageImmersive: { flexGrow: 1 },
  contentImmersive: { flex: 1, width: "100%", maxWidth: 740, alignSelf: "center" },
  title: { color: colors.ink, fontSize: 21, lineHeight: 28, fontWeight: "800" },
  body: { color: colors.ink, fontSize: 15, lineHeight: 23 },
  card: {
    padding: 16,
    borderRadius: 23,
    backgroundColor: "#fff",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  button: {
    minWidth: 0,
    maxWidth: "100%",
    backgroundColor: "#7353c1",
    borderWidth: 2,
    borderColor: "transparent",
    borderBottomWidth: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 48,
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
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  secondary: { backgroundColor: "#eee7fa" },
  input: {
    minWidth: 0,
    maxWidth: "100%",
    backgroundColor: "#fff",
    borderColor: "#6d9488",
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    fontSize: 16,
    color: "#163f37",
  },
  backupInput: { minHeight: 100, maxHeight: 180, textAlignVertical: "top" },
});

