import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform, Text } from "react-native";
import { useFocusEffect } from "expo-router";
import {
  AudioModule,
  RecordingPresets,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { File } from "expo-file-system";
import * as Speech from "expo-speech";
import { useGameSpeech, stopGameSpeech } from "./useGameSpeech";
import { playbackSession, recordingSession } from "./audioSession";
import { speechRecording } from "../game/speech";
import { Action, Card, Title } from "./ui";
import { InfoNote, StatTiles } from "./InfoPanels";
import { layout } from "./theme";
export function SpeakingPractice({ phrase, speechId, audio = true }: { phrase: string; speechId?: string; audio?: boolean }) {
  const { play: playExample, stop: stopExample } = useGameSpeech(audio);
  const spokenExample = speechRecording({ id: speechId, text: phrase })?.text;
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const status = useAudioRecorderState(recorder, 200);
  const playback = useAudioPlayer();
  const [uri, setUri] = useState("");
  const [fileCount, setFileCount] = useState(0);
  const [clipMs, setClipMs] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const active = useRef(false);
  const lock = useRef(false);
  const discarded = useRef(new Set<string>());
  const files = useRef(new Set<string>());
  const erase = useCallback(async () => {
    try {
      if (recorder.isRecording) await recorder.stop();
    } catch {
      /* Recorder may already be released. */
    }
    try {
      playback.pause();
      playback.replace(null);
    } catch {
      /* Player may be released on unmount. */
    }
    for (const path of files.current) {
      discarded.current.add(path);
      try {
        if (Platform.OS === "web") URL.revokeObjectURL(path);
        else {
          const file = new File(path);
          if (file.exists) file.delete();
        }
        files.current.delete(path);
      } catch {
        /* Retain failed deletions for the next explicit retry. */
      }
    }
    setFileCount(files.current.size);
    setClipMs(0);
    await playbackSession();
  }, [recorder, playback]);
  useEffect(() => {
    if (
      !status.isRecording &&
      status.durationMillis > 0 &&
      status.url &&
      !discarded.current.has(status.url)
    ) {
      files.current.add(status.url);
      const path = status.url;
      const length = status.durationMillis;
      const timer = setTimeout(() => {
        if (active.current) {
          // Also covers the automatic stop at 30 seconds.
          setUri(path);
          setClipMs(length);
          setMessage("Ready to play back. Delete this clip or leave the screen to discard it.");
          void playbackSession();
        } else void erase();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [status.isRecording, status.durationMillis, status.url, erase]);
  useFocusEffect(
    useCallback(() => {
      active.current = true;
      const sub = AppState.addEventListener("change", (state) => {
        if (state !== "active") {
          active.current = false;
          void erase().then(() => {
            setUri("");
            setMessage("Recording cleared when the app left the foreground.");
          });
        } else active.current = true;
      });
      return () => {
        active.current = false;
        sub.remove();
        stopExample();
        void erase();
      };
    }, [erase, stopExample]),
  );
  const act = async (fn: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await fn();
    } catch {
      await erase();
      setUri("");
      setMessage(
        "Audio could not start. Check microphone access in device or browser settings, then try again. You can continue without recording.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Card>
      <Title>Listen, repeat, compare</Title>
      <InfoNote icon="record-voice-over" title="Your Spanish phrase" tone="lavender">
        <Text accessibilityLanguage="es-MX" style={layout.section}>{phrase}</Text>
        {spokenExample && spokenExample !== phrase && <>
          <Text style={layout.small}>Spoken example</Text>
          <Text accessibilityLanguage="es-MX" style={layout.section}>{spokenExample}</Text>
          <Text style={layout.small}>Use your own name when you practise.</Text>
        </>}
      </InfoNote>
      <Action
        label="Hear the example"
        icon="volume-up"
        disabled={!audio || busy || status.isRecording}
        onPress={() => {
          playback.pause();
          void playExample({ id: speechId, text: phrase, language: "es-MX", rate: 0.8 });
        }}
      />
      {!consent && (
        <>
          <InfoNote icon="lock-outline" title="Recording is optional" tone="cream">
            Clips stay on this device for this session. They are never uploaded or included in backups. You can listen back without a pronunciation score. Recording is never required for progress.
          </InfoNote>
          <Action label="Enable microphone practice for this session" icon="mic" onPress={() => setConsent(true)} />
        </>
      )}
      {consent && (
        <Action
          label={
            status.isRecording ? "Stop recording" : "Record up to 30 seconds"
          }
          icon={status.isRecording ? "stop" : "mic"}
          disabled={busy}
          onPress={() =>
            void act(async () => {
              if (recorder.isRecording) {
                setClipMs(status.durationMillis);
                await recorder.stop();
                const path = recorder.uri;
                if (path) {
                  files.current.add(path);
                  setUri(path);
                  playback.replace(path);
                }
                await playbackSession();
                setMessage(
                  "Ready to play back. Delete this clip or leave the screen to discard it.",
                );
                return;
              }
              await erase();
              setUri("");
              const permission =
                await AudioModule.requestRecordingPermissionsAsync();
              if (!permission.granted || !active.current) {
                setMessage(
                  "Microphone access was not enabled. You can still listen and repeat without recording.",
                );
                return;
              }
              stopGameSpeech();
              await Speech.stop();
              await recordingSession();
              await recorder.prepareToRecordAsync();
              if (recorder.uri) files.current.add(recorder.uri);
              if (!active.current) {
                await erase();
                return;
              }
              recorder.record({ forDuration: 30 });
              setMessage("Recording. Stop whenever you are ready.");
            })
          }
        />
      )}
      {(status.isRecording ? status.durationMillis : clipMs) > 0 && (
        <StatTiles stats={[{ label: status.isRecording ? "Recording time" : "Clip length",
          value: `${Math.max(1, Math.min(30, Math.round((status.isRecording ? status.durationMillis : clipMs) / 1000)))} s` }]} />
      )}
      {!status.isRecording && (uri || fileCount > 0) && (
        <>
          <Action
            label="Play my recording"
            icon="volume-up"
            disabled={busy || !uri}
            onPress={() =>
              void act(async () => {
                const path = uri;
                if (path) {
                  stopExample();
                  files.current.add(path);
                  playback.replace(path);
                  playback.play();
                }
              })
            }
          />
          <Action
            label="Delete recording"
            icon="delete"
            disabled={busy}
            onPress={() =>
              void act(async () => {
                await erase();
                setUri("");
                setMessage(
                  files.current.size
                    ? "The clip could not be deleted. Try Delete again before leaving."
                    : "Recording deleted.",
                );
              })
            }
          />
        </>
      )}
      {!!message && <InfoNote icon="info-outline">
        <Text accessibilityLiveRegion="polite" style={layout.small}>{message}</Text>
      </InfoNote>}
    </Card>
  );
}
