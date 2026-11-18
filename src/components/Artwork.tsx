import { Image, type ImageSourcePropType } from "react-native";

/** Labels belong to the surrounding control unless the illustration adds meaning. */
export function Artwork({ source, size = 48, label }: {
  source: ImageSourcePropType;
  size?: number;
  label?: string;
}) {
  return <Image source={source} resizeMode="contain"
    style={{ width: size, height: size, flexShrink: 0 }}
    accessible={!!label} accessibilityLabel={label}
    accessibilityElementsHidden={!label} importantForAccessibility={label ? "auto" : "no"} />;
}
