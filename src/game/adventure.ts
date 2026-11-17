import { missions, normalize } from "./content.ts";
import type { Player, Save } from "./model.ts";
import type { DifficultyId } from "./difficulties.ts";

const plots: Record<string, [string, string, string]> = {
  dock: [
    "Welcome the shy puppy",
    "Introduce yourself to earn his trust",
    "Find the missing red ball",
  ],
  cafe: [
    "Find the kitten waiting outside",
    "Choose a drink for your guest",
    "Count the bowls for lunch",
  ],
  lagoon: [
    "Identify the blue trail marker",
    "Count the bubbles along the path",
    "Find the smallest creature",
  ],
  market: [
    "Collect the fruit on the list",
    "Ask the keeper for supplies",
    "Count the apples for your friends",
  ],
  park: [
    "Choose the left path",
    "Turn right at the next marker",
    "Ask where your missing friend is",
  ],
  festival: [
    "Greet the festival host",
    "Tell the host how you feel",
    "Share what you like about the celebration",
  ],
  home: [
    "Find a safe house for the friends",
    "Pick a book for story time",
    "Describe the puppy to the keeper",
  ],
  routine: [
    "Introduce your Spanish skills",
    "Describe snack time",
    "Tell everyone what the group drinks",
  ],
  travel: [
    "Ask for your ticket",
    "Find the station before departure",
    "Check the train’s departure time",
  ],
  cooking: [
    "Gather the ingredients",
    "Ask a friend to cut the bread",
    "Add water to the pot",
  ],
  school: [
    "Explain today’s obligation",
    "Tell the teacher about the team project",
    "Explain why you study",
  ],
  health: [
    "Tell the keeper what hurts",
    "Explain how you feel today",
    "Ask for a rest stop",
  ],
  nature: [
    "Compare the trail’s trees",
    "Describe the cleaner river",
    "Report the cleanup progress",
  ],
  community: [
    "Tell the team where you went",
    "Describe the gift you bought",
    "Report who you saw in the square",
  ],
  stories: [
    "Describe the first clue",
    "Set the scene by the sea",
    "Explain the sudden interruption",
  ],
  opinions: [
    "Open the council discussion",
    "Give your opinion of the proposal",
    "Disagree respectfully",
  ],
  future: [
    "Imagine having more time",
    "Propose a realistic future plan",
    "Invite a friend to return",
  ],
  culture: [
    "Introduce the artist",
    "Explain what the painting represents",
    "Share the story’s history",
  ],
  solutions: [
    "Request a different date politely",
    "Ask a teammate to review the report",
    "Explain the solution you are seeking",
  ],
  reflection: [
    "Reflect on both sides of your experience",
    "Encourage a friend facing a challenge",
    "Explain how practice builds confidence",
  ],
};
export const storyChapters = missions.map((m, index) => ({
  id: m.id,
  title: m.title,
  place: m.place,
  difficulty: m.difficulty,
  opening:
    index === 0
      ? "A storm scattered the sanctuary’s friendship-map pages. Help the keeper and your pets rebuild the route, one Spanish conversation at a time."
      : `The friendship map leads to ${m.place}. Your previous discovery opens another part of the route.`,
  discovery: `Map page ${index + 1}: ${m.place}`,
  steps: m.challenges.slice(0, 3).map((q, step) => ({
    task: plots[m.id]?.[step] ?? "Help your friend communicate",
    meaning: q.meaning,
    answer: q.spanish,
    choices: m.challenges
      .slice(0, 3)
      .map((_, index) => m.challenges[(index + step * 2) % 3].spanish),
  })),
}));
export function storyReady(p: Player, id: string) {
  const index = storyChapters.findIndex((s) => s.id === id);
  return (
    index >= 0 &&
    !!p.runs[id]?.completed &&
    p.unlockedDifficulties.includes(storyChapters[index].difficulty) &&
    (index === 0 || p.story?.[storyChapters[index - 1].id] === 3)
  );
}
export function chooseStory(
  p: Player,
  id: string,
  step: number,
  choice: string,
): Player {
  const chapter = storyChapters.find((s) => s.id === id);
  if (
    !chapter ||
    !storyReady(p, id) ||
    (p.story?.[id] ?? 0) !== step ||
    step >= 3 ||
    normalize(choice) !== normalize(chapter.steps[step].answer)
  )
    return p;
  return {
    ...p,
    story: { ...p.story, [id]: step + 1 },
    coins: p.coins + (step === 2 ? 15 : 0),
  };
}
export const commands = [
  {
    id: "come",
    spanish: "Ven aquí",
    meaning: "Come here",
    reaction: "Your friend comes over and finds a trail marker!",
  },
  {
    id: "search",
    spanish: "Busca la pelota",
    meaning: "Look for the ball",
    reaction: "Your friend follows the clue and brings the ball back!",
  },
  {
    id: "rest",
    spanish: "Descansa",
    meaning: "Rest",
    reaction: "Your friend settles into a cozy resting spot.",
  },
] as const;
export function trainPet(
  p: Player,
  mission: string,
  command: string,
  response: string,
): Player {
  const entry = commands.find((c) => c.id === command);
  if (
    !entry ||
    !p.pets.some((pet) => pet.mission === mission) ||
    normalize(response) !== normalize(entry.spanish) ||
    p.training?.[mission]?.includes(command)
  )
    return p;
  return {
    ...p,
    training: {
      ...p.training,
      [mission]: [...(p.training?.[mission] ?? []), command],
    },
  };
}
export function bond(p: Player, mission: string) {
  const points =
    (p.training?.[mission]?.length ?? 0) + Number(p.story?.[mission] === 3);
  return {
    points,
    label:
      points >= 4
        ? "Adventure partner"
        : points >= 2
          ? "Trusted friend"
          : "Getting acquainted",
  };
}
export function familyEligible(p: Player, difficulty: DifficultyId) {
  return storyChapters.some(
    (s) => s.difficulty === difficulty && p.story?.[s.id] === 3,
  );
}
export function claimFamily(save: Save, difficulty: DifficultyId): Save {
  if (
    !["beginner", "intermediate", "advanced"].includes(difficulty) ||
    save.familyQuests?.includes(difficulty)
  )
    return save;
  const eligible = save.players.filter((p) => familyEligible(p, difficulty));
  if (eligible.length < 2) return save;
  return {
    ...save,
    familyQuests: [...(save.familyQuests ?? []), difficulty],
    players: save.players.map((p) =>
      eligible.some((x) => x.id === p.id) ? { ...p, coins: p.coins + 20 } : p,
    ),
  };
}
