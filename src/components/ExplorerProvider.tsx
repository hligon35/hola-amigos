import { createContext, useContext, type ReactNode } from "react";
import { useGlobalSearchParams } from "expo-router";
import { useGame } from "../game/store";

const ExplorerContext = createContext<string | undefined>(undefined);

/** Share the validated route explorer without changing the saved-game format. */
export function ExplorerProvider({ children }: { children: ReactNode }) {
  const { id } = useGlobalSearchParams<{ id?: string | string[] }>();
  const { save } = useGame();
  const routeId = Array.isArray(id) ? id[0] : id;
  const validId = save.players.some((p) => p.id === routeId) ? routeId : undefined;
  return <ExplorerContext.Provider value={validId}>{children}</ExplorerContext.Provider>;
}

export const useExplorerId = () => useContext(ExplorerContext);
