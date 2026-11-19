import { useRef, useState, type ReactNode } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useGameSpeech } from "./useGameSpeech";
import { characterVoice, speechRecording } from "../game/speech";
import {
  normalize,
  personalize,
  getMission,
  type Challenge,
} from "../game/content";
import { teachingNote } from "../game/teaching";
import { lessonArt, optionArt } from "../game/artwork";
import { exerciseBeat, lessonRate, type StoryBeat } from "../game/story";
import { shuffle } from "../game/shuffle";
import { Artwork } from "./Artwork";
import { StoryPanel } from "./StoryScene";
import { Action, Body, Card, Title, s } from "./ui";
import { useGame } from "../game/store";
import { useFeedback } from "./FeedbackProvider";
import { Burst, Reaction } from "./Playful";
import { useCompanionHint } from "./CompanionProvider";
import { colors } from "./theme";

/**
 * One challenge as play: learn the phrase, choose or build an answer, then check it.
 * With `scene`, the story scene carries the dialogue and this component renders the interaction panel.
 */
export function Exercise({
  q,
  name,
  companion,
  guided,
  solved = false,
  onAnswer,
  onHelp,
  onNext,
  mission,
  review = false,
  nextLabel = "Continue",
  scene,
  companionSlot,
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
  scene?: (beat: StoryBeat) => ReactNode;
  companionSlot?: ReactNode;
}) {
  const { save } = useGame();
  const { play, stop } = useGameSpeech(save.settings.audio);
  const { signal } = useFeedback();
  const [attempt, setAttempt] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [choice, setChoice] = useState("");
  const [phase, setPhase] = useState<"learn" | "try">(
    solved || review || q.finale ? "try" : "learn",
  );
  const [words, setWords] = useState<number[]>([]);
  const [input, setInput] = useState("");
  const [hint, setHint] = useState(false);
  const [correct, setCorrect] = useState(solved);
  const [transcript, setTranscript] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [spelling, setSpelling] = useState("");
  const submitted = useRef(solved);
  useCompanionHint({
    text: q.hint, used: hint, disabled: correct || phase === "learn", mission,
    event: correct ? "correct" : attempt ? "retry" : "welcome",
    onHint: () => { if (!hint && !correct && phase === "try") { setHint(true); onHelp(); } },
  });
  const text = (v: string) => personalize(v, name);
  // Choices and word tiles are shuffled once per challenge, and never in the answer's own order.
  const signature = `${q.id}/${q.kind}/${q.options.join("|")}`;
  const arrange = () => shuffle(q.options.map((_, i) => i), {
    avoid: (order) => q.kind === "sentence"
      ? normalize(order.map((i) => text(q.options[i])).join(" ")) === normalize(text(q.answer))
      : order.every((value, i) => value === i),
  });
  const [arrangement, setArrangement] = useState(() => ({ signature, order: arrange() }));
  if (arrangement.signature !== signature) setArrangement({ signature, order: arrange() });
  const order = arrangement.signature === signature ? arrangement.order : q.options.map((_, i) => i);
  const difficulty = getMission(mission)?.difficulty;
  const illustration = lessonArt(mission, q.id);
  const recordingId = `curriculum/${mission}/${q.id}`;
  const spokenExample = q.spanish.includes("{name}") ? speechRecording({ id: recordingId, text: q.spanish })?.text : undefined;
  const beat = exerciseBeat({
    q, mission, name, phase, correct, attempt, transcript, guided, difficulty,
    companionVoice: characterVoice({ companion }),
  });
  const speak = async () => {
    setAudioError("");
    await play({ id: recordingId, text: text(q.spanish), language: "es-MX", rate: lessonRate(difficulty),
      onError: () => setAudioError("Audio is unavailable. Use Show words to keep playing."),
    });
  };
  const submit = (value: string) => {
    if (submitted.current) return;
    const ok = [q.answer, ...(q.acceptedAnswers ?? [])].some(
      (answer) => normalize(value) === normalize(text(answer)),
    );
    submitted.current = ok;
    setSelectedAnswer(value);
    setAttempt((n) => n + 1);
    stop();
    signal(ok ? "success" : "retry");
    onAnswer(ok, hint || transcript);
    setCorrect(ok);
    if (ok && value.trim() !== text(q.answer)) setSpelling(text(q.answer));
  };
  const next = () => {
    if (submitted.current) {
      submitted.current = false;
      stop();
      onNext();
    }
  };

  const art = optionArt(q.options.map(text));
  const wide = q.options.some((o) => text(o).length > 24);
  const sentence = words.map((i) => text(q.options[i])).join(" ");
  const answer =
    q.kind === "cloze" ? (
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
          s.input, styles.typed,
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
    ) : q.kind === "sentence" ? (
      <View style={{ gap: 10 }}>
        <View accessibilityLabel={sentence ? `Your sentence: ${sentence}` : "Your sentence is empty"}
          style={[styles.tray, attempt > 0 && !!selectedAnswer && (correct ? styles.success : styles.retry)]}>
          {words.length ? words.map((i) => (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Remove ${text(q.options[i])}`} disabled={correct}
              onPress={() => setWords((w) => w.filter((x) => x !== i))} style={[styles.word, styles.placed]}>
              <Text style={styles.wordText}>{text(q.options[i])}</Text>
            </Pressable>
          )) : <Text style={styles.placeholder}>Tap the words in order</Text>}
        </View>
        <View style={styles.bank}>
          {order.map((i) => { const o = q.options[i]; return (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={text(o)} accessibilityState={{ disabled: correct || words.includes(i) }}
              disabled={correct || words.includes(i)} onPress={() => setWords((w) => [...w, i])}
              style={({ pressed }) => [styles.word, words.includes(i) && styles.used, pressed && styles.pressed]}>
              <Text style={styles.wordText}>{text(o)}</Text>
            </Pressable>
          ); })}
        </View>
        {!!words.length && !correct && (
          <Pressable accessibilityRole="button" onPress={() => setWords([])} style={styles.chip}>
            <MaterialIcons name="restart-alt" size={18} color={colors.purpleDark} />
            <Text style={styles.chipText}>Start sentence again</Text>
          </Pressable>
        )}
      </View>
    ) : (
      <View accessibilityRole="radiogroup" accessibilityLabel="Answer choices" style={styles.grid}>
        {order.map((i) => {
          const o = q.options[i];
          const value = text(o);
          const checked = value === selectedAnswer;
          return (
            <Pressable key={o} accessibilityRole="radio" accessibilityLabel={value}
              accessibilityState={{ checked: value === choice, disabled: correct }} disabled={correct}
              onPress={() => setChoice(value)}
              style={({ pressed }) => [styles.tile, wide ? styles.full : styles.half,
                value === choice && styles.selected, checked && (correct ? styles.success : styles.retry), pressed && styles.pressed]}>
              {art[i] && <Artwork source={art[i]!} size={56} />}
              <Text style={styles.tileText}>{value}</Text>
              {checked && <MaterialIcons name={correct ? "check-circle" : "refresh"} size={20} color={correct ? "#16532e" : "#8a3924"} />}
            </Pressable>
          );
        })}
      </View>
    );
  const check =
    q.kind === "cloze"
      ? { label: "Check answer", disabled: !input.trim() || correct, value: input }
      : q.kind === "sentence"
        ? { label: "Check sentence", disabled: correct || words.length !== q.options.length, value: sentence }
        : { label: "Check answer", disabled: !choice || correct || choice === selectedAnswer, value: choice };

  const listenAgain = q.kind === "listen" && save.settings.audio && (
    <Action label="Listen again" icon="volume-up" secondary onPress={speak} />
  );
  const showWords = q.kind === "listen" && (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: transcript || correct }} disabled={transcript || correct}
      onPress={() => { setTranscript(true); onHelp(); }} style={[styles.chip, (transcript || correct) && { opacity: 0.6 }]}>
      <MaterialIcons name="subtitles" size={18} color={colors.purpleDark} />
      <Text style={styles.chipText}>{transcript ? "Words shown" : "Show words · use a clue"}</Text>
    </Pressable>
  );
  const learn = (
    <>
      <View style={styles.chip}><MaterialIcons name="auto-awesome" size={16} color={colors.purpleDark} /><Text style={styles.chipText}>Discover · {q.skill}</Text></View>
      {!scene && <Title>{text(q.spanish)}</Title>}
      <Text style={styles.note}>{teachingNote(q)}</Text>
      {!scene && illustration && <View style={{ alignItems: "center" }}><Artwork source={illustration} size={128} /></View>}
      {spokenExample && <Text style={styles.note}>Spoken example: {spokenExample} Use your own name when you answer.</Text>}
      {!scene && guided && <Body>{text(q.meaning)}</Body>}
      {!scene && save.settings.audio && <Action label="Listen to the Spanish" icon="volume-up" secondary onPress={speak} />}
    </>
  );
  const tryIt = (
    <>
      {q.finale && <View style={styles.chip}><MaterialIcons name="flag" size={16} color={colors.purpleDark} /><Text style={styles.chipText}>Chapter finale · after a clue, try once more on your own</Text></View>}
      {!scene && <Title>{text(q.prompt)}</Title>}
      {(listenAgain || showWords) && <View style={styles.tools}>{listenAgain}{showWords}</View>}
      {!scene && transcript && <Body>{text(q.spanish)}</Body>}
      <Reaction result={attempt ? (correct ? "success" : "retry") : null} attempt={attempt}>{answer}</Reaction>

      {!scene && correct && attempt > 0 && <Burst key={attempt} seed={attempt} />}
      {!!spelling && <Text style={styles.note}>Spanish spelling: {spelling}</Text>}
      {hint && <View style={styles.hint}><MaterialIcons name="lightbulb-outline" size={18} color={colors.purpleDark} /><Text style={[styles.note, { flex: 1 }]}>{q.hint}</Text></View>}
    </>
  );
  const status = phase === "try" && attempt > 0 && (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.status, { color: correct ? "#16532e" : "#8a3924" }]}>
      {correct ? "¡Muy bien! You helped your friend!" : "Not quite. Try again, or ask your companion for a clue."}
    </Text>
  );
  const actions = (
    <View style={styles.actions}>
      {(companionSlot || status) && <View style={styles.reaction}>{companionSlot}{status}</View>}
      {phase === "learn" ? (
        <Action label="Ready to try" icon="arrow-forward" onPress={() => { stop(); setPhase("try"); }} />
      ) : correct ? (
        <Action label={nextLabel} icon="arrow-forward" onPress={next} />
      ) : (
        <Action label={check.label} icon="check" disabled={check.disabled} onPress={() => submit(check.value)} />
      )}
      {!!audioError && <Text style={styles.note}>{audioError}</Text>}
    </View>
  );
  const body = <>{phase === "learn" ? learn : tryIt}{actions}</>;
  if (scene) return <>{scene(beat)}<StoryPanel>{body}</StoryPanel></>;
  return <Card>{body}</Card>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { minHeight: 60, flexGrow: 1, alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 18, borderWidth: 2, borderBottomWidth: 4, borderColor: "#ddd3ef", backgroundColor: colors.white },
  half: { flexBasis: "46%" },
  full: { flexBasis: "100%" },
  tileText: { fontSize: 16, lineHeight: 21, fontWeight: "800", color: colors.ink, textAlign: "center" },
  selected: { borderColor: colors.purple, backgroundColor: colors.lavender },
  success: { borderColor: "#21804b", backgroundColor: "#e2f6e8" },
  retry: { borderColor: "#bc5637", backgroundColor: "#fff0e9" },
  pressed: { transform: [{ translateY: 2 }] },
  typed: { fontSize: 20, minHeight: 56, borderWidth: 2, borderRadius: 18, borderColor: "#ddd3ef" },
  tray: { minHeight: 58, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 10, borderRadius: 18,
    borderWidth: 2, borderStyle: "dashed", borderColor: "#cfc3e8", backgroundColor: colors.white },
  bank: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  word: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: "#ddd3ef", backgroundColor: colors.white },
  placed: { backgroundColor: colors.lavender, borderColor: colors.purple },
  used: { opacity: 0.35 },
  wordText: { fontSize: 16, fontWeight: "800", color: colors.ink },
  placeholder: { fontSize: 14, color: colors.muted },
  chip: { alignSelf: "flex-start", minHeight: 36, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.lavender },
  chipText: { fontSize: 13, fontWeight: "800", color: colors.purpleDark, flexShrink: 1 },
  tools: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  note: { fontSize: 14, lineHeight: 21, color: colors.ink },
  status: { flexShrink: 1, fontSize: 15, lineHeight: 21, fontWeight: "800", textAlign: "center" },
  reaction: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 },
  hint: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 10, borderRadius: 14, backgroundColor: colors.lavender },
  actions: { marginTop: "auto", gap: 10, paddingTop: 4 },
});
