import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useGameSpeech } from "./useGameSpeech";
import { Action, Body, Card, Title, s } from "./ui";
import { Artwork } from "./Artwork";
import { Mascot, FeedbackPanel, Reaction } from "./Playful";
import { petKind } from "./SanctuaryScene";
import { useFeedback } from "./FeedbackProvider";
import { PetTraining } from "./PetTraining";
import { ButtonRow } from "./SettingsRow";
import { Sheet } from "./Sheet";
import { ActivityCard } from "./CompactCards";
import { colors, layout } from "./theme";
import { activities, activityIcons, bedArt, outfitArt, shopArt } from "../game/artwork";
import { careFor, dayKey, type Pet, type Player } from "../game/model";
import { items, getMission } from "../game/content";
import { Glyph } from "./Glyph";
export function PetCard({
  pet,
  p,
  change,
  audio,
}: {
  pet: Pet;
  p: Player;
  change: (fn: (p: Player) => Player) => void;
  audio: boolean;
}) {
  const [name, setName] = useState("");
  const { play, stop } = useGameSpeech(audio);
  const [panel, setPanel] = useState<"wardrobe" | "training" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [lastChoice, setLastChoice] = useState("");
  const { signal } = useFeedback();
  const [activity, setActivity] = useState("");
  const [answer, setAnswer] = useState("");
  const choices = ["food", "play", "rest"] as const;
  const prompts = {
    food: { es: "Comida, por favor", en: "Food, please", correct: "Comida" },
    play: { es: "Vamos a jugar", en: "Let’s play", correct: "Jugar" },
    rest: {
      es: "Quiero descansar",
      en: "I want to rest",
      correct: "Descansar",
    },
  };
  const selected = choices.includes(activity as (typeof choices)[number])
    ? prompts[activity as (typeof choices)[number]]
    : undefined;
  const done = p.care[`${dayKey()}/${pet.mission}`] ?? [];
  return (
    <Reaction
      attempt={attempt}
      result={
        answer ? (answer.startsWith("¡Gracias") ? "success" : "retry") : null
      }
    >
      <Card color="#fffaf0">
        <Mascot
          kind={petKind(pet.mission)}
          mission={pet.mission}
          mood={answer.startsWith("¡Gracias") ? (lastChoice === "Descansar" ? "resting" : "celebrate") : answer ? "encouraging" : activity ? "thinking" : "happy"}
        />
        <View style={{ alignItems: "center", gap: 4 }}><Title>{pet.name}</Title><Text style={layout.small}>A happy friend, even when you’re away.</Text></View>
        <View style={layout.spread}><Text style={layout.section}>A little care</Text><Text style={layout.small}>{done.length} / 3 today</Text></View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {choices.map((c) => (
            <Pressable key={c} accessibilityRole="button" accessibilityState={{ disabled: done.includes(c), selected: activity === c }} aria-pressed={activity === c}
              accessibilityLabel={`${c === "food" ? "Snack time" : c === "play" ? "Play together" : "Cozy rest"}${done.includes(c) ? ", done today" : ""}`}
              disabled={done.includes(c)} onPress={() => { stop(); setActivity(c); setLastChoice(""); setAnswer(""); }}
              style={{ flex: 1, minHeight: 82, borderRadius: 17, borderWidth: 1, borderColor: colors.line,
                backgroundColor: done.includes(c) ? colors.mint : activity === c ? colors.lavender : colors.white,
                alignItems: "center", justifyContent: "center", gap: 7, padding: 8 }}>
              <View style={{ width: 34, height: 34, alignItems: "center", justifyContent: "center" }}>
                {done.includes(c)
                  ? <Glyph name="check-circle-outline" size={24} color={colors.purpleDark} />
                  : <Artwork source={c === "food" ? activities.eat : c === "play" ? activities.play : activities.rest} size={34} />}
              </View>
              <Text style={{ fontSize: 13, color: colors.ink, fontWeight: "800", textAlign: "center" }}>{c === "food" ? "Snack" : c === "play" ? "Play" : "Rest"}</Text>
            </Pressable>
          ))}
        </View>
        {selected && (
          <>
            <Body>
              {selected.es} — {selected.en}
            </Body>
            {audio && (
              <Action
                label="Hear the request"
                icon="volume-up"
                secondary
                onPress={() => {
                  void play({ id: `care/${choices.indexOf(activity as (typeof choices)[number]) + 1}`, text: selected.es, voice: "lesson-a", language: "es-MX" });
                }}
              />
            )}
            <Body>Choose the action your pet asked for.</Body>
            {["Comida", "Jugar", "Descansar"].map((c) => (
              <Action
                key={c}
                label={c}
                secondary
                tone={lastChoice === c ? "retry" : "neutral"}
                onPress={() => {
                  setLastChoice(c);
                  setAttempt((v) => v + 1);
                  signal(c === selected.correct ? "success" : "retry");
                  if (c === selected.correct) {
                    change((x) => careFor(x, pet.mission, activity));
                    setActivity("");
                    setAnswer("¡Gracias! Your friend enjoyed that.");
                  } else
                    setAnswer("Try again: look at the phrase and its meaning.");
                }}
              />
            ))}
          </>
        )}
        {!!answer && (
          <FeedbackPanel success={answer.startsWith("¡Gracias")}>
            <Body>{answer}</Body>
          </FeedbackPanel>
        )}
        <ActivityCard title="Learn together" subtitle="Spanish commands & your friendship bond" source={activityIcons.learnTogether} onPress={() => setPanel("training")} />
        <ActivityCard title="Name & wardrobe" subtitle={`${getMission(pet.mission)?.pet} · ${pet.bed}`} source={activityIcons.nameWardrobe} onPress={() => setPanel("wardrobe")} />
        <Sheet visible={panel === "training"} title={`Learn with ${pet.name}`} headingArt={activityIcons.learnTogether} onClose={() => setPanel(null)}>
          {panel === "training" && <PetTraining player={p} mission={pet.mission} name={pet.name} change={change} />}
        </Sheet>
        <Sheet visible={panel === "wardrobe"} title={`${pet.name}’s cozy corner`} onClose={() => setPanel(null)}>
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}>
            {bedArt(pet.bed) && <Artwork source={bedArt(pet.bed)!} size={76} label={pet.bed} />}
            {outfitArt(pet.mission, pet.outfit) && (
              <Artwork source={outfitArt(pet.mission, pet.outfit)!} size={76}
                label={`${items.find((x) => x.id === pet.outfit)?.name} fitted for ${pet.name}`} />
            )}
          </View>
          <Body>{pet.bed} · {items.find((x) => x.id === pet.outfit)?.name ?? "No outfit"}</Body>
            <TextInput
              accessibilityLabel={`New name for ${pet.name}`}
              placeholder="New pet name"
              maxLength={20}
              value={name}
              onChangeText={setName}
              style={s.input}
            />
            <ButtonRow
              label="Save name"
              icon="save"
              disabled={!name.trim()}
              onPress={() => {
                change((x) => ({
                  ...x,
                  pets: x.pets.map((v) =>
                    v.mission === pet.mission ? { ...v, name: name.trim() } : v,
                  ),
                }));
                setName("");
              }}
            />
            <Body>Dress and decorate</Body>
            {[
              { id: "cozy", name: "Cozy bed", type: "bed" },
              ...items.filter(
                (i) =>
                  p.inventory.includes(i.id) &&
                  (i.type === "bed" || i.type === "outfit"),
              ),
            ].map((item) => (
              <ButtonRow
                key={item.id}
                label={`Use ${item.name}`}
                artwork={shopArt(item.id)}
                onPress={() =>
                  change((x) => ({
                    ...x,
                    pets: x.pets.map((v) =>
                      v.mission === pet.mission
                        ? {
                            ...v,
                            ...(item.type === "bed"
                              ? { bed: item.name }
                              : { outfit: item.id }),
                          }
                        : v,
                    ),
                  }))
                }
              />
            ))}
            {pet.outfit && (
              <ButtonRow
                label="Remove outfit"
                onPress={() =>
                  change((x) => ({
                    ...x,
                    pets: x.pets.map((v) =>
                      v.mission === pet.mission ? { ...v, outfit: "" } : v,
                    ),
                  }))
                }
              />
            )}
        </Sheet>
      </Card>
    </Reaction>
  );
}

