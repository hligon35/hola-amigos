import { useState } from "react";
import { Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import {
  answer,
  advance,
  help,
  runFor,
  unlocked,
  type Player,
} from "../game/model";
import { getMission } from "../game/content";
import { companionIdentity, explorerArt, lessonArt, petIdentity, storyIcons, worldArt } from "../game/artwork";
import { characterVoice } from "../game/speech";
import { chapterBeat, speciesFor, type StoryBeat } from "../game/story";
import { Exercise } from "../components/Exercise";
import { Wallet } from "../components/Playful";
import { StoryPanel, StoryScene } from "../components/StoryScene";
import { FloatingCompanion } from "../components/FloatingCompanion";
import { InfoNote } from "../components/InfoPanels";
import { layout } from "../components/theme";

export default function Mission() {
  const { id, mission = "dock" } = useLocalSearchParams<{
    id: string;
    mission: string;
  }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const m = getMission(mission);
  const [finished, setFinished] = useState(false);
  const [earned, setEarned] = useState(0);
  const [round, setRound] = useState(0);
  const [opened, setOpened] = useState(false);
  if (!ready)
    return (
      <Screen resetKey={`${mission}/${round}/${finished}`}>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p || !m || !unlocked(p, mission))
    return (
      <Screen resetKey={`${mission}/${round}/${finished}`}>
        <Body>This mission isn’t available yet.</Body>
        <Action
          label="Return to HolaVerse"
          artwork={storyIcons.chooseExplorer}
          onPress={() => router.replace("/")}
        />
      </Screen>
    );
  const r = runFor(p, mission);
  const q = m.challenges[r.step];
  const change = (fn: (p: Player) => Player) =>
    update((v) => ({
      ...v,
      players: v.players.map((x) => (x.id === id ? fn(x) : x)),
    }));
  const pet = petIdentity(mission);
  const species = speciesFor(pet);
  const petVoice = characterVoice({ mission: pet, character: species, pet: true });
  const exit = () => router.replace({ pathname: "/journey", params: { id } });
  const scene = (beat: StoryBeat, extra: { stage?: "mission" | "rescue"; found?: ReturnType<typeof lessonArt> } = {}) => (
    <StoryScene mission={mission} title={m.title} beat={beat} progress={finished ? m.challenges.length : r.step + Number(r.solved)}
      total={m.challenges.length} pet={pet} petName={m.pet} explorer={explorerArt(p.name, p.avatar)}
      companion={companionIdentity(p.companion)} stage={extra.stage && worldArt(mission, extra.stage)}
      found={extra.found} onExit={exit} />
  );
  const companion = <FloatingCompanion inline player={p} />;
  if (finished)
    return (
      <Screen immersive resetKey={`${mission}/${round}/${finished}`}>
        {scene(chapterBeat("rescue", { mission, pet: species, petVoice }), { stage: "rescue" })}
        <StoryPanel>
          <Title>A new friend is home!</Title>
          <Wallet coins={p.coins} />
          <InfoNote tone="cream" icon="pets" title={earned ? `+${earned} rescue bonus shells!` : "A lovely adventure together!"}>
            {r.completed && `${m.pet} has a cozy home in your sanctuary. The first rescue earns ${m.reward} shop shells.`}
          </InfoNote>
          {r.completed && <InfoNote icon="school" title="Learning shells">
            Earned separately through answers and scheduled reviews.
          </InfoNote>}
          <Action
            label="Visit sanctuary"
            icon="pets"
            onPress={() =>
              router.replace({ pathname: "/sanctuary", params: { id } })
            }
          />
          <Action
            label="Continue journey"
            icon="explore"
            secondary
            onPress={exit}
          />
        </StoryPanel>
      </Screen>
    );
  // The opening vignette introduces the chapter before its first challenge.
  if (r.step === 0 && !r.solved && !opened)
    return (
      <Screen immersive resetKey={`${mission}/intro`}>
        {scene(chapterBeat("intro", { mission, pet: species, petVoice }), { stage: "mission" })}
        <StoryPanel>
          <Text style={layout.eyebrow}>{m.place.toUpperCase()}</Text>
          <Text accessibilityRole="header" style={layout.section}>{m.story}</Text>
          {companion}
          <Action label="Begin adventure" artwork={storyIcons.continueStory} onPress={() => setOpened(true)} />
        </StoryPanel>
      </Screen>
    );
  return (
    <Screen immersive resetKey={`${mission}/${round}/${finished}`}>
      <Exercise
        key={`${mission}-${r.step}-${round}`}
        q={q}
        nextLabel={
          q.finale && (r.helped || r.misses > 0)
            ? "Try finale again without clues"
            : "Continue"
        }
        name={p.name}
        companion={p.companion}
        guided={p.guided}
        solved={r.solved}
        mission={mission}
        scene={(beat) => scene(beat, { found: lessonArt(mission, q.id) })}
        companionSlot={companion}
        onHelp={() => change((x) => help(x, mission))}
        onAnswer={(ok) => change((x) => answer(x, ok, mission))}
        onNext={() => {
          const last = r.step === m.challenges.length - 1;
          const retryFinale = q.finale && (r.helped || r.misses > 0);
          change((x) => advance(x, mission));
          setRound((value) => value + 1);
          if (last && !retryFinale) {
            setEarned(r.completed ? 0 : m.reward);
            setFinished(true);
          }
        }}
      />
    </Screen>
  );
}
