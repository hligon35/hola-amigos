import { Text, View, useWindowDimensions } from "react-native";
import { Redirect, router } from "expo-router";
import { Action, Body, Card, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { artwork, navigation } from "../game/artwork";
import { explorerDestination, resumeExplorer } from "../game/navigation";
import { useGame } from "../game/store";
import { colors, layout } from "../components/theme";

export default function Intro() {
  const { width, height } = useWindowDimensions();
  const { save, ready } = useGame();
  if (!ready) return <Screen><Body>Loading your adventure…</Body></Screen>;
  const explorer = resumeExplorer(save);
  if (explorer) return <Redirect href={explorerDestination(explorer)} />;
  const mobile = width < 768;
  // Phones scale the hero and feature rows by viewport height so the landing fits without scrolling.
  const compact = mobile ? Math.max(0.6, Math.min(1, (height - 320) / 540)) : 1;
  const hero = Math.round(220 * compact);
  return <Screen fit={mobile}>
    <View style={{ alignItems: "center", gap: mobile ? 8 : 12, paddingVertical: mobile ? 0 : 8 }}>
      <Artwork source={artwork.welcome} width={hero} height={Math.round(hero * 238 / 220)} />
      <Artwork source={artwork.wordmark} width={Math.round(220 * compact)} height={Math.round(60 * compact)} />
      <Text accessibilityRole="header" style={[layout.heading, mobile ? { fontSize: 25, lineHeight: 30, textAlign: "center" } : { fontSize: 32, lineHeight: 38, textAlign: "center" }]}>Little words.{"\n"}Big adventures.</Text>
      <Text style={[layout.subtitle, { textAlign: "center", maxWidth: 380 }]}>Learn Spanish, rescue new friends and build a world of your own.</Text>
    </View>
    <Action label="Begin your learning journey" icon="arrow-forward" onPress={() => router.push("/characters")} />
    <Card color={colors.mint}>
      {[
        { source: navigation.explore, title: "Explore together", text: "Follow three worlds of Spanish adventures." },
        { source: navigation.school, title: "Grow a little every day", text: "Practice, earn shells and unlock your next world." },
        { source: navigation.pets, title: "Bring your friends home", text: "Care for rescued pets in your cozy sanctuary." },
      ].map((feature) => <View key={feature.title} style={layout.row}>
        <Artwork source={feature.source} size={mobile ? 36 : 46} /><View style={layout.grow}>
          <Text style={[layout.section, { fontSize: 16 }]}>{feature.title}</Text><Text style={layout.small}>{feature.text}</Text>
        </View>
      </View>)}
    </Card>
    {!mobile && <Body>Everyone gets their own character, progress and discoveries.</Body>}
  </Screen>;
}
