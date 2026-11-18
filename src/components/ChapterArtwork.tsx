import { Image, View } from "react-native";
import { worldArt, type WorldArtKind } from "../game/artwork";

/** Separate artwork from readable lesson text and answer controls. Never crop clues. */
export function ChapterArtwork({ mission, kind, label, compact = false }: {
  mission: string; kind: WorldArtKind; label: string; compact?: boolean;
}) {
  const source = worldArt(mission, kind);
  if (!source) return null;
  return <View style={{ width: "100%", alignItems: "center" }}>
    <Image source={source} resizeMode="contain" accessible accessibilityLabel={label}
      style={{ width: "100%", maxWidth: 480, height: compact ? 130 : 200, borderRadius: kind === "background" ? 16 : 0 }} />
  </View>;
}
