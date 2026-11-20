import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { characterArt, companionIdentity, storyIcons } from "../game/artwork";
import { Artwork } from "./Artwork";
import { Sheet } from "./Sheet";
import { ButtonRow } from "./SettingsRow";
import { colors } from "./theme";
import { Glyph } from "./Glyph";

export function FloatingCompanion({ companion, hint }: {
  companion: string; hint: { text: string; used: boolean; onHint: () => void };
}) {
  const [open, setOpen] = useState(false);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`Ask ${companion} for a hint`}
      accessibilityState={{ expanded: open }} onPress={() => setOpen(true)}
      style={({ pressed }) => [styles.bubble, pressed && { opacity: 0.8 }]}>
      <Artwork source={characterArt(companionIdentity(companion), "happy")!} size={56} />
      <View style={styles.help}><Glyph name="help-outline" size={18} /></View>
    </Pressable>
    <Sheet visible={open} title={`${companion.split(" ")[0]}’s hint`} onClose={() => setOpen(false)}>
      {hint.used
        ? <Text accessibilityLiveRegion="polite" style={styles.hint}>{hint.text}</Text>
        : <ButtonRow label="Give me a hint" artwork={storyIcons.hintClue}
            description="This answer will count as assisted." onPress={hint.onHint} />}
    </Sheet>
  </>;
}

const styles = StyleSheet.create({
  bubble: { width: 66, height: 66, alignItems: "center", justifyContent: "center", borderRadius: 33, backgroundColor: colors.lavender, borderWidth: 2, borderColor: colors.white, boxShadow: "0 3px 12px #243d3930" },
  help: { position: "absolute", right: -1, bottom: -1, width: 25, height: 25, borderRadius: 14, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  hint: { fontSize: 17, lineHeight: 25, color: colors.purpleDark, backgroundColor: colors.lavender, borderRadius: 16, padding: 14 },
});
