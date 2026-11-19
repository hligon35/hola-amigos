import { useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";
import { useGame } from "../game/store";
import {
  localDialogue,
  validDialogue,
  type Character as CharacterName,
  type GameEvent,
} from "../game/dialogue";
import { Mascot, Enter } from "./Playful";
import { Action, Body, Card } from "./ui";
import * as Speech from "expo-speech";
import { useAudioPlayer } from "expo-audio";
import { approvedLines } from "../game/dialogue";
import { characterRecording } from "../game/recorded-speech";
import { chooseSpeechVoice, speechProfiles, type SpeechRole } from "../game/voices";
export function Character({
  event,
  mission = "dock",
  character = "axolotl",
  companion,
  pet = false,
}: {
  companion?: string;
  pet?: boolean;
  event: GameEvent;
  mission?: string;
  character?: CharacterName;
}) {
  const { save } = useGame();
  const [speaking, setSpeaking] = useState(false);
  const clipPlayer = useAudioPlayer(null);
  const speechGeneration = useRef(0);
  const [response, setResponse] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const responseKey = `${event}/${mission}/${character}/${save.settings.ai}/${save.settings.reducedMotion}`;
  const line = response?.key === responseKey ? response.text : "";
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    const started = Date.now();
    const fallback = localDialogue(event, undefined, character);
    const deadline = setTimeout(() => controller.abort(), 2200);
    const run = async () => {
      let result = fallback;
      if (save.settings.ai) {
        try {
          const base =
            Platform.OS === "web"
              ? ""
              : (process.env.EXPO_PUBLIC_API_BASE_URL ??
                "https://hola.alphazonelabs.com");
          const response = await fetch(`${base}/api/dialogue`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event,
              character,
              mission,
              streakBand: "learning",
            }),
            signal: controller.signal,
          });
          if (response.ok) {
            const data: unknown = await response.json();
            if (validDialogue(data, event, character)) result = data;
          }
        } catch {
          /* Local dialogue keeps the game playable offline. */
        }
      }
      clearTimeout(deadline);
      if (!live) return;
      timer = setTimeout(
        () => {
          if (live) setResponse({ key: responseKey, text: result.line });
        },
        save.settings.reducedMotion
          ? 0
          : Math.max(0, result.delayMs - (Date.now() - started)),
      );
    };
    void run();
    return () => {
      live = false;
      clearTimeout(deadline);
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    event,
    mission,
    character,
    save.settings.ai,
    save.settings.reducedMotion,
    responseKey,
  ]);
  useEffect(() => () => {
    speechGeneration.current++;
    void Speech.stop();
    clipPlayer.pause();
  }, [clipPlayer]);
  // Clear the speaking pose during render when audio is switched off;
  // the effect below only silences the external speech and clip players.
  const [prevAudio, setPrevAudio] = useState(save.settings.audio);
  if (prevAudio !== save.settings.audio) {
    setPrevAudio(save.settings.audio);
    if (!save.settings.audio) setSpeaking(false);
  }
  useEffect(() => {
    if (!save.settings.audio) {
      speechGeneration.current++;
      void Speech.stop();
      clipPlayer.pause();
    }
  }, [save.settings.audio, line, clipPlayer]);
  return (
    <Card color="#eee7fa">
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <Mascot
          small
          kind={character}
          companion={companion}
          mission={pet ? mission : undefined}
          mood={
            speaking ? "speaking" : !line
              ? "thinking"
              : event === "correct" || event === "rescue"
                ? "celebrate"
                : event === "retry" ? "encouraging" : "happy"
          }
        />
        <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
          <Body>
            {character === "axolotl" && !pet
              ? `Your ${companion ?? "Coral axolotl"} companion`
              : character === "keeper"
                ? "The market keeper"
                : `Your ${character} friend`}
          </Body>
          <Enter key={line || "thinking"}>
            <Body>{line || "Thinking…"}</Body>
          </Enter>
        </View>
      </View>
      {save.settings.audio && !!line && (
        <Action
          label="Hear your friend"

          icon="volume-up"
          secondary
          onPress={async () => {
            const generation = ++speechGeneration.current;
            await Speech.stop();
            if (generation !== speechGeneration.current) return;
            const role: SpeechRole = character === "axolotl" && companion
              ? `companion-${companion.trim().split(/\s+/)[0].toLowerCase()}` as SpeechRole
              : character;
            const profile = speechProfiles[role] ?? speechProfiles[character];
            const identity = character === "axolotl"
              ? (companion?.trim().split(/\s+/)[0].toLowerCase() ?? "coral")
              : character === "keeper" ? "keeper"
              : pet && mission ? `pet-${mission}`
              : character === "puppy" ? "pet-dock" : "pet-cafe";
            const variant = approvedLines(event, character).indexOf(line) + 1;
            const recording = variant > 0 ? characterRecording(identity, event, variant) : undefined;
            clipPlayer.pause();
            if (recording) {
              clipPlayer.replace(recording);
              clipPlayer.play();
              setSpeaking(true);
              return;
            }
            const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
            if (generation !== speechGeneration.current) return;
            Speech.speak(line, {
              language: profile.language,
              voice: chooseSpeechVoice(voices, profile.language, profile.voiceSlot),
              rate: profile.rate,
              pitch: profile.pitch,
              onStart: () => { if (generation === speechGeneration.current) setSpeaking(true); },
              onDone: () => { if (generation === speechGeneration.current) setSpeaking(false); },
              onStopped: () => { if (generation === speechGeneration.current) setSpeaking(false); },
              onError: () => { if (generation === speechGeneration.current) setSpeaking(false); },
            });
          }}
        />
      )}
    </Card>
  );
}

