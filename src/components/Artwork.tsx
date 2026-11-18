import { Image, type ImageSourcePropType } from "react-native";

/** Labels belong to the surrounding control unless the illustration adds meaning. */
export function Artwork({ source, size = 48, label, width = size, height = size, tint }: {
  source: ImageSourcePropType;
  size?: number;
  label?: string;
  width?: number;
  height?: number;
  tint?: string;
}) {
  return <Image source={source} resizeMode="contain"
    style={{ width, height, maxWidth: "100%", flexShrink: 0, tintColor: tint }}
    accessible={!!label} accessibilityLabel={label}
    accessibilityElementsHidden={!label} importantForAccessibility={label ? "auto" : "no"} />;
}

