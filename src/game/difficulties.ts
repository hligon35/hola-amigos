export const difficulties = [
  {
    id: "beginner",
    label: "Cove Explorer",
    difficulty: "Beginner",
    target: 300,
  },
  {
    id: "intermediate",
    label: "Island Adventurer",
    difficulty: "Intermediate",
    target: 750,
  },
  {
    id: "advanced",
    label: "World Voyager",
    difficulty: "Advanced",
    target: 1500,
  },
] as const;
export type DifficultyId = (typeof difficulties)[number]["id"];
