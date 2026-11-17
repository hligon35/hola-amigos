export type Challenge = { id: string; skill: string; kind: 'choice' | 'sentence'; prompt: string; spanish: string; meaning: string; hint: string; options: string[]; answer: string };
export const challenges: Challenge[] = [
  { id: 'hello', skill: 'Greetings', kind: 'choice', prompt: 'The puppy peeks out. How do you say hello?', spanish: 'Hola', meaning: 'Hello', hint: 'Hola is a friendly greeting.', options: ['Gracias', 'Hola', 'Adiós'], answer: 'Hola' },
  { id: 'intro', skill: 'Introductions', kind: 'sentence', prompt: 'Introduce yourself to your new friend.', spanish: 'Me llamo {name}', meaning: 'My name is {name}', hint: 'Start with Me, then llamo, then your name.', options: ['{name}', 'llamo', 'Me'], answer: 'Me llamo {name}' },
  { id: 'red', skill: 'Colors', kind: 'choice', prompt: 'Three balls washed ashore. Find la pelota roja.', spanish: 'La pelota roja', meaning: 'The red ball', hint: 'Roja means red. Choose the red ball.', options: ['Blue ball', 'Red ball', 'Yellow ball'], answer: 'Red ball' },
  { id: 'thanks', skill: 'Manners', kind: 'choice', prompt: 'The puppy brings you a shell. Say thank you!', spanish: 'Gracias', meaning: 'Thank you', hint: 'Gracias shows that you appreciate something.', options: ['Hola', 'Gracias', 'Me llamo'], answer: 'Gracias' },
  { id: 'recall', skill: 'Greetings', kind: 'choice', prompt: 'One last challenge! What does Hola mean?', spanish: 'Hola', meaning: 'Hello', hint: 'Think about the first thing you said to the puppy.', options: ['Goodbye', 'Thank you', 'Hello'], answer: 'Hello' },
];
export const personalize = (value: string, name: string) => value.replaceAll('{name}', name);
