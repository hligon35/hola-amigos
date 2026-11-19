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

export const activityIcons = {
  learnTogether: require("../../assets/runtime/activity-icons/icon-learn-together.png") as ImageSourcePropType,
  nameWardrobe: require("../../assets/runtime/activity-icons/icon-name-wardrobe.png") as ImageSourcePropType,
  wordMatch: require("../../assets/runtime/activity-icons/icon-word-match.png") as ImageSourcePropType,
  listenDiscover: require("../../assets/runtime/activity-icons/icon-listen-discover.png") as ImageSourcePropType,
  speakingStudio: require("../../assets/runtime/activity-icons/icon-speaking-studio.png") as ImageSourcePropType,
  cozyHome: require("../../assets/runtime/activity-icons/icon-cozy-home.png") as ImageSourcePropType,
  shopDecorate: require("../../assets/runtime/activity-icons/icon-shop-decorate.png") as ImageSourcePropType,
  teamDiscoveries: require("../../assets/runtime/activity-icons/icon-team-discoveries.png") as ImageSourcePropType,
};

export const storyIcons = {
  storyReplay: require("../../assets/runtime/activity-icons/icon-story-replay.png") as ImageSourcePropType,
  hintClue: require("../../assets/runtime/activity-icons/icon-hint-clue.png") as ImageSourcePropType,
  pauseAdventure: require("../../assets/runtime/activity-icons/icon-pause-adventure.png") as ImageSourcePropType,
  continueStory: require("../../assets/runtime/activity-icons/icon-continue-story.png") as ImageSourcePropType,
  chooseExplorer: require("../../assets/runtime/activity-icons/icon-choose-explorer.png") as ImageSourcePropType,
  companionFriendship: require("../../assets/runtime/activity-icons/icon-companion-friendship.png") as ImageSourcePropType,
};

export const navigation: Record<string, ImageSourcePropType> = {
  "auto-stories": require("../../assets/runtime/Navigation/navigation-adventure.png"),
  "explore": require("../../assets/runtime/Navigation/navigation-adventure.png"),
  "school": require("../../assets/runtime/Navigation/navigation-practice.png"),
  "pets": require("../../assets/runtime/Navigation/navigation-sanctuary.png"),
  "family-restroom": require("../../assets/runtime/Navigation/navigation-family.png"),
  "settings": require("../../assets/runtime/Navigation/navigation-settings.png"),
};

// Sticker-style UI glyphs cut from the approved icon sheet (scripts/extract-ui-icons.mjs).
export const ui = {
  back: require("../../assets/runtime/ui/ui-back.png"),
  next: require("../../assets/runtime/ui/ui-next.png"),
  audio: require("../../assets/runtime/ui/ui-audio.png"),
  speak: require("../../assets/runtime/ui/ui-speak.png"),
  retry: require("../../assets/runtime/ui/ui-retry.png"),
  check: require("../../assets/runtime/ui/ui-check.png"),
  cancel: require("../../assets/runtime/ui/ui-cancel.png"),
  info: require("../../assets/runtime/ui/ui-info.png"),
  help: require("../../assets/runtime/ui/ui-help.png"),
  menu: require("../../assets/runtime/ui/ui-menu.png"),
  star: require("../../assets/runtime/ui/ui-star.png"),
  lock: require("../../assets/runtime/ui/ui-lock.png"),
  unlock: require("../../assets/runtime/ui/ui-unlock.png"),
  profile: require("../../assets/runtime/ui/ui-profile.png"),
  exit: require("../../assets/runtime/ui/ui-exit.png"),
};

// Vector icon names that have a matching sticker glyph; anything else keeps its vector icon.
const glyphs: Record<string, ImageSourcePropType> = {
  "arrow-forward": ui.next, "arrow-back": ui.back, check: ui.check, "check-circle": ui.check, "check-circle-outline": ui.check,
  verified: ui.check, cancel: ui.cancel, close: ui.cancel, "volume-up": ui.audio, mic: ui.speak, "mic-none": ui.speak,
  refresh: ui.retry, replay: ui.retry, "restart-alt": ui.retry, pause: ui.exit, logout: ui.exit, "info-outline": ui.info,
  "lightbulb-outline": ui.help, "help-outline": ui.help, menu: ui.menu, star: ui.star, lock: ui.lock, "lock-outline": ui.lock,
  "lock-open": ui.unlock, "person-outline": ui.profile, "person-add": ui.profile, face: ui.profile,
};
export function glyphArt(name?: string): ImageSourcePropType | undefined {
  return name ? glyphs[name] : undefined;
}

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
  emptyPet: require("../../assets/runtime/Scenery/empty-pet.png"),
  welcome: require("../../assets/runtime/Players/Illustrations/scene-lake-aubrey-high-five.png"),
};

// Lesson objects: isolated vocabulary illustrations for beginner challenges.
export const vocabulary: Record<string, ImageSourcePropType> = {
  "ball-red": require("../../assets/runtime/vocabulary/ball-red.png"),
  "ball-blue": require("../../assets/runtime/vocabulary/ball-blue.png"),
  "ball-yellow": require("../../assets/runtime/vocabulary/ball-yellow.png"),
  "ball-green": require("../../assets/runtime/vocabulary/ball-green.png"),
  apple: require("../../assets/runtime/vocabulary/apple.png"),
  bread: require("../../assets/runtime/vocabulary/bread.png"),
  water: require("../../assets/runtime/vocabulary/water.png"),
  milk: require("../../assets/runtime/vocabulary/milk.png"),
  bowl: require("../../assets/runtime/vocabulary/bowl.png"),
  food: require("../../assets/runtime/vocabulary/food.png"),
  bubble: require("../../assets/runtime/vocabulary/bubble.png"),
  family: require("../../assets/runtime/vocabulary/family.png"),
  "creature-small": require("../../assets/runtime/vocabulary/creature-small.png"),
  "creature-big": require("../../assets/runtime/vocabulary/creature-big.png"),
  music: require("../../assets/runtime/vocabulary/music.png"),
  "apple-basket": require("../../assets/runtime/vocabulary/apple-basket.png"),
  shell: require("../../assets/runtime/vocabulary/shell.png"),
};

// Activity spots: scene illustrations for conversational challenges and pet care.
export const activities: Record<string, ImageSourcePropType> = {
  greet: require("../../assets/runtime/activities/greet.png"),
  introduce: require("../../assets/runtime/activities/introduce.png"),
  thanks: require("../../assets/runtime/activities/thanks.png"),
  please: require("../../assets/runtime/activities/please.png"),
  hungry: require("../../assets/runtime/activities/hungry.png"),
  drink: require("../../assets/runtime/activities/drink.png"),
  eat: require("../../assets/runtime/activities/eat.png"),
  play: require("../../assets/runtime/activities/play.png"),
  rest: require("../../assets/runtime/activities/rest.png"),
  happy: require("../../assets/runtime/activities/happy.png"),
  friends: require("../../assets/runtime/activities/friends.png"),
  directions: require("../../assets/runtime/activities/directions.png"),
};

// Each entry pairs a mission challenge with the object or activity it teaches.
// Screens show these in the learn phase and after a correct answer, never as a leak.
const lessonIllustrations: Record<string, ImageSourcePropType> = {
  "dock/hello": activities.greet,
  "dock/intro": activities.introduce,
  "dock/red": vocabulary["ball-red"],
  "dock/thanks": activities.thanks,
  "dock/recall": activities.greet,
  "cafe/agua": vocabulary.water,
  "cafe/dos": vocabulary.bowl,
  "cafe/please": activities.please,
  "cafe/leche": vocabulary.milk,
  "cafe/hungry": activities.hungry,
  "lagoon/azul": vocabulary["ball-blue"],
  "lagoon/tres": vocabulary.bubble,
  "lagoon/pequeno": vocabulary["creature-small"],
  "lagoon/familia": vocabulary.family,
  "lagoon/verde": vocabulary["ball-green"],
  "lagoon/cuatro": vocabulary.bubble,
  "market/manzana": vocabulary.apple,
  "market/quiero": vocabulary.apple,
  "market/cinco": vocabulary["apple-basket"],
  "market/pan": vocabulary.bread,
  "market/cuanto": vocabulary.shell,
  "market/buenos": activities.greet,
  "park/izquierda": activities.directions,
  "park/derecha": activities.directions,
  "park/donde": activities.directions,
  "park/amigo": activities.friends,
  "park/jugar": activities.play,
  "park/vamos": activities.play,
  "festival/como": activities.greet,
  "festival/bien": activities.happy,
  "festival/gusta": vocabulary.music,
  "festival/feliz": activities.happy,
  "festival/hasta": activities.greet,
  "festival/final": activities.friends,
  "routine/goal2": activities.eat,
  "routine/goal3": activities.drink,
  "health/goal3": activities.rest,
  "health/goal4": activities.drink,
  "cooking/goal5": activities.eat,
  "nature/goal4": vocabulary["creature-big"],
};

export function lessonArt(mission: string, challenge: string): ImageSourcePropType | undefined {
  return lessonIllustrations[`${mission}/${challenge}`];
}

// Sanctuary equipment: beds keyed by stored bed name, decorations and shop thumbnails by item id.
const beds: Record<string, ImageSourcePropType> = {
  "Cozy bed": require("../../assets/runtime/equipment/cozy-bed.png"),
  "Ocean bed": require("../../assets/runtime/equipment/ocean-bed.png"),
  "Sunny bed": require("../../assets/runtime/equipment/sunny-bed.png"),
};
export const decorations: Record<string, ImageSourcePropType> = {
  garden: require("../../assets/runtime/equipment/garden.png"),
  castle: require("../../assets/runtime/equipment/castle.png"),
};
const shopThumbnails: Record<string, ImageSourcePropType> = {
  cozy: beds["Cozy bed"],
  ocean: beds["Ocean bed"],
  sunny: beds["Sunny bed"],
  garden: decorations.garden,
  castle: decorations.castle,
  bandana: require("../../assets/runtime/equipment/bandana-thumbnail.png"),
  stars: require("../../assets/runtime/equipment/stars-thumbnail.png"),
};
export function shopArt(itemId: string): ImageSourcePropType | undefined {
  return shopThumbnails[itemId];
}
export function bedArt(bedName: string): ImageSourcePropType | undefined {
  return beds[bedName];
}

// Fitted outfit overlays share the pet's neutral-pose canvas; later chapters reuse their species master.
const outfitSpecies: Record<string, string> = {
  dock: "dock", cafe: "cafe", lagoon: "lagoon", market: "market", park: "park", festival: "festival",
  routine: "dock", travel: "dock", health: "dock", opinions: "dock", solutions: "dock",
  home: "cafe", cooking: "cafe", community: "cafe", future: "cafe", reflection: "cafe",
  school: "lagoon", nature: "lagoon", stories: "lagoon", culture: "lagoon",
};
const outfitOverlays: Record<string, Record<string, ImageSourcePropType>> = {
  bandana: {
    dock: require("../../assets/runtime/equipment/bandana-dock.png"),
    cafe: require("../../assets/runtime/equipment/bandana-cafe.png"),
    lagoon: require("../../assets/runtime/equipment/bandana-lagoon.png"),
    market: require("../../assets/runtime/equipment/bandana-market.png"),
    park: require("../../assets/runtime/equipment/bandana-park.png"),
    festival: require("../../assets/runtime/equipment/bandana-festival.png"),
  },
  stars: {
    dock: require("../../assets/runtime/equipment/stars-dock.png"),
    cafe: require("../../assets/runtime/equipment/stars-cafe.png"),
    lagoon: require("../../assets/runtime/equipment/stars-lagoon.png"),
    market: require("../../assets/runtime/equipment/stars-market.png"),
    park: require("../../assets/runtime/equipment/stars-park.png"),
    festival: require("../../assets/runtime/equipment/stars-festival.png"),
  },
};
/** Outfit overlay fitted to the mission pet's neutral-pose canvas; shown beside the pet, never composited over poses. */
export function outfitArt(mission: string, outfit?: string): ImageSourcePropType | undefined {
  if (!outfit) return undefined;
  const species = outfitSpecies[mission];
  return species ? outfitOverlays[outfit]?.[species] : undefined;
}

/** Posed character identity for a chapter's pet; later chapters reuse their approved species master. */
export function petIdentity(mission: string): string | undefined {
  return characters[mission] ? mission : outfitSpecies[mission];
}

// Answer options that name a lesson object. A challenge shows object art only when every option has one,
// so pictures never single out the correct answer.
const optionObjects: Record<string, string> = {
  "red ball": "ball-red", "blue ball": "ball-blue", "yellow ball": "ball-yellow", "green ball": "ball-green",
  milk: "milk", "the milk": "milk", water: "water", "the water": "water", bread: "bread", "the bread": "bread",
  apple: "apple", "the apple": "apple", food: "food", music: "music",
  "small creature": "creature-small", "big creature": "creature-big",
};
export function optionArt(options: readonly string[]): (ImageSourcePropType | undefined)[] {
  const art = options.map((option) => vocabulary[optionObjects[option.trim().toLowerCase()]]);
  return art.every(Boolean) ? art : options.map(() => undefined);
}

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
