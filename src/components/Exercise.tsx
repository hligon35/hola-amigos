import { useEffect, useRef, useState, type ReactNode } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useGameSpeech } from "./useGameSpeech";
import { characterVoice, speechRecording } from "../game/speech";
import {
  normalize,
  personalize,
  getMission,
  type Challenge,
} from "../game/content";
import { teachingNote } from "../game/teaching";
import { glyphArt, lessonArt, optionArt, storyIcons } from "../game/artwork";
import { exerciseBeat, lessonRate, type StoryBeat } from "../game/story";
import { shuffle } from "../game/shuffle";
import { Artwork } from "./Artwork";
import { Glyph } from "./Glyph";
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
  paused = false,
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
  paused?: boolean;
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
  const [gridWidth, setGridWidth] = useState(0);
  const { width: screenWidth } = useWindowDimensions();
  const [audioError, setAudioError] = useState("");
  const [spelling, setSpelling] = useState("");
  const submitted = useRef(solved);
  const answering = phase === "try" && !correct;
  const revealHint = () => {
    if (!answering || paused || hint) return;
    setHint(true);
    onHelp();
  };
  useCompanionHint({
    available: !!scene && answering && !paused,
    text: personalize(q.hint, name), used: hint, onHint: revealHint,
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
    q, mission, name, phase, correct, attempt, guided, difficulty,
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
    onAnswer(ok, hint);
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
  // Uniform tiles: the most columns where every word fits and labels wrap to at most two lines.
  const gap = 10;
  const gridSpace = gridWidth || Math.min(screenWidth, 740) - 32;
  const labels = q.options.map(text);
  const layoutFor = (columns: number) => {
    const width = Math.floor((gridSpace - gap * (columns - 1)) / columns);
    const room = width - 28;
    const lines = Math.max(...labels.map((label) => wrappedLines(label, room)));
    return { columns, width, lines };
  };
  const tiles = Array.from({ length: labels.length }, (_, i) => layoutFor(labels.length - i))
    .find((option) => option.columns === 1 || option.lines <= 2) ?? layoutFor(1);
  const tileWidth = tiles.width;
  const tileHeight = Math.max(art.some(Boolean) ? 92 : 56, (art.some(Boolean) ? 54 : 0) + tiles.lines * 21 + 22);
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
      </View>
    ) : (
      <View accessibilityRole="radiogroup" accessibilityLabel="Answer choices" style={styles.grid}
        onLayout={(e) => setGridWidth(Math.floor(e.nativeEvent.layout.width))}>
        {order.map((i) => {
          const o = q.options[i];
          const value = text(o);
          const checked = value === selectedAnswer;
          return (
            <Pressable key={o} accessibilityRole="radio" accessibilityLabel={value}
              accessibilityState={{ checked: value === choice, disabled: correct }} disabled={correct}
              onPress={() => setChoice(value)}
              style={({ pressed }) => [styles.tile, { width: tileWidth, height: tileHeight },
                value === choice && styles.selected, checked && (correct ? styles.success : styles.retry), pressed && styles.pressed]}>
              {art[i] && <Artwork source={art[i]!} size={48} />}
              <Text style={styles.tileText}>{value}</Text>
              {checked && <View style={styles.badge}>
                <Glyph name={correct ? "check-circle" : "cancel"} size={22} color={correct ? "#21804b" : "#bc5637"} />
              </View>}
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

  // Contextual tools sit centred in the open space below the answers.
  const tools = (
    <View style={styles.space}>
      {q.kind === "listen" && save.settings.audio && <IconButton label="Listen again" icon="volume-up" onPress={speak} />}
      {q.kind === "sentence" && !!words.length && !correct && <IconButton label="Start sentence again" icon="restart-alt" onPress={() => setWords([])} />}
      {!scene && answering && !hint && <IconButton label="Show a hint" icon="lightbulb-outline" onPress={revealHint} />}
    </View>
  );
  const learn = (
    <>
      <View style={styles.chip}><MaterialIcons name="auto-awesome" size={16} color={colors.purpleDark} /><Text style={styles.chipText}>Discover · {q.skill}</Text></View>
      {!scene && <Title>{text(q.spanish)}</Title>}
      <TeachingContext key={signature} note={teachingNote(q)} />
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
      <Reaction result={attempt ? (correct ? "success" : "retry") : null} attempt={attempt}>{answer}</Reaction>
      {tools}

      {!scene && correct && attempt > 0 && <Burst key={attempt} seed={attempt} />}
      {!!spelling && <Text style={styles.note}>Spanish spelling: {spelling}</Text>}
      {hint && <View style={styles.hint}><Artwork source={storyIcons.hintClue} size={24} /><Text style={[styles.note, { flex: 1 }]}>{text(q.hint)}</Text></View>}
    </>
  );
  const status = phase === "try" && attempt > 0 && (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.status, { color: correct ? "#16532e" : "#8a3924" }]}>
      {correct ? "¡Muy bien! You helped your friend!" : scene ? "Not quite. Try again, or ask your companion for a clue." : "Not quite. Try again, or show a hint."}
    </Text>
  );
  const actions = (
    <View style={styles.actions}>
      {correct && !scene && status}
      <View style={styles.bar}>
        {phase === "learn" ? (
          <View style={styles.grow}><Action label="Ready to try" icon="arrow-forward" artwork={scene ? storyIcons.continueStory : undefined} onPress={() => { stop(); setPhase("try"); }} /></View>
        ) : correct ? (
          <View style={styles.grow}><Action label={nextLabel} icon="arrow-forward" artwork={scene ? storyIcons.continueStory : undefined} onPress={next} /></View>
        ) : (
          <>
            <IconButton primary label={check.label} icon="check" disabled={check.disabled} onPress={() => submit(check.value)} />
            <View style={styles.grow}>{status}</View>
          </>
        )}
      </View>
      {!!audioError && <Text style={styles.note}>{audioError}</Text>}
    </View>
  );
  const body = <>{phase === "learn" ? learn : tryIt}{actions}</>;
  if (scene) return <>{scene(beat)}<StoryPanel>{body}{answering && <View style={styles.helperClearance} />}</StoryPanel></>;
  return <Card>{body}</Card>;
}

function TeachingContext({ note }: { note: string }) {
  const { reduced } = useFeedback();
  const [visible, setVisible] = useState(0);
  const characters = [...note];
  const length = characters.length;

  useEffect(() => {
    if (reduced || length === 0) return;
    const duration = Math.min(length * 28, 2000);
    const started = Date.now();
    const timer = setInterval(() => {
      const count = Math.min(length, Math.floor((Date.now() - started) * length / duration));
      setVisible(count);
      if (count === length) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [length, reduced]);

  return (
    <View style={styles.teachingContext}>
      <Text accessibilityLabel={note} style={styles.teachingText}>
        {reduced ? note : <>
          {characters.slice(0, visible).join("")}
          <Text style={styles.unrevealed}>{characters.slice(visible).join("")}</Text>
        </>}
      </Text>
    </View>
  );
}

// Width estimates for bold 16px labels, measured from the rendered tile font with a small safety margin.
const space = 4.5;
const glyph = (ch: string) => /[mwMW]/.test(ch) ? 15 : /[iljtfrI.,;:'!|]/.test(ch) ? 5.5 : /[A-Z]/.test(ch) ? 11 : 9.5;
const wordWidth = (word: string) => [...word].reduce((sum, ch) => sum + glyph(ch), 0) * 1.06;
/** Lines a label wraps to in `room` pixels; Infinity when a single word cannot fit. */
function wrappedLines(label: string, room: number) {
  let lines = 1;
  let used = 0;
  for (const word of label.split(/\s+/)) {
    const width = wordWidth(word);
    if (width > room) return Infinity;
    if (used && used + space + width > room) { lines++; used = width; }
    else used += (used ? space : 0) + width;
  }
  return lines;
}

function IconButton({ label, icon, onPress, disabled = false, primary = false }: {
  label: string; icon: keyof typeof MaterialIcons.glyphMap; onPress: () => void; disabled?: boolean; primary?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.icon, primary && styles.iconPrimary, !!glyphArt(icon) && styles.iconSticker, disabled && { opacity: 0.45 }, pressed && styles.pressed]}>
    {glyphArt(icon) ? <Artwork source={glyphArt(icon)!} size={primary ? 60 : 48} />
      : <MaterialIcons name={icon} size={primary ? 30 : 26} color={primary ? colors.white : colors.purpleDark} />}
  </Pressable>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10, paddingTop: 6 },
  tile: { alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 18, borderWidth: 2, borderBottomWidth: 4, borderColor: "#ddd3ef", backgroundColor: colors.white },
  badge: { position: "absolute", top: -14, right: -12 },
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
  space: { flexGrow: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14 },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.lavender },
  iconPrimary: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.purple, borderBottomWidth: 4, borderColor: colors.purpleDark },
  iconSticker: { backgroundColor: "transparent", borderBottomWidth: 0 },
  bar: { flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  note: { fontSize: 14, lineHeight: 21, color: colors.ink },
  teachingContext: { backgroundColor: colors.white, borderColor: "#177b70", borderWidth: 2, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12 },
  teachingText: { fontSize: 14, lineHeight: 21, color: colors.purpleDark },
  unrevealed: { color: "transparent" },
  status: { flexShrink: 1, fontSize: 15, lineHeight: 21, fontWeight: "800", textAlign: "center" },
  hint: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 10, borderRadius: 14, backgroundColor: colors.lavender },
  helperClearance: { height: 67 },
  actions: { marginTop: "auto", gap: 10 },
});
