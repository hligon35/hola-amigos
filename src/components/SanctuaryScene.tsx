import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { artwork, bedArt, decorations, outfitArt } from "../game/artwork";
import { Artwork } from "./Artwork";
import { MaterialIcons } from "@expo/vector-icons";
import { Mascot } from "./Playful";
import type { Player } from "../game/model";
import { getMission, items } from "../game/content";
export const petKind = (mission: string): "puppy" | "kitten" | "axolotl" => {
  const pet = getMission(mission)?.pet.toLowerCase() ?? "puppy";
  return pet.includes("kitten")
    ? "kitten"
    : pet.includes("axolotl")
      ? "axolotl"
      : "puppy";
};
export function SanctuaryScene({
  player,
  selected,
  onSelect,
  onDecorate,
}: {
  player: Player;
  selected: string;
  onSelect: (id: string) => void;
  onDecorate: () => void;
}) {
  const pet = player.pets.find((p) => p.mission === selected);
  const decoration = items.find((i) => i.id === player.decoration);
  return (
    <View
      style={{
        borderRadius: 30,
        borderWidth: 2,
        borderColor: "#b7ded0",
        backgroundColor: "#e7f4ef",
        padding: 12,
        gap: 20,
      }}
    >
      <View
        style={{
          backgroundColor: "#d3ecf5",
          overflow: "hidden",
          padding: 12,
          borderRadius: 20,
          gap: 12,
        }}
      >
        <View pointerEvents="none" accessible={false}
          style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 16, overflow: "hidden" }}>
          <Image source={artwork.sky} resizeMode="cover" style={StyleSheet.absoluteFill} />
          <Image source={artwork.ground} resizeMode="cover" style={StyleSheet.absoluteFill} />
          <Image source={artwork.house} resizeMode="contain"
            style={{ position: "absolute", width: "48%", height: "72%", left: "26%", bottom: "10%" }} />
          {decoration && decorations[decoration.id] && (
            <Image source={decorations[decoration.id]} resizeMode="contain"
              style={{ position: "absolute", width: "24%", height: "44%", left: "2%", bottom: "8%" }} />
          )}
          <Image source={artwork.foreground} resizeMode="cover" style={StyleSheet.absoluteFill} />
        </View>
        <Text style={{ fontSize: 20, fontWeight: "800", color: "#22546a" }}>
          Home, sweet sanctuary
        </Text>
        <Text style={{ color: "#43616b", fontSize: 16 }}>
          Choose a friend to play together
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
          }}
        >
          {player.pets.map((p) => (
            <Pressable
              key={p.mission}
              accessibilityRole="button"
              accessibilityLabel={`Select ${p.name}`}
              accessibilityState={{ selected: p.mission === selected }}
              onPress={() => onSelect(p.mission)}
              style={{
                flexBasis: 100,
                flexGrow: 1,
                maxWidth: 140,
                padding: 12,
                borderRadius: 24,
                backgroundColor:
                  p.mission === selected ? "#fff3cb" : "#ffffffaa",
                borderWidth: 2,
                borderColor: p.mission === selected ? "#b77b12" : "transparent",
                gap: 8,
              }}
            >
              <Mascot small kind={petKind(p.mission)} mission={p.mission} />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "800",
                  color: "#3b3656",
                  textAlign: "center",
                }}
              >
                {p.name}
              </Text>
            </Pressable>
          ))}
        </View>
        {!player.pets.length && (
          <View style={{ alignItems: "center", gap: 6 }}>
            <Artwork source={artwork.emptyPet} size={96} />
            <Text style={{ fontSize: 18, color: "#33596a" }}>
              Your first friend is waiting at the dock.
            </Text>
          </View>
        )}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {[
          { label: "Bed slot", value: pet?.bed ?? "Rescue a pet first", art: pet && bedArt(pet.bed) },
          {
            label: "Outfit slot",
            value:
              items.find((i) => i.id === pet?.outfit)?.name ??
              "Ready for an outfit",
            art: pet && outfitArt(pet.mission, pet.outfit),
          },
        ].map((x) => (
          <View
            key={x.label}
            style={{
              flex: 1,
              minWidth: 100,
              padding: 12,
              borderRadius: 16,
              backgroundColor: "#fff8e4",
              gap: 6,
            }}
          >
            <Text style={{ fontWeight: "800", color: "#7b5a17" }}>
              {x.label}
            </Text>
            {x.art && <Artwork source={x.art} size={56} />}
            <Text style={{ color: "#5e533b" }}>{x.value}</Text>
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open decoration slot"
          onPress={onDecorate}
          style={{
            flex: 1,
            minWidth: 100,
            padding: 12,
            borderRadius: 16,
            backgroundColor: "#eee4fa",
            gap: 6,
          }}
        >
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 }}>
            <Text style={{ fontWeight: "800", color: "#614586" }}>
              Decor slot
            </Text>
            <MaterialIcons name="add-circle" size={18} color="#614586" />
          </View>
          <Text style={{ color: "#614586" }}>
            {decoration?.name ?? "Choose a decoration"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

