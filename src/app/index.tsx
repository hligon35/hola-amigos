import { Artwork } from "../components/Artwork";
import { artwork, explorerArt } from "../game/artwork";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Action, Body, Card, Screen, Title, s } from "../components/ui";
import { useGame } from "../game/store";
import { createPlayer } from "../game/model";
export default function Profiles() {
  const { save, ready, update } = useGame();
  const [name, setName] = useState("");
  return (
    <Screen>
      <View style={{ alignItems: "center" }}><Artwork source={artwork.welcome} size={180} /></View>
      <Title>Your adventure starts here</Title>
      <Body>
        Choose your explorer. Each player has her own progress, pets, and
        rewards on this device.
      </Body>
      {!ready ? (
        <Body>Loading your adventure…</Body>
      ) : (
        <>
          {save.players.map((p) => (
            <Card key={p.id}>
              {explorerArt(p.name) && <View style={{ alignItems: "center" }}><Artwork source={explorerArt(p.name)!} size={140} label={`${p.name}, explorer`} /></View>}
              <Title>{p.name}</Title>
              <Body>
                {p.companion} ·{" "}
                {p.pets.length
                  ? `${p.pets.length} friends rescued`
                  : "Critter Cove awaits"}
              </Body>
              <Action
                label={`Play as ${p.name}`}
                onPress={() =>
                  router.push({ pathname: "/journey", params: { id: p.id } })
                }
              />
            </Card>
          ))}
          <Card>
            <Title>New explorer</Title>
            <TextInput
              accessibilityLabel="Explorer name"
              placeholder="First name or nickname"
              maxLength={20}
              value={name}
              onChangeText={setName}
              style={s.input}
              autoCapitalize="words"
            />
            <Action
              label="Create explorer"

              icon="person-add"
              disabled={!name.trim() || save.players.length >= 12}
              onPress={() => {
                const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
                update((state) => ({
                  ...state,
                  players: [...state.players, createPlayer(name, id)],
                }));
                setName("");
                router.push({ pathname: "/journey", params: { id } });
              }}
            />
          </Card>
          <Action
            label="Family progress"

            icon="family-restroom"
            secondary
            onPress={() => router.push("/family")}
          />
        </>
      )}
    </Screen>
  );
}
