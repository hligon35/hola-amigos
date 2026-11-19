import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Action, Body, Card, Screen } from "../components/ui";
import { Artwork } from "../components/Artwork";
import { ActivityCard, PageHeading, SectionHeading } from "../components/CompactCards";
import { colors, layout } from "../components/theme";
import { activityIcons, characterArt, companionIdentity, navigation } from "../game/artwork";
import { dueQuestions, skillKey } from "../game/model";
import { missions } from "../game/content";
import { useGame } from "../game/store";

export default function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, ready } = useGame();
  const p = player(id);
  if (!ready || !p) return <Screen><Body>{ready ? "Choose an explorer first." : "Loading your playground…"}</Body>
    {ready && <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />}</Screen>;
  const due = dueQuestions(p).length;
  const learned = missions.flatMap((m) => m.challenges.filter((q) => p.skills[skillKey(m.id, q.id)]?.correct > 0)).length;
  return <Screen>
    <PageHeading eyebrow="PRACTICE PLAYGROUND" title="Small games. Happy learning." subtitle="Pick a way to play. No timers. No lost lives." />
    <Card color={colors.lavender}><View style={layout.row}>
      <Artwork source={characterArt(companionIdentity(p.companion), "happy")!} size={83} />
      <View style={[layout.grow, { gap: 5 }]}><Text style={layout.section}>Let’s try it together!</Text><Text style={layout.small}>{learned ? `${learned} phrases explored. I’m right here if you need help.` : "Meet your first friend to discover words for the playground."}</Text></View>
    </View></Card>
    <SectionHeading title="Choose your game" />
    <ActivityCard title="Memory trail" subtitle={due ? `${due} phrases ready to revisit` : "Practice familiar words at your own pace"} source={navigation.school}
      onPress={() => router.push({ pathname: "/practice", params: { id } })} />
    <ActivityCard title="Word match & listening hunt" subtitle="Play with the phrases you’ve learned" source={activityIcons.wordMatch}
      onPress={() => router.push({ pathname: "/games", params: { id } })} />
    <ActivityCard title="Listen & discover" subtitle="Conversations with a read-along transcript" source={activityIcons.listenDiscover}
      onPress={() => router.push({ pathname: "/listening", params: { id } })} />
    <ActivityCard title="Say it out loud" subtitle="Your speaking studio, at your own pace" source={activityIcons.speakingStudio}
      onPress={() => router.push({ pathname: "/speaking", params: { id } })} />
    {!learned && <Action label="Start your first adventure" icon="arrow-forward" onPress={() => router.push({ pathname: "/explore", params: { id } })} />}
  </Screen>;
}

