import type { ImageSourcePropType } from "react-native";

export type Pose = "neutral" | "happy" | "thinking" | "encouraging" | "celebrate" | "speaking" | "resting";
type Poses = Partial<Record<Pose, ImageSourcePropType>>;
// Static imports allow Metro to package artwork for web, iOS, Android and offline use.
export const characters: Record<string, Poses> = {
  coral: {
    neutral: require("../../assets/runtime/Coral/companion-coral-neutral.png"),
    happy: require("../../assets/runtime/Coral/companion-coral-happy.png"),
    thinking: require("../../assets/runtime/Coral/companion-coral-thinking.png"),
    encouraging: require("../../assets/runtime/Coral/companion-coral-encouraging.png"),
    celebrate: require("../../assets/runtime/Coral/companion-coral-celebrate.png"),
    speaking: require("../../assets/runtime/Coral/companion-coral-speaking.png"),
    resting: require("../../assets/runtime/Coral/companion-coral-resting.png"),
  },
  moon: {
    neutral: require("../../assets/runtime/Moon/companion-moon-neutral.png"),
    happy: require("../../assets/runtime/Moon/companion-moon-happy.png"),
    thinking: require("../../assets/runtime/Moon/companion-moon-thinking.png"),
    encouraging: require("../../assets/runtime/Moon/companion-moon-encouraging.png"),
    celebrate: require("../../assets/runtime/Moon/companion-moon-celebrate.png"),
    speaking: require("../../assets/runtime/Moon/companion-moon-speaking.png"),
    resting: require("../../assets/runtime/Moon/companion-moon-resting.png"),
  },
  sunny: {
    neutral: require("../../assets/runtime/Sunny/companion-sunny-neutral.png"),
    happy: require("../../assets/runtime/Sunny/companion-sunny-happy.png"),
    thinking: require("../../assets/runtime/Sunny/companion-sunny-thinking.png"),
    encouraging: require("../../assets/runtime/Sunny/companion-sunny-encouraging.png"),
    celebrate: require("../../assets/runtime/Sunny/companion-sunny-celebrate.png"),
    speaking: require("../../assets/runtime/Sunny/companion-sunny-speaking.png"),
    resting: require("../../assets/runtime/Sunny/companion-sunny-resting.png"),
  },
  dock: {
    neutral: require("../../assets/runtime/Dock Puppy/pet-dock-neutral.png"),
    happy: require("../../assets/runtime/Dock Puppy/pet-dock-happy.png"),
    thinking: require("../../assets/runtime/Dock Puppy/pet-dock-thinking.png"),
    encouraging: require("../../assets/runtime/Dock Puppy/pet-dock-encouraging.png"),
    celebrate: require("../../assets/runtime/Dock Puppy/pet-dock-celebrate.png"),
    speaking: require("../../assets/runtime/Dock Puppy/pet-dock-speaking.png"),
    resting: require("../../assets/runtime/Dock Puppy/pet-dock-resting.png"),
  },
  cafe: {
    neutral: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-neutral.png"),
    happy: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-happy.png"),
    thinking: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-thinking.png"),
    encouraging: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-encouraging.png"),
    celebrate: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-celebrate.png"),
    speaking: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-speaking.png"),
    resting: require("../../assets/runtime/Cafe Kitten/task-05/pet-cafe-resting.png"),
  },
  lagoon: {
    neutral: require("../../assets/runtime/Lagoon/pet-lagoon-neutral.png"),
    happy: require("../../assets/runtime/Lagoon/pet-lagoon-happy.png"),
    thinking: require("../../assets/runtime/Lagoon/pet-lagoon-thinking.png"),
    encouraging: require("../../assets/runtime/Lagoon/pet-lagoon-encouraging.png"),
    celebrate: require("../../assets/runtime/Lagoon/pet-lagoon-celebrate.png"),
    speaking: require("../../assets/runtime/Lagoon/pet-lagoon-speaking.png"),
    resting: require("../../assets/runtime/Lagoon/pet-lagoon-resting.png"),
  },
  park: {
    neutral: require("../../assets/runtime/Park Kitten/task-08/pet-park-neutral.png"),
    happy: require("../../assets/runtime/Park Kitten/task-08/pet-park-happy.png"),
    thinking: require("../../assets/runtime/Park Kitten/task-08/pet-park-thinking.png"),
    encouraging: require("../../assets/runtime/Park Kitten/task-08/pet-park-encouraging.png"),
    celebrate: require("../../assets/runtime/Park Kitten/task-08/pet-park-celebrate.png"),
    speaking: require("../../assets/runtime/Park Kitten/task-08/pet-park-speaking.png"),
    resting: require("../../assets/runtime/Park Kitten/task-08/pet-park-resting.png"),
  },
  festival: {
    neutral: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-neutral.png"),
    happy: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-happy.png"),
    thinking: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-thinking.png"),
    encouraging: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-encouraging.png"),
    celebrate: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-celebrate.png"),
    speaking: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-speaking.png"),
    resting: require("../../assets/runtime/Festival Axolotl/task-09/pet-festival-resting.png"),
  },
  market: {
    neutral: require("../../assets/runtime/Market Puppy/task-07/pet-market-neutral.png"),
    happy: require("../../assets/runtime/Market Puppy/task-07/pet-market-happy.png"),
    thinking: require("../../assets/runtime/Market Puppy/task-07/pet-market-thinking.png"),
    encouraging: require("../../assets/runtime/Market Puppy/task-07/pet-market-encouraging.png"),
    celebrate: require("../../assets/runtime/Market Puppy/task-07/pet-market-celebrate.png"),
    speaking: require("../../assets/runtime/Market Puppy/task-07/pet-market-speaking.png"),
    resting: require("../../assets/runtime/Market Puppy/task-07/pet-market-resting.png"),
  },
  keeper: {
    neutral: require("../../assets/runtime/Market Keeper/task-10/keeper-neutral.png"),
    happy: require("../../assets/runtime/Market Keeper/task-10/keeper-happy.png"),
    thinking: require("../../assets/runtime/Market Keeper/task-10/keeper-thinking.png"),
    encouraging: require("../../assets/runtime/Market Keeper/task-10/keeper-encouraging.png"),
    celebrate: require("../../assets/runtime/Market Keeper/task-10/keeper-celebrate.png"),
    speaking: require("../../assets/runtime/Market Keeper/task-10/keeper-speaking.png"),
    resting: require("../../assets/runtime/Market Keeper/task-10/keeper-resting.png"),
  },
};

export function characterArt(identity: string, pose: Pose): ImageSourcePropType | undefined {
  const art = characters[identity];
  return art?.[pose] ?? art?.neutral;
}

export function companionIdentity(name = "Coral axolotl"): string {
  return name.trim().split(/\s+/)[0].toLowerCase();
}

export const navigation: Record<string, ImageSourcePropType> = {
  "auto-stories": require("../../assets/runtime/Navigation/navigation-adventure.png"),
  "explore": require("../../assets/runtime/Navigation/navigation-adventure.png"),
  "school": require("../../assets/runtime/Navigation/navigation-practice.png"),
  "pets": require("../../assets/runtime/Navigation/navigation-sanctuary.png"),
  "family-restroom": require("../../assets/runtime/Navigation/navigation-family.png"),
  "settings": require("../../assets/runtime/Navigation/navigation-settings.png"),
};

export const artwork = {
  wordmark: require("../../assets/runtime/brand/wordmark.png"),
  shell: require("../../assets/runtime/Badges and Rewards/shell-currency.png"),
  reward: require("../../assets/runtime/Badges and Rewards/reward-open.png"),
  rewardClosed: require("../../assets/runtime/Badges and Rewards/reward-closed.png"),
  journeyMap: require("../../assets/runtime/worlds/journey-map.png"),
  house: require("../../assets/runtime/Navigation/sanctuary-pet-house.png"),
  sky: require("../../assets/runtime/Scenery/sky.png"),
  ground: require("../../assets/runtime/Scenery/ground.png"),
  foreground: require("../../assets/runtime/Scenery/foreground.png"),
  welcome: require("../../assets/runtime/Players/Illustrations/scene-lake-aubrey-high-five.png"),
};

export const badgeArtwork: Record<string, ImageSourcePropType> = {
  "First rescue": require("../../assets/runtime/Badges and Rewards/first-rescue.png"),
  "Cove explorer": require("../../assets/runtime/Badges and Rewards/cove-explorer.png"),
  "Festival friend": require("../../assets/runtime/Badges and Rewards/festival-friend.png"),
  "Memory star": require("../../assets/runtime/Badges and Rewards/memory-star.png"),
  "World Voyager mastery": require("../../assets/runtime/Badges and Rewards/badge-explorer.png"),
  "Sanctuary stylist": require("../../assets/runtime/Badges and Rewards/sanctuary-stylist.png"),
};

const explorers: Record<string, ImageSourcePropType> = {
  aubrey: require("../../assets/runtime/Players/Aubrey/avatar-aubrey-neutral-full-body.png"),
  lakelynn: require("../../assets/runtime/Players/Lake'lynn/avatar-lakelynn-neutral-full-body.png"),
};

export function explorerArt(name: string, avatar?: "aubrey" | "lakelynn"): ImageSourcePropType | undefined {
  return explorers[avatar ?? name.toLowerCase().replace(/[^a-z]/g, "")];
}


export type WorldArtKind = "island" | "background" | "mission" | "rescue";
export const worlds: Record<string, Record<WorldArtKind, ImageSourcePropType>> = {
  dock: {
    island: require("../../assets/runtime/worlds/dock-island.png"),
    background: require("../../assets/runtime/worlds/dock-background.png"),
    mission: require("../../assets/runtime/worlds/dock-mission.png"),
    rescue: require("../../assets/runtime/worlds/dock-rescue.png"),
  },
  cafe: {
    island: require("../../assets/runtime/worlds/cafe-island.png"),
    background: require("../../assets/runtime/worlds/cafe-background.png"),
    mission: require("../../assets/runtime/worlds/cafe-mission.png"),
    rescue: require("../../assets/runtime/worlds/cafe-rescue.png"),
  },
  lagoon: {
    island: require("../../assets/runtime/worlds/lagoon-island.png"),
    background: require("../../assets/runtime/worlds/lagoon-background.png"),
    mission: require("../../assets/runtime/worlds/lagoon-mission.png"),
    rescue: require("../../assets/runtime/worlds/lagoon-rescue.png"),
  },
  market: {
    island: require("../../assets/runtime/worlds/market-island.png"),
    background: require("../../assets/runtime/worlds/market-background.png"),
    mission: require("../../assets/runtime/worlds/market-mission.png"),
    rescue: require("../../assets/runtime/worlds/market-rescue.png"),
  },
  park: {
    island: require("../../assets/runtime/worlds/park-island.png"),
    background: require("../../assets/runtime/worlds/park-background.png"),
    mission: require("../../assets/runtime/worlds/park-mission.png"),
    rescue: require("../../assets/runtime/worlds/park-rescue.png"),
  },
  festival: {
    island: require("../../assets/runtime/worlds/festival-island.png"),
    background: require("../../assets/runtime/worlds/festival-background.png"),
    mission: require("../../assets/runtime/worlds/festival-mission.png"),
    rescue: require("../../assets/runtime/worlds/festival-rescue.png"),
  },
  home: {
    island: require("../../assets/runtime/worlds/home-island.png"),
    background: require("../../assets/runtime/worlds/home-background.png"),
    mission: require("../../assets/runtime/worlds/home-mission.png"),
    rescue: require("../../assets/runtime/worlds/home-rescue.png"),
  },
  routine: {
    island: require("../../assets/runtime/worlds/routine-island.png"),
    background: require("../../assets/runtime/worlds/routine-background.png"),
    mission: require("../../assets/runtime/worlds/routine-mission.png"),
    rescue: require("../../assets/runtime/worlds/routine-rescue.png"),
  },
  travel: {
    island: require("../../assets/runtime/worlds/travel-island.png"),
    background: require("../../assets/runtime/worlds/travel-background.png"),
    mission: require("../../assets/runtime/worlds/travel-mission.png"),
    rescue: require("../../assets/runtime/worlds/travel-rescue.png"),
  },
  cooking: {
    island: require("../../assets/runtime/worlds/cooking-island.png"),
    background: require("../../assets/runtime/worlds/cooking-background.png"),
    mission: require("../../assets/runtime/worlds/cooking-mission.png"),
    rescue: require("../../assets/runtime/worlds/cooking-rescue.png"),
  },
  school: {
    island: require("../../assets/runtime/worlds/school-island.png"),
    background: require("../../assets/runtime/worlds/school-background.png"),
    mission: require("../../assets/runtime/worlds/school-mission.png"),
    rescue: require("../../assets/runtime/worlds/school-rescue.png"),
  },
  health: {
    island: require("../../assets/runtime/worlds/health-island.png"),
    background: require("../../assets/runtime/worlds/health-background.png"),
    mission: require("../../assets/runtime/worlds/health-mission.png"),
    rescue: require("../../assets/runtime/worlds/health-rescue.png"),
  },
  nature: {
    island: require("../../assets/runtime/worlds/nature-island.png"),
    background: require("../../assets/runtime/worlds/nature-background.png"),
    mission: require("../../assets/runtime/worlds/nature-mission.png"),
    rescue: require("../../assets/runtime/worlds/nature-rescue.png"),
  },
  community: {
    island: require("../../assets/runtime/worlds/community-island.png"),
    background: require("../../assets/runtime/worlds/community-background.png"),
    mission: require("../../assets/runtime/worlds/community-mission.png"),
    rescue: require("../../assets/runtime/worlds/community-rescue.png"),
  },
  stories: {
    island: require("../../assets/runtime/worlds/stories-island.png"),
    background: require("../../assets/runtime/worlds/stories-background.png"),
    mission: require("../../assets/runtime/worlds/stories-mission.png"),
    rescue: require("../../assets/runtime/worlds/stories-rescue.png"),
  },
  opinions: {
    island: require("../../assets/runtime/worlds/opinions-island.png"),
    background: require("../../assets/runtime/worlds/opinions-background.png"),
    mission: require("../../assets/runtime/worlds/opinions-mission.png"),
    rescue: require("../../assets/runtime/worlds/opinions-rescue.png"),
  },
  future: {
    island: require("../../assets/runtime/worlds/future-island.png"),
    background: require("../../assets/runtime/worlds/future-background.png"),
    mission: require("../../assets/runtime/worlds/future-mission.png"),
    rescue: require("../../assets/runtime/worlds/future-rescue.png"),
  },
  culture: {
    island: require("../../assets/runtime/worlds/culture-island.png"),
    background: require("../../assets/runtime/worlds/culture-background.png"),
    mission: require("../../assets/runtime/worlds/culture-mission.png"),
    rescue: require("../../assets/runtime/worlds/culture-rescue.png"),
  },
  solutions: {
    island: require("../../assets/runtime/worlds/solutions-island.png"),
    background: require("../../assets/runtime/worlds/solutions-background.png"),
    mission: require("../../assets/runtime/worlds/solutions-mission.png"),
    rescue: require("../../assets/runtime/worlds/solutions-rescue.png"),
  },
  reflection: {
    island: require("../../assets/runtime/worlds/reflection-island.png"),
    background: require("../../assets/runtime/worlds/reflection-background.png"),
    mission: require("../../assets/runtime/worlds/reflection-mission.png"),
    rescue: require("../../assets/runtime/worlds/reflection-rescue.png"),
  },
};

/** Unknown chapters retain the caller’s existing fallback. */
export function worldArt(id: string, kind: WorldArtKind): ImageSourcePropType | undefined {
  return worlds[id]?.[kind];
}
