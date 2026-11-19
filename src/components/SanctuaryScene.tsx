import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { artwork, bedArt, characterArt, decorations, outfitArt, petIdentity, shopArt } from "../game/artwork";
import { Artwork } from "./Artwork";
import { MaterialIcons } from "@expo/vector-icons";
import { Mascot } from "./Playful";
import { activeCareRequest, careQuestions, type Player } from "../game/model";
import { getMission, items } from "../game/content";
import { CareBadge } from "./CareBadge";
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
  const decorArt = decoration && decorations[decoration.id];
  const bed = pet && bedArt(pet.bed);
  const identity = pet && petIdentity(pet.mission);
  const petArt = identity && characterArt(identity, "neutral");
  const outfit = petArt && pet && outfitArt(pet.mission, pet.outfit);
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
        <View pointerEvents="none" accessible accessibilityRole="image"
          accessibilityLabel={pet ? `${pet.name}’s sanctuary with ${pet.bed}${decoration ? ` and ${decoration.name}` : ""}` : "Sanctuary courtyard"}
          style={styles.scene}>
          <Image source={artwork.sky} resizeMode="stretch" style={[styles.layer, styles.sky]} />
          <Image source={artwork.ground} resizeMode="stretch" style={styles.layer} />
          <Image source={artwork.house} resizeMode="contain" style={styles.house} />
          {decorArt && <Image source={decorArt} resizeMode="contain" style={styles.decoration} />}
          {bed && <Image source={bed} resizeMode="contain" style={styles.bed} />}
          {petArt && <Image source={petArt} resizeMode="contain" style={styles.pet} />}
          {outfit && <Image source={outfit} resizeMode="contain" style={styles.pet} />}
          <Image source={artwork.foreground} resizeMode="stretch" style={styles.layer} />
        </View>
        {player.pets.length > 0 && <Text style={{ color: "#43616b", fontSize: 15 }}>
          Choose a friend to play together
        </Text>}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
          }}
        >
          {player.pets.map((p) => {
            const need = activeCareRequest(p)?.need;
            return (
            <Pressable
              key={p.mission}
              accessibilityRole="button"
              accessibilityLabel={`Select ${p.name}${need ? `, ${careQuestions[need].label} requested` : ""}`}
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
              {need && <View style={{ position: "absolute", right: 7, top: 7 }}><CareBadge /></View>}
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
            );
          })}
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
            art: pet && shopArt(pet.outfit),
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
          {decorArt && <Artwork source={decorArt} size={56} />}
          <Text style={{ color: "#614586" }}>
            {decoration?.name ?? "Choose a decoration"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { width: "100%", aspectRatio: 4 / 3, backgroundColor: "#d6ebdf", borderRadius: 16, overflow: "hidden" },
  // Absolute offsets alone leave native images at their intrinsic size.
  layer: { position: "absolute", width: "100%", height: "100%", top: 0, left: 0 },
  sky: { top: "-11%", height: "111%" },
  house: { position: "absolute", width: "39%", height: "52%", left: "30.5%", top: "19.3%" },
  decoration: { position: "absolute", width: "26%", height: "35%", left: "64.25%", top: "36.7%" },
  bed: { position: "absolute", width: "27%", height: "27%", left: "33.5%", top: "67.7%" },
  pet: { position: "absolute", width: "28.75%", height: "38.33%", left: "52.25%", top: "57.67%" },
});
