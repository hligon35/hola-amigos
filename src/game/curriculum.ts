import type { Mission, Challenge } from "./content.ts";

type Chapter = {
  difficulty: Mission["difficulty"];
  id: string;
  title: string;
  place: string;
  pet: string;
  skill: string;
  explanation: string;
  rows: [string, string][];
};
const chapters: Chapter[] = [
  {
    difficulty: "beginner",
    id: "home",
    title: "A cozy home",
    place: "Home Harbor",
    pet: "Kitten",
    skill: "Nouns and agreement",
    explanation:
      "Use el with masculine nouns and la with feminine nouns. Most describing words follow the noun and agree with it. Mi and tu mean my and your.",
    rows: [
      ["La casa", "The house"],
      ["El libro", "The book"],
      ["Mi perro es pequeño", "My dog is small"],
      ["La gata es pequeña", "The female cat is small"],
      ["Tengo un libro", "I have a book"],
      ["Tu casa es grande", "Your house is big"],
    ],
  },
  {
    difficulty: "beginner",
    id: "routine",
    title: "A day with friends",
    place: "Morning Meadow",
    pet: "Puppy",
    skill: "Present tense",
    explanation:
      "Spanish verb endings tell you who acts. Hablo means I speak; hablamos means we speak. No goes before a verb to make it negative.",
    rows: [
      ["Yo hablo español", "I speak Spanish"],
      ["Ella come una manzana", "She eats an apple"],
      ["Nosotros bebemos agua", "We drink water"],
      ["No tengo leche", "I do not have milk"],
      ["¿Tienes agua?", "Do you have water?"],
      ["Me gusta leer", "I like to read"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "travel",
    title: "The missing ticket",
    place: "Travel Terminal",
    pet: "Puppy",
    skill: "Travel questions",
    explanation:
      "Use ¿Dónde…? for where and ¿A qué hora…? for at what time. A las introduces most clock times. Necesito plus a noun states a need.",
    rows: [
      ["Necesito un billete", "I need a ticket"],
      ["¿Dónde está la estación?", "Where is the station?"],
      ["El tren sale a las ocho", "The train leaves at eight"],
      ["Quiero ir al museo", "I want to go to the museum"],
      ["¿A qué hora llega el autobús?", "At what time does the bus arrive?"],
      ["Hay una parada cerca", "There is a stop nearby"],
      ["Voy a viajar mañana", "I am going to travel tomorrow"],
      ["Perdí mi billete ayer", "I lost my ticket yesterday"],
      ["¿Puede ayudarme, por favor?", "Can you help me, please?"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "cooking",
    title: "Lunch for the team",
    place: "Kitchen Cove",
    pet: "Kitten",
    skill: "Instructions and quantities",
    explanation:
      "Para plus an infinitive gives a purpose. Necesitamos means we need. Common recipe commands include corta and añade. Learn commands as useful chunks before changing their endings.",
    rows: [
      ["Necesitamos dos tomates", "We need two tomatoes"],
      ["Corta el pan, por favor", "Cut the bread, please"],
      ["Añade un poco de agua", "Add a little water"],
      ["La sopa está caliente", "The soup is hot"],
      ["Prefiero comer verduras", "I prefer to eat vegetables"],
      ["No como carne", "I do not eat meat"],
      ["Voy a preparar la cena", "I am going to prepare dinner"],
      ["Comimos juntos ayer", "We ate together yesterday"],
      ["¿Quieres probar la sopa?", "Do you want to try the soup?"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "school",
    title: "The school project",
    place: "Discovery School",
    pet: "Axolotl",
    skill: "Plans and reasons",
    explanation:
      "Tener que plus an infinitive expresses an obligation. Porque introduces a reason; pero introduces a contrast. Ir a plus an infinitive expresses a plan.",
    rows: [
      ["Tengo que estudiar hoy", "I have to study today"],
      ["Estamos haciendo un proyecto", "We are doing a project"],
      ["Estudio porque quiero aprender", "I study because I want to learn"],
      [
        "La tarea es difícil, pero interesante",
        "The homework is difficult, but interesting",
      ],
      ["Mi clase empieza a las nueve", "My class starts at nine"],
      ["¿Puedes repetir la pregunta?", "Can you repeat the question?"],
      ["Voy a trabajar con mis amigos", "I am going to work with my friends"],
      ["Terminé la tarea anoche", "I finished the homework last night"],
      ["Necesito más tiempo para terminar", "I need more time to finish"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "health",
    title: "A friend needs rest",
    place: "Wellness Woods",
    pet: "Puppy",
    skill: "Feelings and advice",
    explanation:
      "Me duele is used with one painful body part; me duelen with several. Deberías plus an infinitive gives advice. Estoy describes a temporary condition.",
    rows: [
      ["Me duele la cabeza", "My head hurts"],
      ["Estoy cansado hoy", "I am tired today"],
      ["Necesito descansar un poco", "I need to rest a little"],
      ["Deberías beber más agua", "You should drink more water"],
      ["¿Desde cuándo te sientes mal?", "Since when have you felt unwell?"],
      ["Me siento mejor ahora", "I feel better now"],
      ["Voy a llamar a mi familia", "I am going to call my family"],
      ["Dormí bien anoche", "I slept well last night"],
      ["Espero que te mejores pronto", "I hope you get better soon"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "nature",
    title: "The forest cleanup",
    place: "Forest Trail",
    pet: "Axolotl",
    skill: "Comparisons and descriptions",
    explanation:
      "Más… que compares two things. Tan… como expresses equality. Había describes what existed in a past scene; hay describes what exists now.",
    rows: [
      ["Este árbol es más alto que ese", "This tree is taller than that one"],
      ["El río está más limpio hoy", "The river is cleaner today"],
      ["Hay menos basura en el parque", "There is less rubbish in the park"],
      ["Debemos cuidar los animales", "We must look after the animals"],
      [
        "La tortuga es tan pequeña como mi mano",
        "The turtle is as small as my hand",
      ],
      ["Había muchos pájaros aquí", "There were many birds here"],
      ["Recogimos la basura ayer", "We picked up the rubbish yesterday"],
      ["Vamos a plantar un árbol", "We are going to plant a tree"],
      ["Si llueve, nos quedamos en casa", "If it rains, we stay at home"],
    ],
  },
  {
    difficulty: "intermediate",
    id: "community",
    title: "The neighborhood fair",
    place: "Community Square",
    pet: "Kitten",
    skill: "Past events and invitations",
    explanation:
      "The preterite describes completed events: compré, fui, vimos. Me gustaría is a polite way to say I would like. ¿Te gustaría…? offers an invitation.",
    rows: [
      ["Ayer fui al mercado", "Yesterday I went to the market"],
      ["Compré un regalo para mi hermana", "I bought a gift for my sister"],
      [
        "Vimos a nuestros amigos en la plaza",
        "We saw our friends in the square",
      ],
      [
        "Me gustaría participar en la feria",
        "I would like to take part in the fair",
      ],
      ["¿Te gustaría venir con nosotros?", "Would you like to come with us?"],
      ["Podemos ayudar después de clase", "We can help after class"],
      ["La fiesta fue muy divertida", "The party was very fun"],
      ["Antes vivía cerca del parque", "I used to live near the park"],
      [
        "Cuando era pequeño, jugaba aquí",
        "When I was little, I used to play here",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "stories",
    title: "The lighthouse mystery",
    place: "Story Lighthouse",
    pet: "Axolotl",
    skill: "Narrating events",
    explanation:
      "Use the imperfect for background or ongoing past action and the preterite for completed events. Mientras connects simultaneous actions. Ya había plus a participle places an event before another past event.",
    rows: [
      ["Mientras caminaba, vi una luz", "While I was walking, I saw a light"],
      ["El mar estaba tranquilo aquella noche", "The sea was calm that night"],
      [
        "De repente, alguien abrió la puerta",
        "Suddenly, someone opened the door",
      ],
      ["Ya habíamos encontrado la llave", "We had already found the key"],
      [
        "Cuando llegamos, la luz se había apagado",
        "When we arrived, the light had gone out",
      ],
      [
        "Aunque tenía miedo, decidí entrar",
        "Although I was afraid, I decided to go in",
      ],
      [
        "Si hubiera sabido la verdad, habría esperado",
        "If I had known the truth, I would have waited",
      ],
      [
        "La persona que vimos era la guardiana",
        "The person we saw was the keeper",
      ],
      [
        "Al final, comprendimos lo que había pasado",
        "In the end, we understood what had happened",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "opinions",
    title: "The island council",
    place: "Council Hall",
    pet: "Puppy",
    skill: "Opinions and evidence",
    explanation:
      "Creo que usually introduces an indicative statement; no creo que commonly introduces a subjunctive. Sin embargo signals contrast. En mi opinión frames your own view.",
    rows: [
      [
        "En mi opinión, debemos escuchar a todos",
        "In my opinion, we must listen to everyone",
      ],
      ["Creo que esta propuesta es útil", "I think this proposal is useful"],
      [
        "No creo que sea la mejor solución",
        "I do not think it is the best solution",
      ],
      [
        "Es importante que todos participen",
        "It is important that everyone participates",
      ],
      [
        "Estoy de acuerdo, aunque tengo una duda",
        "I agree, although I have a doubt",
      ],
      [
        "Sin embargo, necesitamos más información",
        "However, we need more information",
      ],
      [
        "Según los datos, el plan funciona",
        "According to the data, the plan works",
      ],
      [
        "Por eso, propongo que probemos otra opción",
        "Therefore, I propose that we try another option",
      ],
      [
        "Lo que más me preocupa es el coste",
        "What worries me most is the cost",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "future",
    title: "Design tomorrow",
    place: "Future Workshop",
    pet: "Kitten",
    skill: "Hypotheses and conditions",
    explanation:
      "Si plus an imperfect subjunctive can introduce an unlikely condition, followed by a conditional result. Real future conditions use present after si: si tenemos tiempo, iremos.",
    rows: [
      [
        "Si tuviera más tiempo, aprendería otro idioma",
        "If I had more time, I would learn another language",
      ],
      [
        "Si tenemos tiempo, visitaremos el museo",
        "If we have time, we will visit the museum",
      ],
      ["Me gustaría que vinieras mañana", "I would like you to come tomorrow"],
      [
        "Cuando termine el proyecto, descansaré",
        "When I finish the project, I will rest",
      ],
      ["Ojalá podamos trabajar juntos", "I hope we can work together"],
      ["Para entonces, habremos terminado", "By then, we will have finished"],
      [
        "Es posible que cambien los planes",
        "It is possible that the plans will change",
      ],
      [
        "A menos que llueva, saldremos temprano",
        "Unless it rains, we will leave early",
      ],
      [
        "Haría falta más ayuda para lograrlo",
        "More help would be needed to achieve it",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "culture",
    title: "The traveling exhibition",
    place: "Culture Gallery",
    pet: "Axolotl",
    skill: "Explaining and qualifying",
    explanation:
      "Relative clauses add information about people or things. Quien refers to a person. Aunque can acknowledge a fact with the indicative or an uncertain situation with the subjunctive.",
    rows: [
      [
        "Esta es la artista cuyo trabajo admiramos",
        "This is the artist whose work we admire",
      ],
      [
        "El cuadro representa una tradición local",
        "The painting represents a local tradition",
      ],
      [
        "Se dice que esta historia es muy antigua",
        "It is said that this story is very old",
      ],
      [
        "Aunque no conozca la canción, puedo escuchar",
        "Even if I do not know the song, I can listen",
      ],
      [
        "Quien quiera participar puede inscribirse",
        "Whoever wants to participate can register",
      ],
      [
        "Lo interesante es cómo cambia la tradición",
        "What is interesting is how the tradition changes",
      ],
      [
        "No solo es bonito, sino también significativo",
        "It is not only beautiful, but also meaningful",
      ],
      [
        "Me sorprendió que hubiera tantas personas",
        "I was surprised that there were so many people",
      ],
      [
        "Conviene distinguir los hechos de las opiniones",
        "It is useful to distinguish facts from opinions",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "solutions",
    title: "Save the sanctuary",
    place: "Sanctuary Summit",
    pet: "Puppy",
    skill: "Negotiation and proposals",
    explanation:
      "Polite conditionals soften requests. Te agradecería que is commonly followed by an imperfect subjunctive. Para que takes the subjunctive when expressing a purpose for another action.",
    rows: [
      [
        "¿Sería posible cambiar la fecha?",
        "Would it be possible to change the date?",
      ],
      [
        "Te agradecería que revisaras el informe",
        "I would appreciate it if you reviewed the report",
      ],
      [
        "Buscamos una solución que beneficie a todos",
        "We are looking for a solution that benefits everyone",
      ],
      [
        "Hemos reducido los gastos sin perder calidad",
        "We have reduced expenses without losing quality",
      ],
      [
        "Organizamos turnos para que nadie se canse",
        "We organize shifts so that nobody gets tired",
      ],
      [
        "Si hubiéramos actuado antes, habríamos ahorrado tiempo",
        "If we had acted earlier, we would have saved time",
      ],
      [
        "A pesar de las dificultades, seguimos adelante",
        "Despite the difficulties, we keep moving forward",
      ],
      [
        "Lo resolveremos siempre que colaboremos",
        "We will solve it provided that we work together",
      ],
      [
        "Llegamos a un acuerdo después de debatir",
        "We reached an agreement after debating",
      ],
    ],
  },
  {
    difficulty: "advanced",
    id: "reflection",
    title: "The voyager’s journal",
    place: "Voyager Lookout",
    pet: "Kitten",
    skill: "Reflection and connected discourse",
    explanation:
      "Use cohesive phrases to organize ideas: por un lado, por otro lado, en conclusión. El hecho de que often introduces a subjunctive when evaluating a fact.",
    rows: [
      [
        "Por un lado, aprendí mucho; por otro, necesito practicar",
        "On the one hand, I learned a lot; on the other, I need to practise",
      ],
      [
        "El hecho de que sea difícil no significa que sea imposible",
        "The fact that it is difficult does not mean that it is impossible",
      ],
      [
        "Cuanto más practico, más confianza tengo",
        "The more I practise, the more confidence I have",
      ],
      [
        "Me alegra haber ayudado a mis amigos",
        "I am glad to have helped my friends",
      ],
      [
        "De haberlo sabido, habría elegido otra ruta",
        "Had I known, I would have chosen another route",
      ],
      [
        "No fue hasta ayer cuando entendí el problema",
        "It was not until yesterday that I understood the problem",
      ],
      [
        "Puede que me equivoque, pero quiero intentarlo",
        "I may be wrong, but I want to try",
      ],
      [
        "En conclusión, la experiencia mereció la pena",
        "In conclusion, the experience was worth it",
      ],
      [
        "Seguiré aprendiendo por mucho que ya sepa",
        "I will keep learning no matter how much I already know",
      ],
    ],
  },
];

const extraFinales: Record<string, [string, string]> = {
  stories: [
    "Nunca olvidaré lo que descubrimos aquella noche",
    "I will never forget what we discovered that night",
  ],
  opinions: [
    "Sugiero que escuchemos otra perspectiva",
    "I suggest that we listen to another perspective",
  ],
  future: [
    "En cuanto sepamos la fecha, te avisaremos",
    "As soon as we know the date, we will let you know",
  ],
  culture: [
    "Es fundamental que respetemos otras costumbres",
    "It is essential that we respect other customs",
  ],
  solutions: [
    "Con tal de que todos ayuden, terminaremos a tiempo",
    "Provided that everyone helps, we will finish on time",
  ],
  reflection: [
    "A medida que aprendo, descubro nuevas preguntas",
    "As I learn, I discover new questions",
  ],
};
for (const chapter of chapters)
  if (extraFinales[chapter.id]) chapter.rows.push(extraFinales[chapter.id]);

function scramble(words: string[], seed: number): string[] {
  const result = [...words];
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const expandedMissions: Mission[] = chapters.map((chapter) => ({
  id: chapter.id,
  difficulty: chapter.difficulty,
  title: chapter.title,
  place: chapter.place,
  pet: chapter.pet,
  reward: chapter.difficulty === "beginner" ? 50 : 70,
  story: `Help your friends at ${chapter.place}. Learn ${chapter.skill.toLowerCase()}, then use it in a final mission.`,
  challenges: [
    ...chapter.rows,
    chapter.rows[0],
    chapter.rows[chapter.rows.length - 1],
  ].map(([sourceSpanish, sourceMeaning], index): Challenge => {
    const finale = index >= chapter.rows.length;
    const pair =
      index === chapter.rows.length
        ? chapter.rows.slice(0, 2)
        : chapter.rows.slice(-2);
    const punctuate = (text: string) =>
      /[.!?]$/.test(text) ? text : `${text}.`;
    const spanish = finale
      ? pair.map((row) => punctuate(row[0])).join(" ")
      : sourceSpanish;
    const meaning = finale
      ? pair.map((row) => punctuate(row[1])).join(" ")
      : sourceMeaning;
    const kind = finale
      ? "cloze"
      : (["listen", "sentence", "choice", "cloze"] as const)[index % 4];
    const alternatives: Record<string, string[]> = {
      "Necesito un billete": ["Necesito un boleto"],
      "¿Dónde está la estación?": ["¿Dónde se encuentra la estación?"],
      "¿Puede ayudarme, por favor?": ["¿Me puede ayudar, por favor?"],
      "¿Puedes repetir la pregunta?": [
        "¿Puedes repetir la pregunta, por favor?",
      ],
    };
    const other = chapter.rows[(index + 1) % chapter.rows.length][1];
    const another = chapter.rows[(index + 2) % chapter.rows.length][1];
    return {
      id: `goal${index + 1}`,
      skill: chapter.skill,
      kind,
      spanish,
      meaning,
      prompt: finale
        ? `Final mission at ${chapter.place}: write in Spanish, “${meaning}”`
        : kind === "sentence"
          ? `Build: “${meaning}”`
          : kind === "cloze"
            ? `Write in Spanish: “${meaning}”`
            : kind === "listen"
              ? "Listen and choose the meaning."
              : `What does “${spanish}” mean?`,
      answer: kind === "sentence" || kind === "cloze" ? spanish : meaning,
      options:
        kind === "sentence"
          ? scramble(spanish.split(" "), index + chapter.id.length * 31)
          : kind === "cloze"
            ? []
            : index % 3 === 0
              ? [meaning, other, another]
              : index % 3 === 1
                ? [other, meaning, another]
                : [other, another, meaning],
      acceptedAnswers: alternatives[spanish],
      hint: `Try this phrase: ${spanish}`,
      explanation: chapter.explanation,
      finale,
      context: `Your friend at ${chapter.place} needs to communicate this: “${meaning}”. What would you say in Spanish?`,
    };
  }),
}));
