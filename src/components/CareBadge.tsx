import { StyleSheet, Text, View } from "react-native";

/** The parent button announces what needs care. */
export function CareBadge({ count }: { count?: number }) {
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.badge}>
    <Text allowFontScaling={false} style={styles.text}>{count ?? "!"}</Text>
  </View>;
}

const styles = StyleSheet.create({
  badge: { minWidth: 19, height: 19, paddingHorizontal: 3, paddingBottom: 1, borderRadius: 10,
    borderWidth: 1.5, borderColor: "#fff", backgroundColor: "#a63550", alignItems: "center", justifyContent: "center" },
  text: { color: "#fff", fontSize: 10, fontWeight: "900", lineHeight: 12 },
});
