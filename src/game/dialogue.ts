export const events = [
  "welcome",
  "correct",
  "retry",
  "rescue",
  "review",
  "care",
] as const;
export const characters = ["axolotl", "puppy", "kitten", "keeper"] as const;
export type GameEvent = (typeof events)[number];
export type Character = (typeof characters)[number];
export const lines: Record<GameEvent, string[]> = {
  welcome: [
    "¡Hola! A new adventure is waiting. Let’s take it one step at a time.",
    "Ready, explorer? I’ll be right here if you need a clue.",
    "Our friends need a little help. Let’s see what we can discover!",
  ],
  correct: [
    "¡Muy bien! You used your Spanish to help a friend.",
    "¡Genial! That worked. I knew we could figure it out.",
    "Nice thinking! One little step, one big adventure.",
  ],
  retry: [
    "We’re still learning. Let’s listen once more and try again.",
    "Hmm… let’s look for a clue together. There’s no rush.",
    "You can do this. Try a different answer, and I’ll stay with you.",
  ],
  rescue: [
    "Welcome home, amigo! You made a new friend today.",
    "¡Gracias! Our sanctuary just got a little more wonderful.",
    "We did it together! Let’s make our new friend comfortable.",
  ],
  review: [
    "Let’s see what we remember. A little practice helps our next adventure.",
    "Our memory trail is ready. Shall we follow it together?",
    "Some familiar words are back for a visit. ¡Vamos!",
  ],
  care: [
    "¡Gracias, amigo! Spending time together is the best reward.",
    "Our cozy corner feels even happier with you here.",
    "A snack, a game, a little rest… what a lovely day.",
  ],
};
export type Cue = {
  event: GameEvent;
  character: Character;
  mission: string;
  streakBand: "new" | "learning" | "confident";
};
export type Dialogue = {
  line: string;
  delayMs: number;
  source: "local" | "ai";
};
export function localDialogue(
  event: GameEvent,
  index = Math.floor(Math.random() * 3),
  character: Character = "axolotl",
): Dialogue {
  return {
    line: approvedLines(event, character)[
      Math.abs(index) % approvedLines(event, character).length
    ],
    delayMs: character === "puppy" ? 380 : character === "keeper" ? 850 : 600,
    source: "local",
  };
}
export function validDialogue(
  value: unknown,
  event: GameEvent,
  character: Character = "axolotl",
): value is Dialogue {
  if (!value || typeof value !== "object") return false;
  const v = value as Dialogue;
  return (
    approvedLines(event, character).includes(v.line) &&
    Number.isInteger(v.delayMs) &&
    v.delayMs >= 250 &&
    v.delayMs <= 1800 &&
    ["local", "ai"].includes(v.source)
  );
}

const voices: Record<Character, Record<GameEvent, string[]>> = {
  axolotl: lines,
  puppy: {
    welcome: [
      "¡Hola! I found something by the dock. Will you come look?",
      "My tail says adventure time! Let’s take a look together.",
      "I’m a little shy… but I think we could be friends. ¡Hola!",
    ],
    correct: [
      "¡Sí! That’s it! My tail is doing a happy dance.",
      "You found it! ¡Gracias! Let’s see what comes next.",
      "Woof—uh, I mean, ¡muy bien! You helped me!",
    ],
    retry: [
      "Oops! My nose gets confused sometimes too. Let’s try again.",
      "Could we look one more time? I’ll wait right here.",
      "A clue might help us sniff out the answer.",
    ],
    rescue: [
      "A cozy home… for me? ¡Gracias, amigo!",
      "I brought my favorite ball. Can we keep it here?",
      "New home, new friend, best day ever!",
    ],
    review: [
      "I remember this trail! Do you remember the words?",
      "Let’s sniff out a few familiar phrases.",
      "Practice time? I’ll bring the ball!",
    ],
    care: [
      "A snack and a friend! ¡Gracias!",
      "Playtime with you is my favorite adventure.",
      "That was lovely. I think I’ll curl up here.",
    ],
  },
  kitten: {
    welcome: [
      "What’s over there? My whiskers say we should investigate.",
      "¡Hola! I saved you a sunny spot.",
      "I was just exploring. Want to come along?",
    ],
    correct: [
      "Purr-fect thinking! ¡Muy bien!",
      "You noticed the clue! I like how you think.",
      "¡Sí! We make a clever little team.",
    ],
    retry: [
      "Hmm. Let’s be curious and try another way.",
      "Even kittens miss a jump sometimes. Try again with me.",
      "Shall we take a closer look at that clue?",
    ],
    rescue: [
      "A sunny window and a friend… I could get used to this.",
      "¡Gracias! I think this is my new favorite place.",
      "May I claim this cozy corner? It feels like home.",
    ],
    review: [
      "A few words are hiding on our memory trail. Let’s find them.",
      "I’m curious… which phrases do you remember?",
      "Let’s stretch our paws and our memories.",
    ],
    care: [
      "That was just what I needed. ¡Gracias!",
      "Purr… spending time together feels nice.",
      "A little play, a little rest. A lovely day.",
    ],
  },
  keeper: {
    welcome: [
      "¡Buenos días! Welcome to our little market.",
      "Take your time. There is plenty to discover today.",
      "¡Hola! Could you help me with a small task?",
    ],
    correct: [
      "¡Excelente! That is exactly what we needed.",
      "Well done. Your Spanish helped someone today.",
      "¡Muy bien! You are becoming a thoughtful explorer.",
    ],
    retry: [
      "Take your time. We can work through it together.",
      "Listen once more, then try the choice that fits.",
      "A helpful clue is waiting whenever you need it.",
    ],
    rescue: [
      "Thank you for bringing our friend home safely.",
      "Your kindness made a difference. ¡Gracias!",
      "What a wonderful team you have become.",
    ],
    review: [
      "Welcome back. Shall we revisit some familiar phrases?",
      "A little practice will prepare us for the next adventure.",
      "Let’s see what your memory has kept for us.",
    ],
    care: [
      "Thank you for caring for our friends.",
      "That was a thoughtful choice. ¡Gracias!",
      "Our sanctuary grows through small acts of kindness.",
    ],
  },
};
export const approvedLines = (
  event: GameEvent,
  character: Character = "axolotl",
) => voices[character][event];
