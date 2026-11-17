import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { Action, Body, Card, Screen, Title } from '../components/ui';
import { useGame } from '../game/store';
import { answer, advance } from '../game/model';
import { challenges, personalize } from '../game/content';
export default function Mission() {
 const { id } = useLocalSearchParams<{ id: string }>(); const { player, update } = useGame(); const p = player(id);
 const [words, setWords] = useState<number[]>([]); const [feedback, setFeedback] = useState(''); const [correct, setCorrect] = useState(false); const [hint, setHint] = useState(false); const [finished, setFinished] = useState(false); const locked = useRef(false);
 useEffect(() => () => { void Speech.stop(); }, []);
 if (!p) return <Screen><Body>Choose an explorer first.</Body><Action label="Choose explorer" onPress={() => router.replace('/')} /></Screen>;
 const q = challenges[p.step]; const text = (v: string) => personalize(v, p.name);
 const submit = (value: string) => { if (locked.current) return; const ok = value === text(q.answer); locked.current = ok; update(v => ({ ...v, players: v.players.map(x => x.id === id ? answer(x, ok) : x) })); setCorrect(ok); setFeedback(ok ? '¡Muy bien! You helped your new friend.' : 'Keep exploring! Try the clue or listen again.'); if (!ok) setHint(true); };
 if (finished) return <Screen><Title>Welcome home, little friend!</Title><Card><Body>You rescued a puppy and unlocked a cozy bed. Your first rescue earns 30 shells; replays help you practice.</Body><Action label="Meet your puppy" onPress={() => router.replace({ pathname: '/sanctuary', params: { id } })} /></Card></Screen>;
 return <Screen><Body>{p.companion} · Dock adventure</Body><Title>Challenge {p.step + 1} / {challenges.length}</Title><Card><Title>{q.prompt}</Title>{q.id !== 'recall' && <><Body>{text(q.spanish)}</Body>{p.guided && <Body>{text(q.meaning)}</Body>}</>}<Action label="Listen in Spanish" secondary onPress={() => { void Speech.stop(); Speech.speak(text(q.spanish), { language: 'es-MX', rate: 0.8, onError: () => setFeedback('Audio is unavailable. You can still use the written words.') }); }} /><Body>For iPhone audio, turn silent mode off.</Body>
 {q.kind === 'choice' ? q.options.map(o => <Action key={o} label={text(o)} disabled={correct} onPress={() => submit(text(o))} />) : <><Body>{words.length ? words.map(i => text(q.options[i])).join(' ') : 'Tap words in order to build your introduction.'}</Body>{q.options.map((o, i) => <Action key={i} label={text(o)} disabled={correct || words.includes(i)} secondary onPress={() => setWords(v => [...v, i])} />)}<Action label="Check sentence" disabled={correct || words.length !== q.options.length} onPress={() => submit(words.map(i => text(q.options[i])).join(' '))} /><Action label="Clear sentence" disabled={correct} secondary onPress={() => setWords([])} /></>}
 {!!feedback && <Text accessibilityRole="alert" style={{ fontSize: 18, color: '#23584b' }}>{feedback}</Text>}{hint && <Body>{q.hint}</Body>}<Action label="Give me a clue" secondary onPress={() => setHint(true)} />{correct && <Action label={p.step === challenges.length - 1 ? 'Bring puppy home' : 'Continue'} onPress={() => { if (!locked.current) return; const last = p.step === challenges.length - 1; update(v => ({ ...v, players: v.players.map(x => x.id === id ? advance(x) : x) })); setWords([]); setCorrect(false); setFeedback(''); setHint(false); if (last) setFinished(true); locked.current = false; }} />}</Card><Action label="Back to journey · keep progress" secondary onPress={() => router.back()} /></Screen>;
}
