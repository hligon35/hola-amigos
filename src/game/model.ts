import { challenges, getMission, items, missions, normalize } from "./content.ts";
import { difficulties, type DifficultyId } from "./difficulties.ts";
export type Evidence = "recognition" | "recall";
export type Progress = {
  recallDays: string[];
  forms: Evidence[];
  firstShells: number;
  reviewShells: number;
  masteryPaid: boolean;
  rewardDay: string;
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
export const careNeeds = ["food", "play", "rest"] as const;
export type CareNeed = (typeof careNeeds)[number];
export const careQuestions = {
  food: { label: "Snack", action: "Snack time", prompt: "Which Spanish word means “food”?", correct: "Comida", spanish: "Comida, por favor", recording: "care/1" },
  play: { label: "Play", action: "Play together", prompt: "Which Spanish word means “to play”?", correct: "Jugar", spanish: "Vamos a jugar", recording: "care/2" },
  rest: { label: "Rest", action: "Cozy rest", prompt: "Which Spanish word means “to rest”?", correct: "Descansar", spanish: "Quiero descansar", recording: "care/3" },
} as const;

export type Pet = {
  careRequest?: { at: number; need?: CareNeed };
  mission: string;
  name: string;
  bed: string;
  outfit: string;
};
export type Player = {
  careChances?: { day: string; offered: number };
  avatar?: "aubrey" | "lakelynn";
  story?: Record<string, number>;
  training?: Record<string, string[]>;
  id: string;
  name: string;
  guided: boolean;
  companion: string;
  coins: number;
  unlockedDifficulties: DifficultyId[];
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
  activeExplorerId?: string;
  familyQuests?: DifficultyId[];
  version: 3;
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
  version: 3,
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
    unlockedDifficulties: ["beginner"],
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
  const m = getMission(id);
  if (!m || !p.unlockedDifficulties.includes(m.difficulty)) return false;
  const group = missions.filter((x) => x.difficulty === m.difficulty);
  const i = group.findIndex((x) => x.id === id);
  return i === 0 || (i > 0 && !!p.runs[group[i - 1].id]?.completed);
};
export const emptyProgress = (): Progress => ({
  attempts: 0,
  correct: 0,
  level: 0,
  due: 0,
  recallDays: [],
  forms: [],
  firstShells: 0,
  reviewShells: 0,
  masteryPaid: false,
  rewardDay: "",
});
export const isMastered = (s?: Progress) =>
  !!s &&
  s.recallDays.length >= 3 &&
  s.forms.includes("recall") &&
  s.forms.includes("recognition") &&
  s.level >= 3;
export const masteryLabel = (s?: Progress) =>
  isMastered(s)
    ? "Mastered"
    : !s?.correct
      ? "Learning"
      : s.level >= 2
        ? "Confident"
        : "Practicing";
export function difficultyProgress(p: Player, id: DifficultyId) {
  const definition = difficulties.find((d) => d.id === id)!;
  const chapters = missions.filter((m) => m.difficulty === id);
  const skills = chapters.flatMap((m) =>
    m.challenges.map((q) => p.skills[skillKey(m.id, q.id)]),
  );
  const shells = skills.reduce(
    (n, s) =>
      n + (s ? s.firstShells + s.reviewShells + Number(s.masteryPaid) * 10 : 0),
    0,
  );
  const mastered = skills.filter(isMastered).length;
  const requiredMastered = Math.ceil(skills.length * 0.8);
  const completed = chapters.filter((m) => p.runs[m.id]?.completed).length;
  return {
    ...definition,
    shells,
    mastered,
    requiredMastered,
    completed,
    chapters: chapters.length,
    skills: skills.length,
    available: chapters.length > 0,
    unlocked: p.unlockedDifficulties.includes(id),
    complete:
      chapters.length > 0 &&
      completed === chapters.length &&
      shells >= definition.target &&
      mastered >= requiredMastered,
  };
}
function settleUnlocks(p: Player): Player {
  const unlockedDifficulties = [...p.unlockedDifficulties];
  for (let i = 1; i < difficulties.length; i++) {
    const previous = difficulties[i - 1].id;
    const id = difficulties[i].id;
    if (
      unlockedDifficulties.includes(previous) &&
      difficultyProgress(p, previous).complete &&
      !unlockedDifficulties.includes(id)
    )
      unlockedDifficulties.push(id);
  }
  return { ...p, unlockedDifficulties };
}
export const skillKey = (mission: string, challenge: string) =>
  `${mission}/${challenge}`;
function record(
  p: Player,
  key: string,
  correct: boolean,
  helped: boolean,
  now: number,
  evidence: Evidence,
  review = false,
): Player {
  const previous = p.skills[key] ?? emptyProgress();
  const dueNow = previous.attempts === 0 || previous.due <= now;
  const level = !correct
    ? 0
    : helped
      ? Math.max(previous.level - 1, 0)
      : dueNow
        ? Math.min(previous.level + 1, 5)
        : previous.level;
  const days = [0, 1, 3, 7, 14, 30];
  const day = dayKey(now);
  // Only a scheduled review on a new day proves retained knowledge.
  const retained =
    review &&
    correct &&
    !helped &&
    dueNow &&
    !previous.recallDays.includes(day) &&
    previous.rewardDay !== day;
  const recallDays = retained
    ? [...previous.recallDays, day].slice(-3)
    : previous.recallDays;
  const forms =
    correct && !helped && dueNow
      ? [...new Set([...previous.forms, evidence])]
      : previous.forms;
  const firstShells =
    correct && !previous.firstShells ? (helped ? 2 : 5) : previous.firstShells;
  const reviewShells = retained
    ? Math.min(15, previous.reviewShells + 3)
    : previous.reviewShells;
  const progress: Progress = {
    ...previous,
    recallDays,
    forms,
    firstShells,
    reviewShells,
    rewardDay:
      correct && (!previous.firstShells || retained) ? day : previous.rewardDay,
    attempts: previous.attempts + 1,
    correct: previous.correct + Number(correct),
    level,
    due:
      correct && !helped && !dueNow
        ? previous.due
        : now + (correct ? Math.max(0.01, days[level]) * 86400000 : 60000),
  };
  if (isMastered(progress)) progress.masteryPaid = true;
  const earned =
    firstShells -
    previous.firstShells +
    reviewShells -
    previous.reviewShells +
    Number(progress.masteryPaid && !previous.masteryPaid) * 10;
  const today = p.activity[day] ?? [];
  return settleUnlocks({
    ...p,
    coins: p.coins + earned,
    skills: { ...p.skills, [key]: progress },
    activity: {
      ...p.activity,
      [day]: correct && !today.includes(key) ? [...today, key] : today,
    },
  });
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
    q.kind === "cloze" ? "recall" : "recognition",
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
  // Finale objectives must be recalled cleanly. Help is always available, but
  // assisted success repeats this step instead of bypassing the checkpoint.
  if (m.challenges[r.step].finale && (r.helped || r.misses > 0))
    return {
      ...p,
      runs: {
        ...p.runs,
        [mission]: { ...r, solved: false, helped: false, misses: 0 },
      },
    };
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
  return settleUnlocks({
    ...p,
    coins: p.coins + (r.completed ? 0 : m.reward),
    pets: r.completed
      ? p.pets
      : [...p.pets, { mission, name: m.pet, bed: "Cozy bed", outfit: "" }],
    runs: { ...p.runs, [mission]: { ...emptyRun(), completed: true } },
  });
}
export function reviewAnswer(
  p: Player,
  key: string,
  correct: boolean,
  helped = false,
  now = Date.now(),
  evidence: Evidence = "recognition",
) {
  if (
    !p.skills[key] ||
    !missions.some((m) =>
      m.challenges.some((q) => skillKey(m.id, q.id) === key),
    )
  )
    return p;
  const mission = key.split("/")[0];
  if (!unlocked(p, mission)) return p;
  return record(p, key, correct, helped, now, evidence, true);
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
    .filter(
      (x) =>
        unlocked(p, x.mission) && p.skills[x.key] && p.skills[x.key].due <= now,
    )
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
const minute = 60_000;
export const careDailyLimit = 5;
export const careWindowMs = minute;
export const careBonus = 5;

export function activeCareRequest(pet: Pet, now = Date.now()) {
  const request = pet.careRequest;
  return request?.need && request.at <= now && now < request.at + careWindowMs
    ? { at: request.at, need: request.need }
    : undefined;
}

export function pendingPetCare(p: Player | undefined, now = Date.now()) {
  return p?.pets.filter((pet) => activeCareRequest(pet, now)).length ?? 0;
}

export function advancePetCare(save: Save, now: number, roll: (playerId: string) => { pet: number; delay: number; need: number }): Save {
  const today = dayKey(now);
  const players = save.players.map((p) => {
    if (!p.pets.length) return p;
    const hasActive = p.careChances && p.pets.some((pet) => activeCareRequest(pet, now));
    if (hasActive) return p;
    const sameDay = p.careChances?.day === today;
    const offered = sameDay ? p.careChances!.offered : 0;
    const scheduled = sameDay ? p.pets.find((pet) => pet.careRequest && !pet.careRequest.need) : undefined;
    const withRequest = (mission?: string, careRequest?: Pet["careRequest"]) =>
      p.pets.map((pet) => pet.mission === mission ? { ...pet, careRequest }
        : pet.careRequest ? { ...pet, careRequest: undefined } : pet);
    if (offered >= careDailyLimit) {
      return p.pets.some((pet) => pet.careRequest) ? { ...p, pets: withRequest() } : p;
    }
    if (scheduled?.careRequest) {
      if (now < scheduled.careRequest.at) return p;
      const need = careNeeds[Math.floor(roll(p.id).need * careNeeds.length)];
      return { ...p, careChances: { day: today, offered: offered + 1 },
        pets: withRequest(scheduled.mission, { at: now, need }) };
    }
    const rolls = roll(p.id);
    const pet = p.pets[Math.floor(rolls.pet * p.pets.length)];
    const delay = offered ? 10 + rolls.delay * 35 : 2 + rolls.delay * 6;
    return { ...p, careChances: { day: today, offered },
      pets: withRequest(pet.mission, { at: now + Math.round(delay * minute) }) };
  });
  const changed = players.some((player, index) => player !== save.players[index]);
  return changed ? { ...save, players } : save;
}

export function isCorrectCareAnswer(need: CareNeed, answer: string) {
  return normalize(answer) === normalize(careQuestions[need].correct);
}

export function answerPetCare(p: Player, mission: string, need: CareNeed, answer: string, now: number, requestAt: number): Player {
  const pet = p.pets.find((item) => item.mission === mission);
  const request = pet && activeCareRequest(pet, now);
  if (!p.careChances || request?.at !== requestAt || request.need !== need || !isCorrectCareAnswer(need, answer)) return p;
  const cared = careFor(p, mission, need, now);
  return { ...cared, coins: cared.coins + careBonus,
    pets: cared.pets.map((pet) => pet.mission === mission ? { ...pet, careRequest: undefined } : pet) };
}

export function badges(p: Player) {
  const count = Object.values(p.runs).filter((x) => x.completed).length;
  return [
    count >= 1 ? "First rescue" : "",
    count >= 3 ? "Cove explorer" : "",
    ["dock", "cafe", "lagoon", "market", "park", "festival"].every(
      (id) => p.runs[id]?.completed,
    )
      ? "Festival friend"
      : "",
    Object.values(p.skills).some((x) => x.level >= 3) ? "Memory star" : "",
    difficultyProgress(p, "advanced").complete ? "World Voyager mastery" : "",
    p.inventory.length >= 3 ? "Sanctuary stylist" : "",
  ].filter(Boolean);
}
export function decode(raw: string): Save {
  const v = JSON.parse(raw);
  if (
    !v ||
    ![1, 2, 3].includes(v.version) ||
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
          p.skills[skillKey("dock", first.id)] = {
            ...emptyProgress(),
            ...stats,
            level: 0,
            due: 0,
          };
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
  if (v.version === 2) {
    for (const p of v.players) {
      p.unlockedDifficulties = ["beginner"];
      if (p.skills && typeof p.skills === "object")
        for (const key of Object.keys(p.skills)) {
          const old = p.skills[key];
          p.skills[key] = {
            ...emptyProgress(),
            ...old,
            recallDays: [],
            forms: [],
            firstShells: old.correct > 0 ? 2 : 0,
            reviewShells: 0,
            masteryPaid: false,
            rewardDay: "",
          };
        }
    }
    v.version = 3;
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
  if (
    v.familyQuests !== undefined &&
    (!Array.isArray(v.familyQuests) ||
      v.familyQuests.some(
        (id: unknown) => !difficulties.some((d) => d.id === id),
      ) ||
      new Set(v.familyQuests).size !== v.familyQuests.length)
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
      (p.avatar !== undefined && !["aubrey", "lakelynn"].includes(p.avatar)) ||
      typeof p.guided !== "boolean" ||
      !companions.includes(p.companion) ||
      !integer(p.coins) ||
      !Array.isArray(p.unlockedDifficulties) ||
      p.unlockedDifficulties[0] !== "beginner" ||
      p.unlockedDifficulties.some(
        (id: unknown, i: number) => id !== difficulties[i]?.id,
      ) ||
      !obj(p.runs) ||
      !obj(p.skills) ||
      !Array.isArray(p.pets) ||
      !Array.isArray(p.inventory) ||
      !obj(p.activity) ||
      !Array.isArray(p.dailyClaims) ||
      !obj(p.care) ||
      (p.careChances !== undefined &&
        (!obj(p.careChances) || !/^\d{4}-\d{2}-\d{2}$/.test(p.careChances.day) ||
          !integer(p.careChances.offered, careDailyLimit))) ||
      !text(p.decoration)
    )
      fail();
    if (p.story !== undefined) {
      if (!obj(p.story)) fail();
      for (const [id, step] of Object.entries(p.story))
        if (!getMission(id) || !integer(step, 3) || !p.runs[id]?.completed)
          fail();
    }
    if (p.training !== undefined) {
      if (!obj(p.training)) fail();
      for (const [id, commands] of Object.entries(p.training))
        if (
          !p.pets.some((pet: Pet) => pet.mission === id) ||
          !Array.isArray(commands) ||
          commands.some(
            (command: unknown) =>
              !["come", "search", "rest"].includes(String(command)),
          ) ||
          new Set(commands).size !== commands.length
        )
          fail();
    }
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
        s.due < 0 ||
        !Array.isArray(s.recallDays) ||
        s.recallDays.length > 3 ||
        s.recallDays.some(
          (d: unknown) =>
            typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d),
        ) ||
        new Set(s.recallDays).size !== s.recallDays.length ||
        !Array.isArray(s.forms) ||
        s.forms.length > 2 ||
        s.forms.some(
          (f: unknown) => !["recognition", "recall"].includes(String(f)),
        ) ||
        new Set(s.forms).size !== s.forms.length ||
        ![0, 2, 5].includes(s.firstShells) ||
        ![0, 3, 6, 9, 12, 15].includes(s.reviewShells) ||
        typeof s.masteryPaid !== "boolean" ||
        (s.masteryPaid && (s.recallDays.length < 3 || s.forms.length < 2)) ||
        typeof s.rewardDay !== "string" ||
        (s.rewardDay !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(s.rewardDay))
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
        (pet.careRequest !== undefined &&
          (!obj(pet.careRequest) ||
            !integer(pet.careRequest.at, 8.64e15) ||
            (pet.careRequest.need !== undefined && !careNeeds.includes(pet.careRequest.need)))) ||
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
    for (const m of missions)
      if (p.runs[m.id]?.completed && (!petIds.has(m.id) || !unlocked(p, m.id)))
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
  if (v.activeExplorerId !== undefined && !ids.has(v.activeExplorerId)) fail();
  return v as Save;
}

export function skillGroups(p: Player, difficulty: DifficultyId) {
  const groups = new Map<
    string,
    { total: number; mastered: number; learned: number }
  >();
  for (const m of missions.filter((m) => m.difficulty === difficulty))
    for (const q of m.challenges) {
      const group = groups.get(q.skill) ?? {
        total: 0,
        mastered: 0,
        learned: 0,
      };
      const progress = p.skills[skillKey(m.id, q.id)];
      group.total++;
      group.mastered += Number(isMastered(progress));
      group.learned += Number((progress?.correct ?? 0) > 0);
      groups.set(q.skill, group);
    }
  return [...groups].map(([name, group]) => ({
    name,
    ...group,
    masteredGroup: group.mastered >= Math.ceil(group.total * 0.8),
  }));
}

