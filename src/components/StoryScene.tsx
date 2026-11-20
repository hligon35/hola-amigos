import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type ImageSourcePropType } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Artwork } from "./Artwork";
import { Burst } from "./Playful";
import { Sheet } from "./Sheet";
import { ButtonRow } from "./SettingsRow";
import { useFeedback } from "./FeedbackProvider";
import { useGameSpeech } from "./useGameSpeech";
import { useKeyboardVisible } from "./useKeyboardVisible";
import { characterArt, glyphArt, storyIcons, ui, worldArt } from "../game/artwork";
import type { StoryBeat } from "../game/story";
import { useGame } from "../game/store";
import { colors } from "./theme";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
type Control = { label: string; onPress: () => void; disabled?: boolean; muted?: boolean } & (
  { icon: keyof typeof MaterialIcons.glyphMap; source?: never } | { source: ImageSourcePropType; icon?: never }
);

/**
 * The cinematic half of a chapter: the chapter background, characters, the current speech bubble
 * and scene controls. Progress pans the camera and brings the pet closer; correct answers light the scene.
 */
export function StoryScene({ mission, title, beat, progress, total, pet, petName, explorer, companion, stage, found, paused, onPauseChange, onExit }: {
  mission: string; title: string; beat: StoryBeat; progress: number; total: number;
  /** Posed character identity for the chapter pet. */
  pet?: string; petName: string; explorer?: ImageSourcePropType;
  /** Companion identity (coral, moon or sunny) shown when the companion speaks. */
  companion: string;
  /** Self-contained opening or homecoming illustration. */
  stage?: ImageSourcePropType;
  /** Lesson object revealed when an answer succeeds. */
  found?: ImageSourcePropType;
  paused: boolean;
  onPauseChange: (paused: boolean) => void;
  onExit: () => void;
}) {
  const { save, update } = useGame();
  const audio = save.settings.audio;
  const { reduced } = useFeedback();
  const { play, stop } = useGameSpeech(audio);
  const [speakingKey, setSpeakingKey] = useState("");
  const [failedKey, setFailedKey] = useState("");
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardVisible();
  const sceneWidth = Math.min(width, 740);
  const available = height - insets.top - insets.bottom;
  // About 55% of the safe viewport; short phones give answers more room so play fits without scrolling.
  const sceneHeight = Math.round(keyboard ? clamp(available * 0.3, 130, 220) : clamp(available * (available < 700 ? 0.46 : 0.55), 220, 620));
  const figure = Math.round(sceneHeight * 0.46);
  const speaking = speakingKey === beat.key;
  const fraction = total ? Math.min(1, progress / total) : 0;
  const background = stage ? undefined : worldArt(mission, "background");

  // Speech always reads the latest beat; autoplay runs once per story moment.
  const latest = useRef(beat);
  useEffect(() => { latest.current = beat; });
  const say = useCallback(() => {
    const { key, speech } = latest.current;
    if (!speech) return;
    const settle = () => setSpeakingKey((value) => value === key ? "" : value);
    void play({ ...speech, onStart: () => setSpeakingKey(key), onDone: settle, onStopped: settle,
      onError: () => { settle(); setFailedKey(key); } });
  }, [play]);
  useEffect(() => {
    if (latest.current.autoplay) say(); else stop();
  }, [beat.key, say, stop]);

  const [enter] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) { enter.setValue(1); return; }
    enter.setValue(0);
    const a = Animated.timing(enter, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [enter, reduced]);
  const [approach] = useState(() => new Animated.Value(fraction));
  useEffect(() => {
    const a = Animated.timing(approach, { toValue: fraction, duration: reduced ? 0 : 700, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [approach, fraction, reduced]);
  const [pop] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduced) { pop.setValue(1); return; }
    pop.setValue(0);
    const a = Animated.timing(pop, { toValue: 1, duration: beat.moment === "retry" ? 420 : 300, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [pop, beat.key, beat.moment, reduced]);

  const petPose = speaking && beat.speaker === "pet" ? "speaking" : beat.petPose;
  const petArt = pet ? characterArt(pet, petPose) : undefined;
  const speakerArt = beat.speaker === "pet" ? petArt
    : characterArt(companion, speaking ? "speaking" : beat.moment === "retry" ? "encouraging" : "celebrate");
  const speakerName = beat.speaker === "pet" ? petName : companion.charAt(0).toUpperCase() + companion.slice(1);
  const success = beat.moment === "success" || beat.moment === "rescue";
  const showCast = !stage && !keyboard;
  const petSide = beat.speaker === "pet" && showCast;
  const compactDialogue = !stage && keyboard;

  const dialogue = (
    <Animated.View style={[!stage && styles.liveDialogue, compactDialogue && { top: 52 },
      { alignItems: petSide ? "flex-end" : "center" }, {
      opacity: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
      transform: beat.moment === "retry"
        ? [{ translateX: pop.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -6, 6, -4, 4, 0] }) }]
        : [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
    }]}>
      <View accessibilityLiveRegion="polite" style={styles.bubble}>
        <View style={styles.speaker}>
          {speakerArt && <Artwork source={speakerArt} size={26} />}
          <Text style={styles.speakerName}>{speakerName}</Text>
          {speaking && <MaterialIcons name="graphic-eq" size={16} color={colors.purple} />}
        </View>
        <Text style={[styles.line, compactDialogue && styles.lineCompact]} numberOfLines={compactDialogue ? 3 : undefined}>{beat.line}</Text>
        {!!beat.detail && <Text style={styles.detail}>{beat.detail}</Text>}
        {failedKey === beat.key && <Text style={styles.note}>Audio is unavailable. Read along instead.</Text>}
        <View style={[styles.tail, petSide ? { right: 34 } : { left: "50%", marginLeft: -8 }]} />
      </View>
    </Animated.View>
  );
  const controls = (
    <View style={[styles.topBar, stage ? styles.stageControls : styles.liveControls]}>
      <SceneControl label="Pause adventure" source={storyIcons.pauseAdventure} onPress={() => { stop(); onPauseChange(true); }} />
      <View style={styles.titlePill}>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <View accessible accessibilityRole="progressbar" accessibilityLabel="Rescue progress"
          accessibilityValue={{ min: 0, max: total, now: Math.min(progress, total), text: `${progress} of ${total}` }} style={styles.pips}>
          {Array.from({ length: total }, (_, i) => <View key={i} style={[styles.pip, i < progress && styles.pipDone]} />)}
        </View>
      </View>
      <View style={styles.controls}>
        <SceneControl label="Replay dialogue" source={storyIcons.storyReplay} onPress={say} disabled={!audio || !beat.speech} />
        <SceneControl label={audio ? "Turn spoken audio off" : "Turn spoken audio on"} icon="volume-up" muted={!audio}
          onPress={() => update((v) => ({ ...v, settings: { ...v.settings, audio: !v.settings.audio } }))} />
      </View>
    </View>
  );

  return (
    <View style={[styles.scene, stage ? [styles.illustratedScene, { minHeight: sceneHeight }] : { height: sceneHeight }]}>
      {background && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, {
        transform: [{ scale: 1.12 }, { translateX: approach.interpolate({ inputRange: [0, 1], outputRange: [14, -14] }) }],
      }]}>
        <Image source={background} resizeMode="cover" accessible={false} style={styles.fill} />
      </Animated.View>}
      {!stage && success && !reduced && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.glow, {
        opacity: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.45, 0] }),
      }]} />}
      {stage && <>
        {controls}
        {dialogue}
        <Animated.View pointerEvents="none" style={[styles.stageArt, { opacity: enter }]}>
          {success && <Burst key={beat.key} />}
          <Artwork source={stage} width={Math.min(sceneWidth, 640)} height={Math.max(128, Math.round(sceneHeight * 0.62))} label={title} />
        </Animated.View>
      </>}
      {showCast && explorer && <Animated.View pointerEvents="none" style={[styles.explorer, {
        opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [-48, 0] }) }],
      }]}>
        <Artwork source={explorer} width={figure * 0.72} height={figure * 1.12} />
      </Animated.View>}
      {showCast && petArt && <Animated.View pointerEvents="none" style={[styles.pet, {
        transform: [{ translateX: approach.interpolate({ inputRange: [0, 1], outputRange: [sceneWidth * 0.14, 0] }) }],
      }]}>
        <Animated.View style={{ opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [56, 0] }) }] }}>
          <Artwork source={petArt} size={figure} label={`${petName}, ${petPose}`} />
        </Animated.View>
      </Animated.View>}
      {showCast && found && success && <Animated.View pointerEvents="none" style={[styles.found, {
        right: sceneWidth * 0.08 + figure * 0.8,
        transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
      }]}>
        <Artwork source={found} size={figure * 0.46} />
      </Animated.View>}
      {!stage && success && !keyboard && <View pointerEvents="none" style={[styles.burst, { top: sceneHeight * 0.42 }]}><Burst key={beat.key} /></View>}

      {!stage && dialogue}
      {!stage && controls}

      <Sheet visible={paused} title="Adventure paused" onClose={() => onPauseChange(false)}>
        <Text style={styles.pauseText}>Your progress is saved after every answer.</Text>
        <ButtonRow label="Keep playing" icon="arrow-forward" onPress={() => onPauseChange(false)} />
        <ButtonRow label="Exit adventure" description="Return to your journey map" icon="logout"
          onPress={() => { onPauseChange(false); onExit(); }} />
      </Sheet>
    </View>
  );
}

// Bespoke story illustrations sit on the white control; sheet stickers carry their own outline.
function SceneControl({ label, icon, source, onPress, disabled = false, muted = false }: Control) {
  const sticker = source === undefined ? glyphArt(icon) : undefined;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.control, !!sticker && styles.sticker, disabled && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.94 }] }]}>
    {source !== undefined ? <Artwork source={source} size={32} />
      : sticker ? <View style={muted && styles.muted}><Artwork source={sticker} size={44} /></View>
      : <MaterialIcons name={icon} size={24} color={colors.purpleDark} />}
    {muted && <View style={styles.mutedBadge}><Artwork source={ui.cancel} size={20} /></View>}
  </Pressable>;
}

/** The interaction half beneath a scene: game controls on a sheet that overlaps the scene edge. */
export function StoryPanel({ children }: { children: ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}

const styles = StyleSheet.create({
  scene: { width: "100%", overflow: "hidden", backgroundColor: "#cfe7ef" },
  fill: { width: "100%", height: "100%" },
  glow: { backgroundColor: "#fff3c4" },
  illustratedScene: { backgroundColor: "#e5f2ef", paddingBottom: 24 },
  stageArt: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingTop: 10 },
  explorer: { position: "absolute", left: "5%", bottom: 22 },
  pet: { position: "absolute", right: "8%", bottom: 24 },
  found: { position: "absolute", bottom: 26 },
  burst: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  topBar: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  liveControls: { position: "absolute", top: 8, left: 10, right: 10 },
  stageControls: { marginHorizontal: 10, marginTop: 8, marginBottom: 8 },
  controls: { flexDirection: "row", gap: 6 },
  sticker: { backgroundColor: "transparent", boxShadow: "none" },
  muted: { opacity: 0.5 },
  mutedBadge: { position: "absolute", right: -2, bottom: -2 },
  control: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#ffffffe6", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px #1d2f2b33" },
  titlePill: { flex: 1, minWidth: 0, alignItems: "center", gap: 5, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 16, backgroundColor: "#ffffffcc" },
  title: { maxWidth: "100%", fontSize: 12, fontWeight: "800", color: colors.ink },
  pips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 4 },
  pip: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#d8d0ea" },
  pipDone: { backgroundColor: colors.purple },
  liveDialogue: { position: "absolute", left: 12, right: 12, top: 60 },
  bubble: { maxWidth: "92%", minWidth: 150, backgroundColor: colors.white, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 14, gap: 4, boxShadow: "0 4px 14px #1d2f2b2e" },
  speaker: { flexDirection: "row", alignItems: "center", gap: 6 },
  speakerName: { fontSize: 12, fontWeight: "800", color: colors.purpleDark },
  line: { fontSize: 18, lineHeight: 24, fontWeight: "800", color: colors.ink },
  lineCompact: { fontSize: 15, lineHeight: 20 },
  detail: { fontSize: 14, lineHeight: 20, color: colors.muted },
  note: { fontSize: 12, color: "#8a3924" },
  tail: { position: "absolute", bottom: -7, width: 16, height: 16, backgroundColor: colors.white, transform: [{ rotate: "45deg" }] },
  panel: { flexGrow: 1, marginTop: -24, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 16, gap: 12, backgroundColor: colors.paper, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  pauseText: { fontSize: 15, lineHeight: 22, color: colors.ink },
});
