import { useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import * as Speech from "expo-speech";
import { useAudioPlayer } from "expo-audio";
import { curriculumRecording } from "../game/recorded-speech";
import { chooseSpeechVoice } from "../game/voices";
import {
  normalize,
  personalize,
  getMission,
  type Challenge,
} from "../game/content";
import { teachingNote } from "../game/teaching";
import { lessonArt } from "../game/artwork";
import { Action, Body, Card, Title, s } from "./ui";
import { Artwork } from "./Artwork";
import { useGame } from "../game/store";
import { useFeedback } from "./FeedbackProvider";
import { Burst, FeedbackPanel, Reaction } from "./Playful";
import { useCompanionHint } from "./CompanionProvider";
export function Exercise({
  q,
  name,
  guided,
  solved = false,
  onAnswer,
  onHelp,
  onNext,
  mission,
  review = false,
  nextLabel = "Continue",
}: {
  q: Challenge;
  name: string;
  companion?: string;
  guided: boolean;
  solved?: boolean;
  onAnswer: (correct: boolean, helped: boolean) => void;
  onHelp: () => void;
  onNext: () => void;
  mission: string;
  review?: boolean;
  nextLabel?: string;
}) {
  const { save } = useGame();
  const { signal } = useFeedback();
  const [attempt, setAttempt] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [phase, setPhase] = useState<"learn" | "try">(
    solved || review || q.finale ? "try" : "learn",
  );
  const [words, setWords] = useState<number[]>([]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [hint, setHint] = useState(false);
  const [correct, setCorrect] = useState(solved);
  const [transcript, setTranscript] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [spelling, setSpelling] = useState("");
  const submitted = useRef(solved);
  const speechToken = useRef(0);
  const clipPlayer = useAudioPlayer(null);
  useCompanionHint({
    text: q.hint, used: hint, disabled: correct || phase === "learn", mission,
    event: correct ? "correct" : feedback ? "retry" : "welcome",
    onHint: () => { if (!hint && !correct && phase === "try") { setHint(true); onHelp(); } },
  });
  useEffect(
    () => () => {
      speechToken.current++;
      void Speech.stop();
      clipPlayer.pause();
    },
    [clipPlayer],
  );
  const text = (v: string) => personalize(v, name);
  // Illustrations appear while learning and after success; never beside open answer choices.
  const illustration = lessonArt(mission, q.id);
  const speak = async () => {
    const token = ++speechToken.current;
    void Speech.stop();
    clipPlayer.pause();
    const recording = curriculumRecording(mission, q.id);
    if (recording) {
      clipPlayer.replace(recording);
      clipPlayer.play();
      return;
    }
    const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
    if (speechToken.current !== token) return;
    const index = [...q.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const difficulty = getMission(mission)?.difficulty;
    Speech.speak(text(q.spanish), {
      language: "es-MX",
      voice: chooseSpeechVoice(voices, "es-MX", index),
      rate:
        difficulty === "advanced"
          ? 1
          : difficulty === "intermediate"
            ? 0.88
            : 0.78,
      onError: () =>
        setAudioError("Audio is unavailable. Use Show words to keep playing."),
    });
  };
  const submit = (value: string) => {
    if (submitted.current) return;
    const ok = [q.answer, ...(q.acceptedAnswers ?? [])].some(
      (answer) => normalize(value) === normalize(text(answer)),
    );
    submitted.current = ok;
    speechToken.current++;
    setSelectedAnswer(value);
    setAttempt((n) => n + 1);
    void Speech.stop();
    clipPlayer.pause();
    signal(ok ? "success" : "retry");
    onAnswer(ok, hint || transcript);
    setCorrect(ok);
    setFeedback(ok ? "¡Muy bien!" : "Let’s try again. Your progress is safe.");
    if (ok && value.trim() !== text(q.answer)) setSpelling(text(q.answer));
  };
  return (
    <View style={{ gap: 18 }}>
      <Reaction
        result={attempt ? (correct ? "success" : "retry") : null}
        attempt={attempt}
      >
        <Card>
          {phase === "learn" ? (
            <>
              <Title>Discover: {q.skill}</Title>
              <Body>{teachingNote(q)}</Body>
              {illustration && (
                <View style={{ alignItems: "center" }}>
                  <Artwork source={illustration} size={128} />
                </View>
              )}
              <Body>{text(q.spanish)}</Body>
              {guided && <Body>{text(q.meaning)}</Body>}
              {save.settings.audio && (
                <Action
                  label="Listen to the Spanish"
                  icon="volume-up"
                  secondary
                  onPress={speak}
                />
              )}
              <Body>Listen, then try it yourself!</Body>
              <Action
                label="Ready to try"
                icon="mic"
                onPress={() => {
                  void Speech.stop();
                  clipPlayer.pause();
                  setPhase("try");
                }}
              />
            </>
          ) : (
            <>
              <Title>{text(q.prompt)}</Title>
              {q.kind === "listen" && save.settings.audio && (
                <Action
                  label="Listen again"
                  icon="volume-up"
                  secondary
                  onPress={speak}
                />
              )}
              {q.kind === "listen" && (
                <Action
                  label={transcript ? "Words shown" : "Show words · use a clue"}
                  secondary
                  disabled={transcript || correct}
                  onPress={() => {
                    setTranscript(true);
                    onHelp();
                  }}
                />
              )}
              {transcript && <Body>{text(q.spanish)}</Body>}
              {q.kind === "cloze" ? (
                <>
                  <TextInput
                    accessibilityLabel="Your Spanish answer"
                    placeholder="Type your answer"
                    autoCorrect={false}
                    autoCapitalize="none"
                    value={input}
                    onChangeText={(v) => {
                      setInput(v);
                      setSelectedAnswer("");
                    }}
                    editable={!correct}
                    style={[
                      s.input,
                      attempt > 0 && {
                        borderWidth: 2,
                        borderColor: correct ? "#21804b" : "#bc5637",
                        backgroundColor: correct ? "#edf9ef" : "#fff1e9",
                      },
                    ]}
                    onSubmitEditing={() => {
                      if (input.trim()) submit(input);
                    }}
                  />
                  <Action
                    label="Check answer"
                    icon="check"
                    disabled={!input.trim() || correct}
                    onPress={() => submit(input)}
                  />
                </>
              ) : q.kind === "sentence" ? (
                <>
                  <Body>
                    {words.length
                      ? words.map((i) => text(q.options[i])).join(" ")
                      : "Tap each word in order."}
                  </Body>
                  <View style={s.wrap}>
                    {q.options.map((o, i) => (
                      <Action
                        key={i}
                        label={text(o)}
                        secondary
                        disabled={correct || words.includes(i)}
                        onPress={() => setWords((w) => [...w, i])}
                      />
                    ))}
                  </View>
                  <Action
                    label="Check sentence"
                    icon="check"
                    disabled={correct || words.length !== q.options.length}
                    onPress={() =>
                      submit(words.map((i) => text(q.options[i])).join(" "))
                    }
                  />
                  <Action
                    label="Start sentence again"
                    secondary
                    disabled={correct}
                    onPress={() => setWords([])}
                  />
                </>
              ) : (
                q.options.map((o) => (
                  <Action
                    key={o}
                    label={text(o)}
                    secondary
                    tone={
                      selectedAnswer === text(o)
                        ? correct
                          ? "success"
                          : "retry"
                        : "neutral"
                    }
                    disabled={correct}
                    onPress={() => submit(text(o))}
                  />
                ))
              )}
              {!!feedback && (
                <FeedbackPanel success={correct}>
                  {correct && illustration && (
                    <View style={{ alignItems: "center" }}>
                      <Artwork source={illustration} size={104} />
                    </View>
                  )}
                  <Text style={s.body}>
                    {correct
                      ? "You helped your friend!"
                      : "No rush. Listen again or try a clue."}
                  </Text>
                  {correct && <Burst key={attempt} seed={attempt} />}
                </FeedbackPanel>
              )}
              {!!spelling && <Body>Spanish spelling: {spelling}</Body>}
              {hint && <Body>{q.hint}</Body>}
              {correct && (
                <Action
                  label={nextLabel}
                  icon="arrow-forward"
                  onPress={() => {
                    if (submitted.current) {
                      submitted.current = false;
                      void Speech.stop();
                      onNext();
                    }
                  }}
                />
              )}
            </>
          )}
          {!!audioError && <Body>{audioError}</Body>}
        </Card>
      </Reaction>
    </View>
  );
}

