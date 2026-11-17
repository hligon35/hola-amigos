import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { difficulties, type DifficultyId } from "../game/difficulties";
import { missions } from "../game/content";
import { runFor, unlocked, type Player } from "../game/model";
import { Action, Body, Card, Title } from "./ui";
import { Progress } from "./Playful";
export const worldColors = [
  "#21a38c",
  "#d87394",
  "#638ad8",
  "#e8ac39",
  "#8b70ce",
  "#e48650",
];
export function JourneyMap({
  player,
  onOpen,
}: {
  player: Player;
  onOpen: (mission: string) => void;
}) {
  const [selected, setSelected] = useState(
    () =>
      missions.find(
        (m) => unlocked(player, m.id) && !runFor(player, m.id).completed,
      )?.id ?? "festival",
  );
  const [difficulty, setDifficulty] = useState<DifficultyId>(
    () => missions.find((m) => m.id === selected)?.difficulty ?? "beginner",
  );
  const trail = missions.filter((m) => m.difficulty === difficulty);
  const m = trail.find((x) => x.id === selected) ?? trail[0];
  const run = runFor(player, m.id);
  const open = unlocked(player, m.id);
  return (
    <View style={{ gap: 18 }}>
      <Title>Your island trail</Title>
      <View style={{ gap: 8 }}>
        {difficulties.map((d) => (
          <Action
            key={d.id}
            label={`${d.label}${player.unlockedDifficulties.includes(d.id) ? "" : " · locked"}`}
            secondary
            tone={difficulty === d.id ? "selected" : "neutral"}
            icon={
              player.unlockedDifficulties.includes(d.id) ? "explore" : "lock"
            }
            onPress={() => {
              setDifficulty(d.id);
              setSelected(
                missions.find(
                  (m) =>
                    m.difficulty === d.id &&
                    unlocked(player, m.id) &&
                    !runFor(player, m.id).completed,
                )?.id ?? missions.find((m) => m.difficulty === d.id)!.id,
              );
            }}
          />
        ))}
      </View>
      <View
        style={{
          backgroundColor: "#e8f5f5",
          borderRadius: 32,
          padding: 20,
          overflow: "hidden",
        }}
      >
        <Text
          style={{
            fontSize: 14,
            color: "#43636c",
            textAlign: "center",
            fontWeight: "700",
          }}
        >
          Tap an island to explore
        </Text>
        {trail.map((mission, i) => {
          const r = runFor(player, mission.id);
          const available = unlocked(player, mission.id);
          return (
            <View
              key={mission.id}
              style={{
                height: 133,
                alignItems: i % 2 ? "flex-end" : "flex-start",
                paddingHorizontal: "12%",
                justifyContent: "center",
              }}
            >
              {i < trail.length - 1 && (
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    left: "35%",
                    top: 104,
                    width: "35%",
                    height: 8,
                    borderRadius: 6,
                    backgroundColor: "#bfdcdb",
                    transform: [{ rotate: i % 2 ? "145deg" : "35deg" }],
                  }}
                />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${mission.place}, ${r.completed ? "completed" : available ? "unlocked" : "locked"}`}
                accessibilityState={{ selected: selected === mission.id }}
                onPress={() => setSelected(mission.id)}
                style={({ pressed }) => ({
                  alignItems: "center",
                  gap: 6,
                  opacity: pressed ? 0.7 : 1,
                  zIndex: 1,
                })}
              >
                <View
                  style={{
                    width: 78,
                    height: 78,
                    borderRadius: 30,
                    backgroundColor: available
                      ? worldColors[i % worldColors.length]
                      : "#a6b5bd",
                    borderWidth: selected === mission.id ? 5 : 3,
                    borderColor: selected === mission.id ? "#443460" : "#fff",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ rotate: i % 2 ? "6deg" : "-6deg" }],
                  }}
                >
                  {r.completed || !available ? (
                    <MaterialIcons
                      name={r.completed ? "check" : "lock"}
                      size={34}
                      color="#fff"
                    />
                  ) : (
                    <Text
                      style={{ fontSize: 30, color: "#fff", fontWeight: "900" }}
                    >
                      {i + 1}
                    </Text>
                  )}
                </View>
                <Text
                  style={{
                    color: "#294d47",
                    fontWeight: "800",
                    fontSize: 15,
                    textAlign: "center",
                  }}
                >
                  {mission.place}
                </Text>
                <Text style={{ color: "#40565b", fontSize: 12 }}>
                  {r.completed ? "RESCUED" : available ? "EXPLORE" : "LOCKED"}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      <Card color="#fff9e9">
        <Body>
          {m.place} · {open ? "Ready to explore" : "Still to discover"}
        </Body>
        <Title>{m.title}</Title>
        <Body>{m.story}</Body>
        <Progress
          value={
            run.completed ? m.challenges.length : run.step + Number(run.solved)
          }
          total={m.challenges.length}
          label="Mission progress"
          color={worldColors[trail.indexOf(m) % worldColors.length]}
        />
        <Action
          label={
            !open
              ? player.unlockedDifficulties.includes(m.difficulty)
                ? "Finish the previous island"
                : "Complete the previous difficulty’s learning goals"
              : run.completed
                ? "Play again"
                : run.step
                  ? "Continue adventure"
                  : "Let’s explore!"
          }
          disabled={!open}
          onPress={() => onOpen(m.id)}
        />
      </Card>
    </View>
  );
}
