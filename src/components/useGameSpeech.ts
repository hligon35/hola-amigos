import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { createAudioPlayer } from "expo-audio";
import * as Speech from "expo-speech";
import { createSpeechController, type SpeechRequest } from "../game/speech-controller";
import { speechRecording } from "../game/speech";
import { playbackSession } from "./audioSession";

const playback = createSpeechController({
  createPlayer: (source) => createAudioPlayer(source, { updateInterval: 100 }),
  stopDevice: () => Speech.stop(),
  speakDevice: (text, options) => Speech.speak(text, options),
});

/** Used before microphone recording or user-recording playback. */
export const stopGameSpeech = () => playback.stop();

export function useGameSpeech(enabled = true) {
  const owner = useRef(Symbol("speech owner"));
  const allowed = useRef(enabled);
  useEffect(() => {
    allowed.current = enabled;
    if (!enabled) playback.stop(owner.current);
  }, [enabled]);
  const stop = useCallback(() => playback.stop(owner.current), []);
  useEffect(() => {
    const subscription = AppState?.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    return () => { subscription?.remove(); stop(); };
  }, [stop]);
  useFocusEffect(useCallback(() => () => stop(), [stop]));
  const play = useCallback((request: Omit<SpeechRequest, "source"> & { id?: string; voice?: string }) => {
    if (!allowed.current) return Promise.resolve("stopped" as const);
    void playbackSession();
    const recording = speechRecording(request);
    return playback.play(owner.current, { ...request, text: recording?.text ?? request.text, source: recording?.source });
  }, []);
  return { play, stop };
}
