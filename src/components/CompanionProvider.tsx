import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useFocusEffect } from "expo-router";

type Hint = { owner: string; text: string; used: boolean; disabled: boolean; onHint: () => void; event: "welcome" | "correct" | "retry"; mission: string };
const HintContext = createContext<Hint | null>(null);
const RegisterContext = createContext<Dispatch<SetStateAction<Hint | null>>>(() => {});

export function CompanionProvider({ children }: { children: ReactNode }) {
  const [hint, setHint] = useState<Hint | null>(null);
  return <RegisterContext.Provider value={setHint}><HintContext.Provider value={hint}>{children}</HintContext.Provider></RegisterContext.Provider>;
}

/** Only the focused exercise can offer a clue; opening help never awards progress. */
export function useCompanionHint({ text, used, disabled, onHint, event, mission }: Omit<Hint, "owner">) {
  const register = useContext(RegisterContext);
  const owner = useId();
  const callback = useRef(onHint);
  useEffect(() => { callback.current = onHint; }, [onHint]);
  useFocusEffect(useCallback(() => {
    register({ owner, text, used, disabled, event, mission, onHint: () => callback.current() });
    return () => register((current) => current?.owner === owner ? null : current);
  }, [register, owner, text, used, disabled, event, mission]));
}

export const useCompanion = () => useContext(HintContext);
