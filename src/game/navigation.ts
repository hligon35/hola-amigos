import { missions } from "./content.ts";
import { runFor, unlocked, type Player, type Save } from "./model.ts";

export const tabs = [
  { key: "home", label: "Home", path: "/journey", icon: "home" },
  { key: "explore", label: "Explore", path: "/explore", icon: "explore" },
  { key: "play", label: "Practice", path: "/play", icon: "school" },
  { key: "pets", label: "Pets", path: "/sanctuary", icon: "pets" },
  { key: "family", label: "Family", path: "/family", icon: "family-restroom" },
] as const;
export type Tab = (typeof tabs)[number]["key"];

export function resumeExplorer(save: Save) {
  return save.players.find((p) => p.id === save.activeExplorerId)
    ?? save.players.find((p) => p.avatar)
    ?? save.players[0];
}

export function explorerDestination(player: Player) {
  return { pathname: player.avatar ? "/journey" as const : "/characters" as const, params: { id: player.id } };
}

export function activeTab(path: string): Tab | undefined {
  if (["/explore", "/mission", "/adventure"].includes(path)) return "explore";
  if (["/play", "/games", "/practice", "/speaking", "/listening"].includes(path)) return "play";
  if (path === "/sanctuary") return "pets";
  if (["/family", "/settings"].includes(path)) return "family";
  if (path === "/journey") return "home";
  return undefined;
}

/** Use the actual unlock rules, including difficulty gates, when offering Continue. */
export function nextAdventure(player: Player) {
  return missions.find((mission) => unlocked(player, mission.id) && !runFor(player, mission.id).completed);
}

export function parentRoute(path: string) {
  if (["/mission", "/adventure"].includes(path)) return "/explore" as const;
  if (["/games", "/practice", "/speaking", "/listening"].includes(path)) return "/play" as const;
  if (path === "/settings") return "/family" as const;
  if (path === "/characters") return "/" as const;
  return undefined;
}

