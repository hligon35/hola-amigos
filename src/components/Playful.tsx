import { Artwork } from "./Artwork";
import { artwork, characterArt, companionIdentity, type Pose } from "../game/artwork";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useFeedback } from "./FeedbackProvider";
import { Glyph } from "./Glyph";
export function Enter({ children }: { children: ReactNode }) {
  const { reduced } = useFeedback();
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    value.setValue(reduced ? 1 : 0);
    if (reduced) return;
    const a = Animated.timing(value, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [value, reduced]);
  return (
    <Animated.View
      style={{
        gap: 14,
        opacity: value,
        transform: [
          {
            translateY: value.interpolate({
              inputRange: [0, 1],
              outputRange: [10, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function Reaction({
  children,
  result,
  attempt,
}: {
  children: ReactNode;
  result: "success" | "retry" | null;
  attempt: number;
}) {
  const { reduced } = useFeedback();
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    value.stopAnimation();
    value.setValue(0);
    if (reduced || !result) return;
    const a = Animated.timing(value, {
      toValue: 1,
      duration: result === "success" ? 380 : 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [value, result, attempt, reduced]);
  return (
    <Animated.View
      style={{
        gap: 14,
        transform: [
          {
            scale:
              result === "success"
                ? value.interpolate({
                    inputRange: [0, 0.45, 1],
                    outputRange: [1, 1.025, 1],
                  })
                : 1,
          },
          {
            translateX:
              result === "retry"
                ? value.interpolate({
                    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
                    outputRange: [0, -5, 5, -3, 3, 0],
                  })
                : 0,
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
export function Burst({ seed = 0 }: { seed?: number }) {
  const { reduced } = useFeedback();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    v.setValue(0);
    if (reduced) return;
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [v, seed, reduced]);
  if (reduced)
    return (
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 6 }}>
        {[0, 1, 2].map((i) => (
          <Glyph key={i} name="star" size={28} color="#8b5b00" />
        ))}
      </View>
    );
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: 48, alignItems: "center", justifyContent: "center" }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <Animated.Text
          key={i}
          style={{
            position: "absolute",
            color: ["#ab79db", "#f0a528", "#21a38c"][i % 3],
            fontSize: 20,
            opacity: v.interpolate({
              inputRange: [0, 0.2, 1],
              outputRange: [0, 1, 0],
            }),
            transform: [
              {
                translateX: v.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, (i - 4) * 24],
                }),
              },
              {
                translateY: v.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, -15 - Math.abs(i - 4) * 4],
                }),
              },
              {
                rotate: v.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", `${(i - 4) * 25}deg`],
                }),
              },
            ],
          }}
        >
          <MaterialIcons name="auto-awesome" size={20} color={["#ab79db", "#f0a528", "#21a38c"][i % 3]} />
        </Animated.Text>
      ))}
    </View>
  );
}
export function Progress({
  value,
  total,
  label,
  color = "#7353c1",
  compact = false,
}: {
  value: number;
  total: number;
  label: string;
  color?: string;
  compact?: boolean;
}) {
  const { reduced } = useFeedback();
  const fraction = Math.min(1, Math.max(0, value / Math.max(1, total)));
  const [v] = useState(() => new Animated.Value(fraction));
  useEffect(() => {
    const a = Animated.timing(v, {
      toValue: fraction,
      duration: reduced ? 0 : 350,
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [v, fraction, reduced]);
  return (
    <View
      style={{ gap: compact ? 4 : 8 }}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 0,
        max: total,
        now: Math.min(value, total),
        text: `${value} of ${total}`,
      }}
    >
      {compact ? <View style={p.progressHeading}>
        <Text style={[p.small, p.progressLabel]}>{label}</Text>
        <Text style={p.small}>{value} / {total}</Text>
      </View> : <Text style={p.small}>{label} · {value}/{total}</Text>}
      <View style={[p.track, compact && p.compactTrack]}>
        <Animated.View
          style={{
            height: compact ? 7 : 12,
            borderRadius: 10,
            backgroundColor: color,
            width: v.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          }}
        />
      </View>
    </View>
  );
}
export function Mascot({
  kind = "axolotl",
  mood = "happy",
  small = false,
  mission,
  companion,
}: {
  kind?: "axolotl" | "puppy" | "kitten" | "keeper";
  mood?: Pose;
  mission?: string;
  companion?: string;
  small?: boolean;
}) {
  const { reduced } = useFeedback();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    v.setValue(0);
    if (reduced) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
      { iterations: 2 },
    );
    a.start();
    return () => a.stop();
  }, [v, mood, reduced]);
  const identity = kind === "keeper" ? "keeper" : mission ?? (kind === "axolotl" ? companionIdentity(companion) : "");
  const source = characterArt(identity, mood);
  const color =
    kind === "axolotl"
      ? "#d8b4ef"
      : kind === "puppy"
        ? "#f4cd8b"
        : kind === "kitten"
          ? "#f5b8c5"
          : "#9dd8d1";
  return (
    <Animated.View
      accessible
      accessibilityLabel={`${mission ?? (kind === "axolotl" ? companion ?? "Coral axolotl" : kind)}, ${mood}`}
      style={{
        width: small ? 72 : 144,
        height: small ? 72 : 144,
        alignSelf: "center",
        transform: [
          {
            translateY: v.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -5],
            }),
          },
        ],
      }}
    >
      {source ? <Artwork source={source} size={small ? 72 : 144} /> : (
      <View
        style={{
          flex: 1,
          backgroundColor: color,
          borderRadius: small ? 26 : 36,
          borderWidth: 3,
          borderColor: "#ffffff",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontSize: small ? 22 : 30,
            color: "#333252",
            fontWeight: "800",
          }}
        >
          {mood === "thinking" ? "• •" : mood === "celebrate" ? "^ ^" : "• ◡ •"}
        </Text>
        <View
          style={{
            position: "absolute",
            top: -5,
            left: 5,
            width: 18,
            height: 20,
            borderRadius: kind === "puppy" ? 12 : 4,
            backgroundColor: color,
            transform: [{ rotate: "-25deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            top: -5,
            right: 5,
            width: 18,
            height: 20,
            borderRadius: kind === "puppy" ? 12 : 4,
            backgroundColor: color,
            transform: [{ rotate: "25deg" }],
          }}
        />
      </View>
      )}
    </Animated.View>
  );
}
export function FeedbackPanel({
  success,
  children,
}: {
  success: boolean;
  children: ReactNode;
}) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        p.feedback,
        {
          backgroundColor: success ? "#e2f6e8" : "#fff0e9",
          borderColor: success ? "#21804b" : "#c06043",
        },
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Glyph
          name={success ? "check-circle" : "refresh"}
          size={26}
          color={success ? "#16532e" : "#8a3924"}
        />
        <Text
          style={{
            flexShrink: 1,
            color: success ? "#16532e" : "#8a3924",
            fontWeight: "800",
            fontSize: 21,
          }}
        >
          {success ? "¡Muy bien!" : "Let’s try again"}
        </Text>
      </View>
      {children}
    </View>
  );
}
export function Wallet({ coins, insideShell = false }: { coins: number; insideShell?: boolean }) {
  const { reduced } = useFeedback();
  const [v] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced) return;
    const a = Animated.sequence([
      Animated.timing(v, {
        toValue: 1.12,
        duration: 130,
        useNativeDriver: true,
      }),
      Animated.spring(v, { toValue: 1, useNativeDriver: true }),
    ]);
    a.start();
    return () => a.stop();
  }, [coins, v, reduced]);
  if (insideShell) {
    const count = String(coins);
    const size = Math.max(80, 44 + count.length * 7);
    const fontSize = Math.min(20, Math.floor(size * 0.9 / count.length));
    return (
      <Animated.View style={[p.shellBalance, { transform: [{ scale: v }] }]}>
        <Artwork source={artwork.shell} size={size} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, p.shellCountOverlay]}>
          <Text accessible accessibilityLabel={`${coins} shells`} numberOfLines={1} maxFontSizeMultiplier={1}
            style={[p.shellCount, { fontSize }]}>
            {count}
          </Text>
        </View>
      </Animated.View>
    );
  }
  return (
    <Animated.View
      style={{
        alignSelf: "flex-start",
        transform: [{ scale: v }],
        backgroundColor: "#fff1c7",
        borderRadius: 18,
        paddingVertical: 9,
        paddingHorizontal: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Artwork source={artwork.shell} size={30} />
        <Text style={{ fontSize: 19, color: "#70500d", fontWeight: "800" }}>
          {coins} shells
        </Text>
      </View>
    </Animated.View>
  );
}
const p = StyleSheet.create({
  shellBalance: { flexShrink: 0 },
  shellCountOverlay: { alignItems: "center", justifyContent: "center" },
  shellCount: { color: "#35122b", fontWeight: "900", textAlign: "center" },
  small: { fontSize: 15, fontWeight: "700", color: "#4a426a" },
  progressHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  progressLabel: { flexShrink: 1 },
  compactTrack: { height: 7 },
  track: {
    height: 12,
    borderRadius: 10,
    backgroundColor: "#e6e0f3",
    overflow: "hidden",
  },
  feedback: { borderWidth: 2, borderRadius: 18, padding: 16, gap: 10 },
});
