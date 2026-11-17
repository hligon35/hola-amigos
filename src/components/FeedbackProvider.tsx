import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useGame } from "../game/store";
type FeedbackType = "success" | "retry" | "reward";
const Context = createContext<{
  reduced: boolean;
  signal: (type: FeedbackType) => void;
}>({ reduced: true, signal: () => {} });
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { save } = useGame();
  const [systemReduced, setSystemReduced] = useState(true);
  const success = useAudioPlayer(require("../../assets/sounds/success.wav"));
  const retry = useAudioPlayer(require("../../assets/sounds/retry.wav"));
  const reward = useAudioPlayer(require("../../assets/sounds/reward.wav"));
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (live) setSystemReduced(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setSystemReduced,
    );
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (!save.settings.sfx) {
      success.pause();
      retry.pause();
      reward.pause();
    }
  }, [save.settings.sfx, success, retry, reward]);
  const signal = (type: FeedbackType) => {
    if (save.settings.sfx) {
      const player =
        type === "success" ? success : type === "retry" ? retry : reward;
      success.pause();
      retry.pause();
      reward.pause();
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    }
    if (save.settings.haptics && Platform.OS !== "web")
      void Haptics.notificationAsync(
        type === "retry"
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
  };
  return (
    <Context.Provider
      value={{ reduced: systemReduced || save.settings.reducedMotion, signal }}
    >
      {children}
    </Context.Provider>
  );
}
export const useFeedback = () => useContext(Context);
