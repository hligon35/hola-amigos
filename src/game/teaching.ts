import type { Challenge } from "./content.ts";
export function teachingNote(q: Challenge): string {
  const notes: Record<string, string> = {
    Introductions:
      "Me llamo means my name is. Keep Me llamo together, then add your name.",
    Colors:
      "Color words often follow the noun in Spanish: pelota roja means red ball. Roja agrees with the feminine word pelota.",
    Numbers:
      "Count in order: uno, dos, tres, cuatro, cinco. Say each number aloud, then try recalling it without looking.",
    Requests:
      "Quiero means I want. Add the thing you want: Quiero una manzana. Por favor makes a request polite.",
    Questions:
      "¿Dónde está…? asks where one person or thing is. Spanish marks questions at both the beginning and end.",
    Family:
      "Mi means my. Mi familia es grande describes your family. Es links the family to its description.",
    Preferences:
      "Me gusta means I like when talking about one thing or an activity. Me gusta la música means I like music.",
    Conversation:
      "¿Cómo estás? asks how you are. Answer with Estoy bien, gracias. Try saying the question and answer together.",
    Needs:
      "Spanish uses tengo, meaning I have, for hunger: Tengo hambre means I am hungry.",
    Activities:
      "Vamos a plus an activity invites people to do it together: Vamos a jugar means Let’s play.",
    Directions:
      "Izquierda means left and derecha means right. Point in the direction as you say each word.",
    Food: "Learn nouns with their article: la leche, el pan, la manzana. Articles help you remember grammatical gender.",
    Greetings:
      "Use Hola to greet someone and Hasta luego when you expect to see them again. Buenos días is a morning greeting.",
    Manners:
      "Gracias thanks someone. Por favor makes a request polite. Practice both in a short exchange.",
    Animals:
      "El gato means the cat; el perro means the dog. Learn the article and animal name together.",
    Descriptions:
      "Pequeño means small and grande means big. Describing words can change to agree with the noun.",
    Feelings:
      "Feliz means happy. Estoy feliz means I am happy: use estoy to describe how you feel.",
    Friends:
      "Amigo refers to a male friend; amiga refers to a female friend. Amigos can refer to a group of friends.",
  };
  return q.explanation ?? notes[q.skill] ?? q.hint;
}
