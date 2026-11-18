import { useCallback, useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import * as Speech from "expo-speech";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import { conversations } from "../game/listening";
export default function Listening() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, save } = useGame();
  const p = player(id);
  const [selected, setSelected] = useState(0);
  const [transcript, setTranscript] = useState(false);
  const [line, setLine] = useState(-1);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const stop = useCallback(() => {
    generation.current++;
    void Speech.stop();
    setLine(-1);
  }, [setLine]);
  useFocusEffect(useCallback(() => () => stop(), [stop]));
  useEffect(() => {
    if (!save.settings.audio) {
      generation.current++;
      void Speech.stop();
    }
  }, [save.settings.audio]);
  if (!p)
    return (
      <Screen resetKey={selected}>
        <Body>Choose an explorer first.</Body>
      </Screen>
    );
  const available = conversations.filter((c) =>
    p.unlockedDifficulties.includes(c.difficulty),
  );
  const conversation = available[selected % available.length];
  return (
    <Screen resetKey={selected}>
      <Title>Conversation corner</Title>
      <Body>
        Listen for the main idea, then replay with the transcript. These
        conversations are practice and do not award mastery or learning shells.
      </Body>
      <Card>
        <Title>{conversation.title}</Title>
        <Body>
          {line >= 0
            ? `Speaker ${(line % 2) + 1} · turn ${line + 1}/${conversation.turns.length}`
            : "Two friends, one conversation"}
        </Body>
        <Action
          label="Play conversation"
          disabled={!save.settings.audio}
          onPress={() =>
            void (async () => {
              stop();
              setError("");
              const turn = ++generation.current;
              const voices = (
                await Speech.getAvailableVoicesAsync().catch(() => [])
              ).filter((v) => v.language.startsWith("es"));
              if (generation.current !== turn) return;
              const play = (index: number) => {
                if (generation.current !== turn) return;
                if (index >= conversation.turns.length) {
                  setLine(-1);
                  return;
                }
                setLine(index);
                Speech.speak(conversation.turns[index][0], {
                  language: "es-MX",
                  voice: voices.length
                    ? voices[index % Math.min(2, voices.length)].identifier
                    : undefined,
                  rate:
                    conversation.difficulty === "advanced"
                      ? 1
                      : conversation.difficulty === "intermediate"
                        ? 0.88
                        : 0.78,
                  onDone: () => play(index + 1),
                  onError: () => {
                    setError(
                      "Audio is unavailable. Read the transcript or check your device’s speech voices.",
                    );
                    setLine(-1);
                  },
                });
              };
              play(0);
            })()
          }
        />
        <Action label="Stop audio" secondary onPress={stop} />
        <Action
          label={
            transcript ? "Hide transcript" : "Show transcript and translation"
          }
          secondary
          onPress={() => setTranscript((v) => !v)}
        />
        {transcript &&
          conversation.turns.map(([es, en], i) => (
            <Body key={i}>
              Speaker {(i % 2) + 1}: {es}
              {p.guided ? ` · ${en}` : ""}
            </Body>
          ))}
        <Body>
          {error ||
            (!save.settings.audio
              ? "Enable spoken audio in settings, or use the transcript."
              : "Different voices are used when your device provides them.")}
        </Body>
      </Card>
      <Action
        label="Next conversation"
        onPress={() => {
          stop();
          setTranscript(false);
          setSelected((i) => i + 1);
        }}
      />
      <Action label="Back to journey" onPress={() => router.back()} />
    </Screen>
  );
}

