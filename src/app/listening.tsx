import { useCallback, useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import * as Speech from "expo-speech";
import { useAudioPlayer } from "expo-audio";
import { conversationRecording } from "../game/recorded-speech";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import { conversations } from "../game/listening";
import { conversationVoice } from "../game/voices";
export default function Listening() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, save } = useGame();
  const p = player(id);
  const [selected, setSelected] = useState(0);
  const [transcript, setTranscript] = useState(false);
  const [line, setLine] = useState(-1);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const clipPlayer = useAudioPlayer(null);
  const clipSubscription = useRef<{ remove: () => void } | null>(null);
  const stop = useCallback(() => {
    generation.current++;
    void Speech.stop();
    clipSubscription.current?.remove();
    clipSubscription.current = null;
    clipPlayer.pause();
    setLine(-1);
  }, [setLine, clipPlayer]);
  useFocusEffect(useCallback(() => () => stop(), [stop]));
  // Reset the spoken-line indicator during render when audio is switched off;
  // the effect below only silences the external speech and clip players.
  const [prevAudio, setPrevAudio] = useState(save.settings.audio);
  if (prevAudio !== save.settings.audio) {
    setPrevAudio(save.settings.audio);
    if (!save.settings.audio) setLine(-1);
  }
  useEffect(() => {
    if (!save.settings.audio) {
      generation.current++;
      void Speech.stop();
      clipSubscription.current?.remove();
      clipSubscription.current = null;
      clipPlayer.pause();
    }
  }, [save.settings.audio, clipPlayer]);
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
              const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
              if (generation.current !== turn) return;
              const play = (index: number) => {
                if (generation.current !== turn) return;
                if (index >= conversation.turns.length) {
                  setLine(-1);
                  return;
                }
                setLine(index);
                const recording = conversationRecording(conversations.indexOf(conversation), index);
                if (recording) {
                  clipPlayer.replace(recording);
                  clipSubscription.current?.remove();
                  clipSubscription.current = clipPlayer.addListener("playbackStatusUpdate", (status) => {
                    if (generation.current !== turn) return;
                    if (status.didJustFinish) {
                      clipSubscription.current?.remove();
                      clipSubscription.current = null;
                      play(index + 1);
                    } else if (status.error) {
                      clipSubscription.current?.remove();
                      clipSubscription.current = null;
                      setError("Recorded audio could not play. Using your device's Spanish voice.");
                      Speech.speak(conversation.turns[index][0], {
                        language: "es-MX",
                        voice: conversationVoice(voices, index % 2),
                        rate: conversation.difficulty === "advanced" ? 1 : conversation.difficulty === "intermediate" ? 0.88 : 0.78,
                        onDone: () => play(index + 1),
                        onError: () => setLine(-1),
                      });
                    }
                  });
                  clipPlayer.play();
                  return;
                }
                Speech.speak(conversation.turns[index][0], {
                  language: "es-MX",
                  voice: conversationVoice(voices, index % 2),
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

