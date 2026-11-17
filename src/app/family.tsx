import { Action, Body, Card, Screen, Title } from '../components/ui';
import { useGame } from '../game/store';
import { router } from 'expo-router';
export default function Family() {
 const { save } = useGame();
 return <Screen><Title>Family progress</Title><Body>Shared-device overview. This is not a PIN-protected parent area. Practice accuracy includes retries and is not a fluency score.</Body>{!save.players.length && <Body>Create an explorer to start.</Body>}{save.players.map(p => <Card key={p.id}><Title>{p.name}</Title><Body>{p.completed ? 'Dock rescue complete' : `Dock challenge ${p.step + 1} of 5`} · {p.coins} shells</Body>{Object.entries(p.skills).map(([skill, v]) => <Body key={skill}>{skill}: {v.correct} correct / {v.attempts} attempts</Body>)}<Body>Try together: say “Hola” and introduce yourselves with “Me llamo…”</Body></Card>)}<Action label="Choose explorer" secondary onPress={() => router.replace('/')} /></Screen>;
}
