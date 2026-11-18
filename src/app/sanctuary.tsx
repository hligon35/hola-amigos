import { PetTraining } from "../components/PetTraining";
import { useState } from "react";
import { TextInput } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as Speech from "expo-speech";
import { Action, Body, Card, Screen, Title, s } from "../components/ui";
import { SanctuaryScene, petKind } from "../components/SanctuaryScene";
import { Mascot, Wallet, FeedbackPanel, Reaction } from "../components/Playful";
import { useFeedback } from "../components/FeedbackProvider";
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
  const [manage, setManage] = useState(false);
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
        <Title>{pet.name}</Title>
        <PetTraining player={p} mission={pet.mission} change={change} />
        <Body>
          {getMission(pet.mission)?.pet} · {pet.bed} ·{" "}
          {items.find((x) => x.id === pet.outfit)?.name ?? "No outfit"}
        </Body>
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
              setLastChoice("");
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
                icon="volume-up"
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
        <Action
          label={manage ? "Close pet wardrobe" : "Name & wardrobe"}
          secondary
          onPress={() => setManage((v) => !v)}
        />
        {manage && (
          <>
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
          </>
        )}
      </Card>
    </Reaction>
  );
}
export default function Sanctuary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { player, update, save, ready } = useGame();
  const p = player(id);
  const [selectedPet, setSelectedPet] = useState("");
  const [shop, setShop] = useState(false);
  const [purchase, setPurchase] = useState("");
  const { signal } = useFeedback();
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
  const active = p.pets.find((x) => x.mission === selectedPet) ?? p.pets[0];
  const change = (fn: (p: Player) => Player) =>
    update((v) => ({
      ...v,
      players: v.players.map((x) => (x.id === id ? fn(x) : x)),
    }));
  return (
    <Screen>
      <Title>{p.name}’s sanctuary</Title>
      <Wallet coins={p.coins} />
      <SanctuaryScene
        player={p}
        selected={active?.mission ?? ""}
        onSelect={setSelectedPet}
        onDecorate={() => setShop((v) => !v)}
      />
      <Character event="care" companion={p.companion} />
      {!p.pets.length && (
        <Card>
          <Body>
            Your first puppy is waiting at the dock. Finish the rescue to
            welcome him home.
          </Body>
        </Card>
      )}
      {p.pets
        .filter((pet) => pet.mission === active?.mission)
        .map((pet) => (
          <PetCard
            key={pet.mission}
            pet={pet}
            p={p}
            change={change}
            audio={save.settings.audio}
          />
        ))}
      <Action
        label={shop ? "Close sanctuary shop" : "Shop & decorate"}
        secondary
        onPress={() => setShop((v) => !v)}
      />
      {shop && (
        <Card color="#eee7fa">
          <Title>Sanctuary shop</Title>
          <Body>
            Everything uses shells earned in the game. No purchases or real
            money.
          </Body>
          {items.map((item) => (
            <Action
              key={item.id}
              label={`${item.name} · ${p.inventory.includes(item.id) ? "Owned" : `${item.cost} shells`}`}
              disabled={p.inventory.includes(item.id) || p.coins < item.cost}
              secondary
              onPress={() => {
                change((x) => buy(x, item.id));
                setPurchase(`${item.name} is yours!`);
                signal("success");
              }}
            />
          ))}
          {items
            .filter(
              (i) => i.type === "decoration" && p.inventory.includes(i.id),
            )
            .map((i) => (
              <Action
                key={i.id}
                label={`${p.decoration === i.id ? "Selected: " : "Display "}${i.name}`}
                onPress={() => change((x) => ({ ...x, decoration: i.id }))}
              />
            ))}
          {!!purchase && (
            <FeedbackPanel success>
              <Body>{purchase}</Body>
            </FeedbackPanel>
          )}
        </Card>
      )}
      <Action
        label="Return to adventure"
        icon="explore"
        onPress={() => router.replace({ pathname: "/journey", params: { id } })}
      />
    </Screen>
  );
}
