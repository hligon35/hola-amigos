import type { DifficultyId } from "./difficulties.ts";
export const conversations: {
  title: string;
  difficulty: DifficultyId;
  turns: [string, string][];
}[] = [
  {
    title: "At the café",
    difficulty: "beginner",
    turns: [
      ["Hola, buenos días.", "Hello, good morning."],
      ["Buenos días. ¿Agua o leche?", "Good morning. Water or milk?"],
      ["Agua, por favor.", "Water, please."],
      ["Aquí tienes.", "Here you are."],
    ],
  },
  {
    title: "A lost kitten",
    difficulty: "beginner",
    turns: [
      ["¿Dónde está el gato?", "Where is the cat?"],
      ["A la izquierda.", "To the left."],
      ["¡Gracias, amigo!", "Thank you, friend!"],
      ["Vamos a jugar.", "Let’s play."],
    ],
  },
  {
    title: "Catch the train",
    difficulty: "intermediate",
    turns: [
      ["Necesito un billete para mañana.", "I need a ticket for tomorrow."],
      ["¿A qué hora quieres viajar?", "At what time do you want to travel?"],
      ["El tren de las ocho, por favor.", "The eight o’clock train, please."],
      [
        "Muy bien. Sale de la estación central.",
        "Very good. It leaves from the central station.",
      ],
    ],
  },
  {
    title: "Work together",
    difficulty: "intermediate",
    turns: [
      [
        "¿Terminaste el proyecto ayer?",
        "Did you finish the project yesterday?",
      ],
      ["No, necesito más tiempo.", "No, I need more time."],
      [
        "Podemos trabajar juntos después de clase.",
        "We can work together after class.",
      ],
      [
        "Gracias. Voy a traer mis notas.",
        "Thanks. I am going to bring my notes.",
      ],
    ],
  },
  {
    title: "Council discussion",
    difficulty: "advanced",
    turns: [
      [
        "Creo que deberíamos cambiar el plan.",
        "I think we should change the plan.",
      ],
      [
        "Estoy de acuerdo, aunque necesitaríamos más tiempo.",
        "I agree, although we would need more time.",
      ],
      [
        "Si colaboráramos, podríamos terminar antes.",
        "If we worked together, we could finish earlier.",
      ],
      [
        "Propongo que escuchemos al resto del equipo.",
        "I propose that we listen to the rest of the team.",
      ],
    ],
  },
  {
    title: "Reflect and negotiate",
    difficulty: "advanced",
    turns: [
      [
        "¿Sería posible revisar nuestra propuesta?",
        "Would it be possible to revise our proposal?",
      ],
      [
        "Sí, siempre que todos puedan participar.",
        "Yes, provided that everyone can take part.",
      ],
      [
        "Me alegra que hayamos llegado a un acuerdo.",
        "I am glad that we have reached an agreement.",
      ],
      [
        "Cuanto más escuchamos, mejor colaboramos.",
        "The more we listen, the better we work together.",
      ],
    ],
  },
];
