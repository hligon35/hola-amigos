import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { advancePetCare, decode, emptySave, type Player, type Save } from "./model";
const KEY = "hola-amigos.save.v1";
type Store = {
  save: Save;
  ready: boolean;
  error: string;
  retry: () => void;
  flush: () => Promise<void>;
  update: (fn: (save: Save) => Save) => void;
  player: (id: string) => Player | undefined;
};
const Context = createContext<Store | null>(null);
export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<Save>(emptySave);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const hydrated = useRef(false);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (hydrated.current) return;
    let live = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const data = raw ? decode(raw) : emptySave();
        if (live) {
          setSave(data);
          hydrated.current = true;
          setReady(true);
          setError("");
        }
      })
      .catch(() => {
        if (live)
          setError(
            "Your saved adventure could not be loaded. Retry to protect existing progress.",
          );
      });
    return () => {
      live = false;
    };
  }, [revision]);
  useEffect(() => {
    if (!ready || !hydrated.current) return;
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(KEY, JSON.stringify(save)))
      .then(() => setError(""))
      .catch(() =>
        setError(
          "Progress is on this screen but could not be saved. Tap Retry save before closing.",
        ),
      );
  }, [save, ready, revision]);
  useEffect(() => {
    if (!ready || !save.players.some((player) => player.pets.length)) return;
    const tick = () => {
      if (AppState.currentState === "background" || AppState.currentState === "inactive") return;
      const now = Date.now();
      const rolls = new Map(save.players.map((player) => [
        player.id, { pet: Math.random(), delay: Math.random(), need: Math.random() },
      ]));
      setSave((current) => advancePetCare(current, now, (id) => rolls.get(id) ?? { pet: 0.5, delay: 0.5, need: 0.5 }));
    };
    tick();
    const timer = setInterval(tick, 1_000);
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") tick(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, [ready, save.players]);
  return (
    <Context.Provider
      value={{
        save,
        ready,
        error,
        retry: () => setRevision((x) => x + 1),
        flush: async () => {
          if (!hydrated.current) throw new Error("Save not ready");
          const write = queue.current.then(() =>
            AsyncStorage.setItem(KEY, JSON.stringify(save)),
          );
          queue.current = write.catch(() => {
            setError(
              "Progress could not be saved. Keep the app open and retry.",
            );
          });
          await write;
        },
        update: (fn) => {
          if (hydrated.current) setSave(fn);
        },
        player: (id) => save.players.find((p) => p.id === id),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useGame() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing GameProvider");
  return context;
}
