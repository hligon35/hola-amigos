import { useCallback, useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useGameSpeech } from "../components/useGameSpeech";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import { conversations } from "../game/listening";
import { InfoNote } from "../components/InfoPanels";
import { Progress } from "../components/Playful";
import { colors, layout } from "../components/theme";
export default function Listening() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, save } = useGame();
  const { play: playSpeech, stop: stopSpeech } = useGameSpeech(save.settings.audio);
  const p = player(id);
  const [selected, setSelected] = useState(0);
  const [transcript, setTranscript] = useState(false);
  const [line, setLine] = useState(-1);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const stop = useCallback(() => {
    generation.current++;
    stopSpeech();
    setLine(-1);
  }, [setLine, stopSpeech]);
  useFocusEffect(useCallback(() => () => stop(), [stop]));
  useEffect(() => {
    if (!save.settings.audio) {
      generation.current++;
      stopSpeech();
    }
  }, [save.settings.audio, stopSpeech]);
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
      <InfoNote icon="hearing" title="Listen for the main idea">
        Replay with the transcript. Conversation practice does not award mastery or learning shells.
      </InfoNote>
      <Card>
        <Title>{conversation.title}</Title>
        {line >= 0 && <Progress value={line + 1} total={conversation.turns.length} label={`Speaker ${(line % 2) + 1} · turn`} compact />}
        <Action
          label="Play conversation"
          disabled={!save.settings.audio}
          onPress={() =>
            void (async () => {
              stop();
              setError("");
              const turn = ++generation.current;
              for (let index = 0; index < conversation.turns.length; index++) {
                if (generation.current !== turn) return;
                setLine(index);
                const result = await playSpeech({
                  id: `conversations/${conversations.indexOf(conversation) + 1}/turn-${index + 1}`,
                  text: conversation.turns[index][0],
                  voice: index % 2 ? "lesson-b" : "lesson-a",
                  language: "es-MX",
                  rate:
                    conversation.difficulty === "advanced"
                      ? 1
                      : conversation.difficulty === "intermediate"
                        ? 0.88
                        : 0.78,
                  onError: () => {
                    setError(
                      "Audio is unavailable. You can still read the transcript.",
                    );
                    setLine(-1);
                  },
                });
                if (generation.current !== turn) return;
                if (result !== "done") { setLine(-1); return; }
              }
              if (generation.current === turn) setLine(-1);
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
        {transcript && <View style={styles.transcript}>
          <Text accessibilityRole="header" style={layout.section}>Transcript</Text>
          {conversation.turns.map(([es, en], i) => (
            <View key={i} style={[styles.turn, i % 2 === 1 && styles.reply, i === line && styles.current]}>
              <Text style={styles.speaker}>Speaker {(i % 2) + 1}</Text>
              <Text accessibilityLanguage="es-MX" style={styles.spanish}>{es}</Text>
              {p.guided && <Text style={styles.translation}>{en}</Text>}
            </View>
          ))}
        </View>}
        {(error || !save.settings.audio) && <InfoNote icon="info-outline" tone="cream">
          <Text accessibilityLiveRegion="polite" style={layout.small}>
            {error || "Enable spoken audio in settings, or use the transcript."}
          </Text>
        </InfoNote>}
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

const styles = StyleSheet.create({
  transcript: { gap: 7 },
  turn: { marginRight: 14, gap: 3, padding: 10, borderRadius: 14, borderWidth: 1, borderColor: "transparent",
    backgroundColor: colors.mint },
  reply: { marginRight: 0, marginLeft: 14, backgroundColor: colors.lavender },
  current: { borderColor: colors.purpleDark },
  speaker: { color: colors.purpleDark, fontSize: 12, fontWeight: "800" },
  spanish: { color: colors.ink, fontSize: 15, fontWeight: "700" },
  translation: { ...layout.small, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#98a69b", paddingTop: 4, marginTop: 2 },
});

