import type { ReactNode } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFeedback } from "./FeedbackProvider";
import { colors, layout } from "./theme";

export function Sheet({ visible, title, onClose, children }: {
  visible: boolean; title: string; onClose: () => void; children: ReactNode;
}) {
  const { reduced } = useFeedback();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType={reduced ? "none" : "slide"} onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.overlay, { paddingTop: Math.max(insets.top + 12, 24), paddingLeft: Math.max(insets.left, 10), paddingRight: Math.max(insets.right, 10) }]}>
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <View accessibilityViewIsModal role="dialog" aria-label={title}
          style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={[layout.spread, { padding: 18, paddingBottom: 12 }]}>
            <Text accessibilityRole="header" style={[layout.section, layout.grow]}>{title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close panel" onPress={onClose} style={styles.close}>
              <MaterialIcons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 12, gap: 14 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "#172e2a77", justifyContent: "flex-end", alignItems: "center", paddingHorizontal: 10, paddingTop: 48 },
  panel: { width: "100%", maxWidth: 560, maxHeight: "100%", flexShrink: 1, backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  close: { width: 44, height: 44, borderRadius: 24, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
});

