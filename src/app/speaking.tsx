import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useGame } from "../game/store";
import { missions } from "../game/content";
import { skillKey } from "../game/model";
import { SpeakingPractice } from "../components/SpeakingPractice";
import { Action, Body, Screen, Title } from "../components/ui";
export default function Speaking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, ready, save } = useGame();
  const p = player(id);
  const [index, setIndex] = useState(0);
  if (!ready || !p)
    return (
      <Screen resetKey={index}>
        <Body>Choose an explorer to practise speaking.</Body>
        <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />
      </Screen>
    );
  const phrases = missions.flatMap((m) =>
    m.challenges.filter((q) => p.skills[skillKey(m.id, q.id)]?.correct > 0).map((q) => ({ q, mission: m.id })),
  );
  const entry = phrases[index % Math.max(1, phrases.length)];
  const q = entry?.q;
  return (
    <Screen resetKey={index}>
      <Title>Speaking studio</Title>
      {q ? (
        <>
          <Body>Practise familiar language at your own pace.</Body>
          <SpeakingPractice
            key={q.id + index}
            phrase={q.spanish.replaceAll("{name}", p.name)}
            speechId={`curriculum/${entry.mission}/${q.id}`}
            audio={save.settings.audio}
          />
          <Action
            label="Next phrase · discard current recording"
            onPress={() => setIndex((i) => i + 1)}
          />
        </>
      ) : (
        <Body>Complete a few lessons first to add familiar phrases here.</Body>
      )}
      <Action label="Return to journey" onPress={() => router.back()} />
    </Screen>
  );
}

