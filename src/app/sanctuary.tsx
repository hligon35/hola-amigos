import { useState } from 'react';
import { TextInput } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Action, Body, Card, Screen, Title, s } from '../components/ui';
import { useGame } from '../game/store';
export default function Sanctuary() {
 const { id } = useLocalSearchParams<{ id: string }>(); const { player, update } = useGame(); const p = player(id); const [name, setName] = useState('');
 if (!p) return <Screen><Body>Choose an explorer first.</Body></Screen>;
 return <Screen><Title>{p.name}’s sanctuary</Title><Body>{p.coins} shells · Your pets are always happy to see you.</Body>{p.completed ? <Card><Title>{p.petName} · Puppy</Title><Body>Home sweet home! Your puppy has a {p.bed.toLowerCase()}.</Body><TextInput accessibilityLabel="Puppy name" placeholder="Give your puppy a name" maxLength={20} value={name} onChangeText={setName} style={s.input} /><Action label="Save puppy name" disabled={!name.trim()} onPress={() => { update(v => ({ ...v, players: v.players.map(x => x.id === id ? { ...x, petName: name.trim() } : x) })); setName(''); }} />{['Cozy bed', 'Ocean bed', 'Sunny bed'].map(b => <Action key={b} label={`${p.bed === b ? 'Selected: ' : ''}${b}`} secondary onPress={() => update(v => ({ ...v, players: v.players.map(x => x.id === id ? { ...x, bed: b } : x) }))} />)}</Card> : <Card><Body>Your first puppy is waiting at the dock. Finish the rescue to welcome him home.</Body></Card>}<Action label="Return to adventure" onPress={() => router.replace({ pathname: '/journey', params: { id } })} /></Screen>;
}
