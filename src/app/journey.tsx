import { View } from "react-native";
import { Artwork } from "../components/Artwork";
import { artwork, badgeArtwork, characterArt, companionIdentity } from "../game/artwork";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import {
  badges,
  claimDaily,
  companions,
  dayKey,
  dueQuestions,
} from "../game/model";
import { LearningProgress } from "../components/LearningProgress";
import { JourneyMap } from "../components/JourneyMap";
import { Wallet, Progress } from "../components/Playful";
import { Character } from "../components/Character";
export default function Journey() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const p = player(id);
  if (!ready)
    return (
      <Screen>
        <Body>Loading your adventure…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen>
        <Body>Choose an explorer first.</Body>
        <Action
          label="Choose explorer"
          icon="switch-account"
          onPress={() => router.replace("/")}
        />
      </Screen>
    );
  const due = dueQuestions(p).length;
  const today = p.activity[dayKey()]?.length ?? 0;
  return (
    <Screen>
      <Title>{p.name}’s adventure</Title>
      <Wallet coins={p.coins} />
      <Body>
        {p.companion} · {p.pets.length} friends rescued
      </Body>
      <Character event="welcome" companion={p.companion} />
      <Card>
        <Title>Your daily adventure</Title>
        <Progress
          value={today}
          total={save.settings.dailyGoal}
          label="Today’s quest"
        />
        <Action
          artwork={artwork.reward}
          label={
            p.dailyClaims.includes(dayKey())
              ? "Daily reward collected"
              : "Collect 10 shells"
          }
          disabled={
            today < save.settings.dailyGoal || p.dailyClaims.includes(dayKey())
          }
          onPress={() =>
            update((v) => ({
              ...v,
              players: v.players.map((x) =>
                x.id === id ? claimDaily(x, v.settings.dailyGoal) : x,
              ),
            }))
          }
        />
        <Action
          icon="school"
          label={
            due
              ? `Memory trail · ${due} ready to revisit`
              : "Practice your learned words"
          }
          secondary
          onPress={() => router.push({ pathname: "/practice", params: { id } })}
        />
      </Card>
      <LearningProgress player={p} />
      <Action
        label="The friendship map · story missions"
        icon="auto-stories"
        onPress={() => router.push({ pathname: "/adventure", params: { id } })}
      />
      <Action
        label="Speaking studio"
        icon="mic"
        secondary
        onPress={() => router.push({ pathname: "/speaking", params: { id } })}
      />
      <Action
        label="Conversation corner"
        icon="hearing"
        secondary
        onPress={() => router.push({ pathname: "/listening", params: { id } })}
      />
      <JourneyMap
        player={p}
        onOpen={(mission) =>
          router.push({ pathname: "/mission", params: { id, mission } })
        }
      />
      <Action
        label="Practice playground"
        icon="school"
        secondary
        onPress={() => router.push({ pathname: "/games", params: { id } })}
      />
      <Action
        label="Visit sanctuary"
        icon="pets"
        onPress={() => router.push({ pathname: "/sanctuary", params: { id } })}
      />
      <Card>
        <Title>Your badges</Title>
        {badges(p).length ? badges(p).map((badge) => (
          <View key={badge} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Artwork source={badgeArtwork[badge]} size={52} />
            <View style={{ flex: 1 }}><Body>{badge}</Body></View>
          </View>
        )) : <Body>Your first badge is waiting at the dock.</Body>}
      </Card>
      <Card>
        <Title>Choose your companion</Title>
        {companions.map((c) => (
          <Action
            key={c}
            artwork={characterArt(companionIdentity(c), "happy")}
            label={`${p.companion === c ? "Selected: " : ""}${c}`}
            secondary
            onPress={() =>
              update((v) => ({
                ...v,
                players: v.players.map((x) =>
                  x.id === id ? { ...x, companion: c } : x,
                ),
              }))
            }
          />
        ))}
        <Action
          label={p.guided ? "English help: on" : "English help: off"}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              players: v.players.map((x) =>
                x.id === id ? { ...x, guided: !x.guided } : x,
              ),
            }))
          }
        />
      </Card>
      <Action
        label="Switch explorer"
        icon="switch-account"
        secondary
        onPress={() => router.replace("/")}
      />
    </Screen>
  );
}
