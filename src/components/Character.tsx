import { useEffect, useState } from "react";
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
import { useGameSpeech } from "./useGameSpeech";
import { characterVoice } from "../game/speech";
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
  const { play, stop } = useGameSpeech(save.settings.audio);
  const [speaking, setSpeaking] = useState(false);
  const [response, setResponse] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const responseKey = `${event}/${mission}/${character}/${save.settings.ai}/${save.settings.reducedMotion}`;
  const line = response?.key === responseKey ? response.text : "";
  useEffect(() => { stop(); }, [responseKey, companion, stop]);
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
            await play({ text: line, voice: characterVoice({ companion, mission, character, pet }), language: "en-US", rate: 0.9,
              onStart: () => setSpeaking(true),
              onDone: () => setSpeaking(false),
              onStopped: () => setSpeaking(false),
              onError: () => setSpeaking(false),
            });
          }}
        />
      )}
    </Card>
  );
}

