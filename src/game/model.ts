import { challenges, getMission, items, missions } from "./content.ts";
export type Progress = {
  attempts: number;
  correct: number;
  level: number;
  due: number;
};
export type Run = {
  step: number;
  solved: boolean;
  completed: boolean;
  misses: number;
  helped: boolean;
};
export type Pet = {
  mission: string;
  name: string;
  bed: string;
  outfit: string;
};
export type Player = {
  id: string;
  name: string;
  guided: boolean;
  companion: string;
  coins: number;
  skills: Record<string, Progress>;
  runs: Record<string, Run>;
  pets: Pet[];
  inventory: string[];
  decoration: string;
  activity: Record<string, string[]>;
  dailyClaims: string[];
  care: Record<string, string[]>;
};
export type Save = {
  version: 2;
  players: Player[];
  settings: {
    audio: boolean;
    sfx: boolean;
    haptics: boolean;
    reducedMotion: boolean;
    ai: boolean;
    dailyGoal: number;
  };
  siblingClaimed: boolean;
};
export const companions = ["Coral axolotl", "Moon axolotl", "Sunny axolotl"];
export const emptySave = (): Save => ({
  version: 2,
  players: [],
  settings: {
    sfx: true,
    haptics: false,
    audio: true,
    reducedMotion: false,
    ai: false,
    dailyGoal: 5,
  },
  siblingClaimed: false,
});
export const dayKey = (now = Date.now()) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const emptyRun = (): Run => ({
  step: 0,
  solved: false,
  completed: false,
  misses: 0,
  helped: false,
});
export const runFor = (p: Player, id: string): Run => p.runs[id] ?? emptyRun();
export function createPlayer(name: string, id: string): Player {
  return {
    id,
    name: name.trim(),
    guided: true,
    companion: companions[0],
    coins: 0,
    skills: {},
    runs: {},
    pets: [],
    inventory: [],
    decoration: "",
    activity: {},
    dailyClaims: [],
    care: {},
  };
}
export const unlocked = (p: Player, id: string) => {
  const i = missions.findIndex((m) => m.id === id);
  return i === 0 || (i > 0 && !!p.runs[missions[i - 1].id]?.completed);
};
export const skillKey = (mission: string, challenge: string) =>
  `${mission}/${challenge}`;
function record(
  p: Player,
  key: string,
  correct: boolean,
  helped: boolean,
  now: number,
): Player {
  const previous = p.skills[key] ?? {
    attempts: 0,
    correct: 0,
    level: 0,
    due: 0,
  };
  const dueNow = previous.attempts === 0 || previous.due <= now;
  const level = !correct
    ? 0
    : helped
      ? Math.max(previous.level - 1, 0)
      : dueNow
        ? Math.min(previous.level + 1, 5)
        : previous.level;
  const days = [0, 1, 3, 7, 14, 30];
  const progress = {
    attempts: previous.attempts + 1,
    correct: previous.correct + Number(correct),
    level,
    due:
      correct && !helped && !dueNow
        ? previous.due
        : now + (correct ? Math.max(0.01, days[level]) * 86400000 : 60000),
  };
  const day = dayKey(now);
  const today = p.activity[day] ?? [];
  return {
    ...p,
    skills: { ...p.skills, [key]: progress },
    activity: {
      ...p.activity,
      [day]: correct && !today.includes(key) ? [...today, key] : today,
    },
  };
}
export function answer(
  p: Player,
  correct: boolean,
  mission = "dock",
  now = Date.now(),
): Player {
  const m = getMission(mission);
  const r = runFor(p, mission);
  if (!m || !unlocked(p, mission) || r.solved) return p;
  const q = m.challenges[r.step];
  if (!q) return p;
  const result = record(
    p,
    skillKey(mission, q.id),
    correct,
    r.helped || r.misses > 0,
    now,
  );
  return {
    ...result,
    runs: {
      ...result.runs,
      [mission]: { ...r, solved: correct, misses: r.misses + Number(!correct) },
    },
  };
}
export function help(p: Player, mission: string): Player {
  const r = runFor(p, mission);
  return { ...p, runs: { ...p.runs, [mission]: { ...r, helped: true } } };
}
export function advance(p: Player, mission = "dock"): Player {
  const m = getMission(mission);
  const r = runFor(p, mission);
  if (!m || !r.solved || !unlocked(p, mission)) return p;
  if (r.step < m.challenges.length - 1)
    return {
      ...p,
      runs: {
        ...p.runs,
        [mission]: {
          ...r,
          step: r.step + 1,
          solved: false,
          helped: false,
          misses: 0,
        },
      },
    };
  return {
    ...p,
    coins: p.coins + (r.completed ? 0 : m.reward),
    pets: r.completed
      ? p.pets
      : [...p.pets, { mission, name: m.pet, bed: "Cozy bed", outfit: "" }],
    runs: { ...p.runs, [mission]: { ...emptyRun(), completed: true } },
  };
}
export function reviewAnswer(
  p: Player,
  key: string,
  correct: boolean,
  helped = false,
  now = Date.now(),
) {
  if (
    !p.skills[key] ||
    !missions.some((m) =>
      m.challenges.some((q) => skillKey(m.id, q.id) === key),
    )
  )
    return p;
  return record(p, key, correct, helped, now);
}
export function dueQuestions(p: Player, now = Date.now()) {
  return missions
    .flatMap((m) =>
      m.challenges.map((q) => ({
        mission: m.id,
        q,
        key: skillKey(m.id, q.id),
      })),
    )
    .filter((x) => p.skills[x.key] && p.skills[x.key].due <= now)
    .sort((a, b) => p.skills[a.key].due - p.skills[b.key].due);
}
export function buy(p: Player, id: string): Player {
  const item = items.find((x) => x.id === id);
  if (!item || p.inventory.includes(id) || p.coins < item.cost) return p;
  return { ...p, coins: p.coins - item.cost, inventory: [...p.inventory, id] };
}
export function claimDaily(p: Player, goal: number, now = Date.now()): Player {
  const day = dayKey(now);
  if (p.dailyClaims.includes(day) || (p.activity[day]?.length ?? 0) < goal)
    return p;
  return { ...p, coins: p.coins + 10, dailyClaims: [...p.dailyClaims, day] };
}
export function claimSibling(save: Save): Save {
  if (
    save.siblingClaimed ||
    save.players.filter((p) => p.runs.dock?.completed).length < 2
  )
    return save;
  return {
    ...save,
    siblingClaimed: true,
    players: save.players.map((p) =>
      p.runs.dock?.completed ? { ...p, coins: p.coins + 20 } : p,
    ),
  };
}
export function careFor(
  p: Player,
  mission: string,
  activity: string,
  now = Date.now(),
): Player {
  if (!p.pets.some((x) => x.mission === mission)) return p;
  const key = `${dayKey(now)}/${mission}`;
  const tasks = p.care[key] ?? [];
  if (tasks.includes(activity)) return p;
  return { ...p, care: { ...p.care, [key]: [...tasks, activity] } };
}
export function badges(p: Player) {
  const count = Object.values(p.runs).filter((x) => x.completed).length;
  return [
    count >= 1 ? "First rescue" : "",
    count >= 3 ? "Cove explorer" : "",
    count === missions.length ? "Festival friend" : "",
    Object.values(p.skills).some((x) => x.level >= 3) ? "Memory star" : "",
    p.inventory.length >= 3 ? "Sanctuary stylist" : "",
  ].filter(Boolean);
}
export function decode(raw: string): Save {
  const v = JSON.parse(raw);
  if (
    !v ||
    ![1, 2].includes(v.version) ||
    !Array.isArray(v.players) ||
    v.players.length > 12
  )
    throw new Error("Unsupported save");
  if (v.version === 1) {
    v.players = v.players.map((old: Record<string, unknown>) => {
      const p = createPlayer(String(old.name ?? ""), String(old.id ?? ""));
      for (const [category, stats] of Object.entries(
        (old.skills ?? {}) as Record<
          string,
          { attempts: number; correct: number }
        >,
      )) {
        const first = challenges.find((q) => q.skill === category);
        if (first)
          p.skills[skillKey("dock", first.id)] = { ...stats, level: 0, due: 0 };
      }
      const step = Number(old.step);
      if (!Number.isInteger(step) || step < 0 || step >= challenges.length)
        throw new Error("Invalid mission");
      return {
        ...p,
        guided: old.guided,
        companion: old.companion,
        coins: old.coins,
        runs: { dock: { ...emptyRun(), step, completed: old.completed } },
        pets: old.completed
          ? [{ mission: "dock", name: old.petName, bed: old.bed, outfit: "" }]
          : [],
      };
    });
    v.settings = emptySave().settings;
    v.siblingClaimed = false;
    v.version = 2;
  }
  if (v.settings && typeof v.settings === "object") {
    if (v.settings.sfx === undefined) v.settings.sfx = true;
    if (v.settings.haptics === undefined) v.settings.haptics = false;
  }
  const fail = () => {
    throw new Error("Invalid save");
  };
  const obj = (x: unknown) => !!x && typeof x === "object" && !Array.isArray(x);
  const text = (x: unknown, max = 40) =>
    typeof x === "string" && x.length <= max;
  const integer = (x: unknown, max = 1e9) =>
    Number.isInteger(x) && Number(x) >= 0 && Number(x) <= max;
  if (
    !obj(v.settings) ||
    typeof v.settings.audio !== "boolean" ||
    typeof v.settings.sfx !== "boolean" ||
    typeof v.settings.haptics !== "boolean" ||
    typeof v.settings.reducedMotion !== "boolean" ||
    typeof v.settings.ai !== "boolean" ||
    ![3, 5, 8].includes(v.settings.dailyGoal) ||
    typeof v.siblingClaimed !== "boolean"
  )
    fail();
  const ids = new Set();
  for (const p of v.players) {
    if (
      !obj(p) ||
      !text(p.id, 80) ||
      !p.id ||
      ids.has(p.id) ||
      !text(p.name, 20) ||
      !p.name.trim() ||
      typeof p.guided !== "boolean" ||
      !companions.includes(p.companion) ||
      !integer(p.coins) ||
      !obj(p.runs) ||
      !obj(p.skills) ||
      !Array.isArray(p.pets) ||
      !Array.isArray(p.inventory) ||
      !obj(p.activity) ||
      !Array.isArray(p.dailyClaims) ||
      !obj(p.care) ||
      !text(p.decoration)
    )
      fail();
    ids.add(p.id);
    for (const [id, r] of Object.entries(p.runs) as [string, Run][]) {
      const m = getMission(id);
      if (
        !m ||
        !obj(r) ||
        !integer(r.step, m.challenges.length - 1) ||
        typeof r.solved !== "boolean" ||
        typeof r.completed !== "boolean" ||
        typeof r.helped !== "boolean" ||
        !integer(r.misses)
      )
        fail();
    }
    for (const [key, s] of Object.entries(p.skills) as [string, Progress][]) {
      if (
        !missions.some((m) =>
          m.challenges.some((q) => skillKey(m.id, q.id) === key),
        ) ||
        !obj(s) ||
        !integer(s.attempts) ||
        !integer(s.correct) ||
        s.correct > s.attempts ||
        !integer(s.level, 5) ||
        !Number.isFinite(s.due) ||
        s.due < 0
      )
        fail();
    }
    if (
      new Set(p.inventory).size !== p.inventory.length ||
      p.inventory.some((id: unknown) => !items.some((x) => x.id === id))
    )
      fail();
    if (
      p.decoration &&
      !items.some(
        (x) =>
          x.id === p.decoration &&
          x.type === "decoration" &&
          p.inventory.includes(x.id),
      )
    )
      fail();
    const petIds = new Set();
    for (const pet of p.pets) {
      if (
        !obj(pet) ||
        !getMission(pet.mission) ||
        !p.runs[pet.mission]?.completed ||
        petIds.has(pet.mission) ||
        !text(pet.name, 20) ||
        !pet.name.trim() ||
        !["Cozy bed", "Ocean bed", "Sunny bed"].includes(pet.bed) ||
        !text(pet.outfit) ||
        (pet.outfit &&
          !items.some(
            (x) =>
              x.id === pet.outfit &&
              x.type === "outfit" &&
              p.inventory.includes(x.id),
          ))
      )
        fail();
      petIds.add(pet.mission);
    }
    for (const [i, m] of missions.entries())
      if (
        p.runs[m.id]?.completed &&
        (!petIds.has(m.id) || (i > 0 && !p.runs[missions[i - 1].id]?.completed))
      )
        fail();
    for (const [day, entries] of Object.entries(p.activity)) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        !Array.isArray(entries) ||
        entries.some((k) => typeof k !== "string" || !p.skills[k]) ||
        new Set(entries).size !== entries.length
      )
        fail();
    }
    if (
      p.dailyClaims.some(
        (d: unknown) => typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d),
      )
    )
      fail();
    for (const [key, tasks] of Object.entries(p.care)) {
      if (
        !/^\d{4}-\d{2}-\d{2}\/[a-z]+$/.test(key) ||
        !Array.isArray(tasks) ||
        tasks.some((x) => !["food", "play", "rest"].includes(x))
      )
        fail();
    }
  }
  return v as Save;
}
