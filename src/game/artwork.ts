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
  shell: require("../../assets/runtime/Badges and Rewards/shell-currency.png"),
  reward: require("../../assets/runtime/Badges and Rewards/reward-open.png"),
  house: require("../../assets/runtime/Navigation/sanctuary-pet-house.png"),
  sky: require("../../assets/runtime/Scenery/sky.png"),
  ground: require("../../assets/runtime/Scenery/ground.png"),
  foreground: require("../../assets/runtime/Scenery/foreground.png"),
  welcome: require("../../assets/runtime/Players/Illustrations/scene-lake-aubrey-high-five.png"),
};

export const badgeArtwork: Record<string, ImageSourcePropType> = {
  "First rescue": require("../../assets/runtime/Badges and Rewards/badge-pet-care.png"),
  "Cove explorer": require("../../assets/runtime/Badges and Rewards/badge-explorer.png"),
  "Festival friend": require("../../assets/runtime/Badges and Rewards/badge-friendship.png"),
  "Memory star": require("../../assets/runtime/Badges and Rewards/badge-learning-star.png"),
  "World Voyager mastery": require("../../assets/runtime/Badges and Rewards/badge-explorer.png"),
  "Sanctuary stylist": require("../../assets/runtime/Badges and Rewards/badge-pet-care.png"),
};

const explorers: Record<string, ImageSourcePropType> = {
  aubrey: require("../../assets/runtime/Players/Aubrey/avatar-aubrey-neutral-full-body.png"),
  lakelynn: require("../../assets/runtime/Players/Lake'lynn/avatar-lakelynn-neutral-full-body.png"),
};

export function explorerArt(name: string, avatar?: "aubrey" | "lakelynn"): ImageSourcePropType | undefined {
  return explorers[avatar ?? name.toLowerCase().replace(/[^a-z]/g, "")];
}

