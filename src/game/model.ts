import { challenges } from './content.ts';
export type Progress = { attempts: number; correct: number };
export type Player = { id: string; name: string; guided: boolean; companion: string; step: number; completed: boolean; coins: number; petName: string; bed: string; skills: Record<string, Progress> };
export type Save = { version: 1; players: Player[] };
export const companions = ['Coral axolotl', 'Moon axolotl', 'Sunny axolotl'];
export function createPlayer(name: string, id: string): Player {
  return { id, name: name.trim(), guided: true, companion: companions[0], step: 0, completed: false, coins: 0, petName: 'Amigo', bed: 'Cozy bed', skills: {} };
}
export function answer(player: Player, correct: boolean): Player {
  const skill = challenges[player.step]?.skill;
  if (!skill) return player;
  const prior = player.skills[skill] ?? { attempts: 0, correct: 0 };
  return { ...player, skills: { ...player.skills, [skill]: { attempts: prior.attempts + 1, correct: prior.correct + Number(correct) } } };
}
export function advance(player: Player): Player {
  if (player.step < challenges.length - 1) return { ...player, step: player.step + 1 };
  return { ...player, step: 0, completed: true, coins: player.coins + (player.completed ? 0 : 30) };
}
export function decode(raw: string): Save {
  const value = JSON.parse(raw);
  if (value?.version !== 1 || !Array.isArray(value.players)) throw new Error('Unsupported save');
  const ids = new Set<string>();
  for (const p of value.players) {
    if (!p || typeof p.id !== 'string' || ids.has(p.id) || typeof p.name !== 'string' || !p.name.trim() || p.name.length > 20 || typeof p.guided !== 'boolean' || !companions.includes(p.companion) || !Number.isInteger(p.step) || p.step < 0 || p.step >= challenges.length || typeof p.completed !== 'boolean' || !Number.isInteger(p.coins) || p.coins < 0 || typeof p.petName !== 'string' || typeof p.bed !== 'string' || !p.skills || typeof p.skills !== 'object') throw new Error('Invalid save');
    ids.add(p.id);
    for (const s of Object.values(p.skills) as Progress[]) if (!s || !Number.isInteger(s.attempts) || !Number.isInteger(s.correct) || s.correct < 0 || s.attempts < s.correct) throw new Error('Invalid skill');
  }
  return value as Save;
}
