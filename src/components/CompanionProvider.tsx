import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useFocusEffect } from "expo-router";

type Hint = { owner: string; text: string; used: boolean; onHint: () => void };
const HintContext = createContext<Hint | null>(null);
const RegisterContext = createContext<Dispatch<SetStateAction<Hint | null>>>(() => {});

export function CompanionProvider({ children }: { children: ReactNode }) {
  const [hint, setHint] = useState<Hint | null>(null);
  return <RegisterContext.Provider value={setHint}><HintContext.Provider value={hint}>{children}</HintContext.Provider></RegisterContext.Provider>;
}

/** Only the focused exercise can offer a clue; opening help never awards progress. */
export function useCompanionHint({ available, text, used, onHint }: Omit<Hint, "owner"> & { available: boolean }) {
  const register = useContext(RegisterContext);
  const owner = useId();
  const callback = useRef(onHint);
  useEffect(() => { callback.current = onHint; }, [onHint]);
  useFocusEffect(useCallback(() => {
    if (!available) return;
    register({ owner, text, used, onHint: () => callback.current() });
    return () => register((current) => current?.owner === owner ? null : current);
  }, [register, owner, available, text, used]));
}

export const useCompanion = () => useContext(HintContext);
