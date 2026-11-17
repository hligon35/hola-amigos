import { useState } from "react";
import { TextInput } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as Speech from "expo-speech";
import { Action, Body, Card, Screen, Title, s } from "../components/ui";
import { Character } from "../components/Character";
import { useGame } from "../game/store";
import { buy, careFor, dayKey, type Pet, type Player } from "../game/model";
import { items, getMission } from "../game/content";
function PetCard({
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
    <Card>
      <Title>{pet.name}</Title>
      <Body>
        {getMission(pet.mission)?.pet} · {pet.bed} ·{" "}
        {items.find((x) => x.id === pet.outfit)?.name ?? "No outfit"}
      </Body>
      <TextInput
        accessibilityLabel={`New name for ${pet.name}`}
        placeholder="New pet name"
        maxLength={20}
        value={name}
        onChangeText={setName}
        style={s.input}
      />
      <Action
        label="Save name"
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
      <Body>
        Care activities · {done.length} / 3 today. Pets are happy even when
        you’re away.
      </Body>
      {choices.map((c) => (
        <Action
          key={c}
          label={`${done.includes(c) ? "Done: " : ""}${c === "food" ? "Snack time" : c === "play" ? "Play together" : "Cozy rest"}`}
          secondary
          disabled={done.includes(c)}
          onPress={() => {
            setActivity(c);
            setAnswer("");
          }}
        />
      ))}
      {selected && (
        <>
          <Body>
            {selected.es} — {selected.en}
          </Body>
          {audio && (
            <Action
              label="Listen to your pet"
              secondary
              onPress={() => {
                void Speech.stop();
                Speech.speak(selected.es, { language: "es-MX" });
              }}
            />
          )}
          <Body>Choose the action your pet asked for.</Body>
          {["Comida", "Jugar", "Descansar"].map((c) => (
            <Action
              key={c}
              label={c}
              secondary
              onPress={() => {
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
      {!!answer && <Body>{answer}</Body>}
      <Body>Dress and decorate</Body>
      {[
        { id: "cozy", name: "Cozy bed", type: "bed" },
        ...items.filter(
          (i) =>
            p.inventory.includes(i.id) &&
            (i.type === "bed" || i.type === "outfit"),
        ),
      ].map((item) => (
        <Action
          key={item.id}
          label={`Use ${item.name}`}
          secondary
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
        <Action
          label="Remove outfit"
          secondary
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
    </Card>
  );
}
export default function Sanctuary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const p = player(id);
  if (!ready)
    return (
      <Screen>
        <Body>Loading…</Body>
      </Screen>
    );
  if (!p)
    return (
      <Screen>
        <Body>Choose an explorer first.</Body>
      </Screen>
    );
  const change = (fn: (p: Player) => Player) =>
    update((v) => ({
      ...v,
      players: v.players.map((x) => (x.id === id ? fn(x) : x)),
    }));
  return (
    <Screen>
      <Title>{p.name}’s sanctuary</Title>
      <Body>
        {p.coins} shells ·{" "}
        {items.find((x) => x.id === p.decoration)?.name ?? "A cozy beginning"}
      </Body>
      <Character event="care" />
      {!p.pets.length && (
        <Card>
          <Body>
            Your first puppy is waiting at the dock. Finish the rescue to
            welcome him home.
          </Body>
        </Card>
      )}
      {p.pets.map((pet) => (
        <PetCard
          key={pet.mission}
          pet={pet}
          p={p}
          change={change}
          audio={save.settings.audio}
        />
      ))}
      <Card>
        <Title>Sanctuary shop</Title>
        <Body>
          Everything uses shells earned in the game. No purchases or real money.
        </Body>
        {items.map((item) => (
          <Action
            key={item.id}
            label={`${item.name} · ${p.inventory.includes(item.id) ? "Owned" : `${item.cost} shells`}`}
            disabled={p.inventory.includes(item.id) || p.coins < item.cost}
            secondary
            onPress={() => change((x) => buy(x, item.id))}
          />
        ))}
        {items
          .filter((i) => i.type === "decoration" && p.inventory.includes(i.id))
          .map((i) => (
            <Action
              key={i.id}
              label={`${p.decoration === i.id ? "Selected: " : "Display "}${i.name}`}
              onPress={() => change((x) => ({ ...x, decoration: i.id }))}
            />
          ))}
      </Card>
      <Action
        label="Return to adventure"
        onPress={() => router.replace({ pathname: "/journey", params: { id } })}
      />
    </Screen>
  );
}
