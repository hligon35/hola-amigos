import { Text, View } from "react-native";
import { router } from "expo-router";
import { Action, Body, Card, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { artwork, navigation } from "../game/artwork";
import { colors, layout } from "../components/theme";

export default function Intro() {
  return <Screen>
    <View style={{ alignItems: "center", gap: 12, paddingVertical: 8 }}>
      <Artwork source={artwork.welcome} width={220} height={238} />
      <Text style={layout.eyebrow}>WELCOME TO HOLAVERSE</Text>
      <Artwork source={artwork.wordmark} width={220} height={60} />
      <Text accessibilityRole="header" style={[layout.heading, { fontSize: 32, lineHeight: 38, textAlign: "center" }]}>Little words.{"\n"}Big adventures.</Text>
      <Text style={[layout.subtitle, { textAlign: "center", maxWidth: 380 }]}>Learn Spanish, rescue new friends and build a world of your own.</Text>
    </View>
    <Action label="Choose your explorer" icon="arrow-forward" onPress={() => router.push("/explorers")} />
    <Card color={colors.mint}>
      {[
        { source: navigation.explore, title: "Explore together", text: "Follow three worlds of Spanish adventures." },
        { source: navigation.school, title: "Grow a little every day", text: "Practice, earn shells and unlock your next world." },
        { source: navigation.pets, title: "Bring your friends home", text: "Care for rescued pets in your cozy sanctuary." },
      ].map((feature) => <View key={feature.title} style={layout.row}>
        <Artwork source={feature.source} size={46} /><View style={layout.grow}>
          <Text style={[layout.section, { fontSize: 16 }]}>{feature.title}</Text><Text style={layout.small}>{feature.text}</Text>
        </View>
      </View>)}
    </Card>
    <Body>Everyone gets their own character, progress and discoveries.</Body>
  </Screen>;
}
