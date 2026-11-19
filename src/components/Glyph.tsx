import { MaterialIcons } from "@expo/vector-icons";
import { Artwork } from "./Artwork";
import { glyphArt } from "../game/artwork";

export type GlyphName = keyof typeof MaterialIcons.glyphMap;

/** Game sticker icon when the icon sheet has one, otherwise the vector icon. Decorative unless labelled. */
export function Glyph({ name, size, color, label }: {
  name: GlyphName; size: number; color?: string; label?: string;
}) {
  const art = glyphArt(name);
  // Stickers carry their own outline, so they read best slightly larger than the vector glyph they replace.
  return art ? <Artwork source={art} size={Math.round(size * 1.25)} label={label} />
    : <MaterialIcons name={name} size={size} color={color} accessibilityLabel={label} />;
}
