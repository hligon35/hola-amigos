import { Artwork } from "./Artwork";
import { artwork, badgeArtwork } from "../game/artwork";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGame } from "../game/store";
import { difficulties } from "../game/difficulties";
import { badges } from "../game/model";
import { Burst, Enter } from "./Playful";
import { useFeedback } from "./FeedbackProvider";
export function RewardLayer() {
  const { save, ready } = useGame();
  const { signal, reduced } = useFeedback();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [notice, setNotice] = useState<{
    id: number;
    text: string;
    badge: string;
  } | null>(null);
  const previous = useRef<typeof save | null>(null);
  const signalRef = useRef(signal);
  useEffect(() => {
    signalRef.current = signal;
  }, [signal]);
  useEffect(() => {
    if (!ready) return;
    const old = previous.current;
    previous.current = save;
    if (!old) return;
    const rewards = save.players.flatMap((p) => {
      const before = old.players.find((x) => x.id === p.id);
      if (!before) return [];
      const gain = p.coins - before.coins;
      const unlocked = difficulties.find(
        (d) =>
          p.unlockedDifficulties.includes(d.id) &&
          !before.unlockedDifficulties.includes(d.id),
      );
      const earned = [
        unlocked ? `${unlocked.label} unlocked!` : "",
        ...badges(p).filter((b) => !badges(before).includes(b)),
      ].filter(Boolean);
      return gain > 0 || earned.length
        ? [{ name: p.name, gain, badge: earned[0] ?? "" }]
        : [];
    });
    if (!rewards.length) return;
    const first = rewards[0];
    const text =
      rewards.length > 1
        ? "Team reward collected!"
        : first.gain > 0
          ? `+${first.gain} shells for ${first.name}!`
          : `${first.name} earned a badge!`;
    const start = setTimeout(() => {
      setNotice({ id: Date.now(), text, badge: first.badge });
      signalRef.current("reward");
    }, 0);
    return () => clearTimeout(start);
  }, [save, ready]);
  useEffect(() => {
    if (!notice) return;
    const end = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(end);
  }, [notice]);
  if (!notice) return null;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: insets.top + 70,
        left: 16,
        right: 16,
        zIndex: 100,
        alignItems: "center",
      }}
    >
      <View
        style={{
          maxWidth: 520,
          width: "100%",
          backgroundColor: "#fff3cb",
          borderRadius: 24,
          padding: 14,
          borderColor: "#d39a20",
          borderWidth: 2,
        }}
      >
        <Enter>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Artwork source={artwork.reward} size={48} />
            <Text
              accessibilityLiveRegion="polite"
              style={{
                textAlign: "center",
                fontWeight: "800",
                fontSize: 22,
                color: "#67480b",
                flex: 1,
                minWidth: 0,
              }}
            >
              {notice.text}
            </Text>
          </View>
          {!!notice.badge && (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 6,
              }}
            >
              {badgeArtwork[notice.badge] ? <Artwork source={badgeArtwork[notice.badge]} size={32} /> : <MaterialIcons name="military-tech" size={22} color="#67480b" />}
              <Text style={{ fontSize: 18, color: "#67480b", flexShrink: 1 }}>
                {notice.badge}
              </Text>
            </View>
          )}
          {height >= 600 && <>
            <ShellFlight key={notice.id} reduced={reduced} />
            <Burst key={notice.id} seed={notice.id} />
          </>}
        </Enter>
      </View>
    </View>
  );
}
function ShellFlight({ reduced }: { reduced: boolean }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return;
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 850,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [v, reduced]);
  return (
    <View style={{ height: 24, alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            opacity: reduced
              ? 1
              : v.interpolate({
                  inputRange: [0, 0.2, 0.85, 1],
                  outputRange: [0, 1, 1, 0],
                }),
            transform: [
              {
                translateX: reduced
                  ? (i - 1) * 25
                  : v.interpolate({
                      inputRange: [0, 1],
                      outputRange: [(i - 1) * 25, 120],
                    }),
              },
              {
                translateY: reduced
                  ? 0
                  : v.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [14, -14, -32],
                    }),
              },
            ],
          }}
        >
          <Artwork source={artwork.shell} size={28} />
        </Animated.View>
      ))}
    </View>
  );
}

