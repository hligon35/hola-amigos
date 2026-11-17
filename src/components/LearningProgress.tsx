import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { difficulties } from "../game/difficulties";
import { missions } from "../game/content";
import {
  difficultyProgress,
  masteryLabel,
  skillKey,
  skillGroups,
  type Player,
} from "../game/model";
import { Action, Body, Card, Title, s } from "./ui";
import { Progress } from "./Playful";

export function LearningProgress({
  player,
  compact = false,
}: {
  player: Player;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [levelsOpen, setLevelsOpen] = useState(false);
  const levels = difficulties.map((d) => difficultyProgress(player, d.id));
  return (
    <Card color="#edf8f5">
      <Title>Your learning voyage</Title>
      <Body>
        {levels.reduce((n, d) => n + d.shells, 0)} learning shells earned.
        Spending in the shop never reduces this total.
      </Body>
      {levels
        .filter((d) => levelsOpen || d.unlocked)
        .map((d) => (
          <View key={d.id} style={{ gap: 10, paddingVertical: 10 }}>
            <View
              style={{ flexDirection: "row", gap: 10, alignItems: "center" }}
            >
              <MaterialIcons
                name={d.complete ? "verified" : d.unlocked ? "explore" : "lock"}
                size={26}
                color="#124e45"
              />
              <Text style={[s.body, { fontWeight: "800", flexShrink: 1 }]}>
                {d.label} · {d.difficulty}
              </Text>
            </View>
            <Body>
              {d.complete
                ? "Completed!"
                : d.unlocked
                  ? "Unlocked"
                  : `Complete ${difficulties[difficulties.findIndex((item) => item.id === d.id) - 1]?.label} to unlock`}
              {!d.available ? " · New lessons coming in a later phase" : ""}
            </Body>
            <Progress
              value={d.shells}
              total={d.target}
              label="Learning shells"
            />
            {d.available && (
              <>
                <Body>
                  {d.completed}/{d.chapters} chapters complete · {d.mastered}/
                  {d.requiredMastered} required phrases mastered ({d.skills}{" "}
                  total).
                </Body>
                <Body>
                  {d.complete
                    ? d.id === "advanced"
                      ? "World Voyager mastery badge earned."
                      : "Your next destination is unlocked."
                    : `Still needed: ${d.chapters - d.completed} chapters, ${Math.max(0, d.target - d.shells)} learning shells, ${Math.max(0, d.requiredMastered - d.mastered)} mastered phrases.`}
                </Body>
              </>
            )}
          </View>
        ))}
      {!compact && (
        <>
          <Action
            label={
              levelsOpen
                ? "Hide difficulty details"
                : "All difficulties and shell rules"
            }
            icon={levelsOpen ? "expand-less" : "map"}
            secondary
            onPress={() => setLevelsOpen((v) => !v)}
          />
          {levelsOpen && (
            <>
              <Body>
                Earn 5 shells for a first unassisted answer, or 2 with help.
                Scheduled unassisted reviews on new days earn 3 (up to five per
                phrase). First mastery earns 10. Bonuses and pet care do not
                count toward unlocks.
              </Body>
              <Body>
                Mastery needs successful scheduled reviews on three different
                days, recall and recognition, and memory level 3 or higher.
                Mistakes return a phrase to practice; earned shells and unlocked
                difficulties stay yours.
              </Body>
            </>
          )}
          <Action
            label={expanded ? "Hide skill mastery" : "Show skill mastery"}
            icon={expanded ? "expand-less" : "school"}
            secondary
            onPress={() => setExpanded((v) => !v)}
          />
          {expanded &&
            levels
              .filter((d) => d.unlocked)
              .map((d) => (
                <View key={d.id} style={{ gap: 8 }}>
                  <Text style={[s.body, { fontWeight: "800" }]}>
                    {d.label} skill groups
                  </Text>
                  {skillGroups(player, d.id).map((group) => (
                    <Body key={group.name}>
                      {group.name}: {group.mastered}/{group.total} objectives
                      mastered ·{" "}
                      {group.masteredGroup ? "Group mastered" : "In progress"}
                    </Body>
                  ))}
                </View>
              ))}
          {expanded &&
            missions
              .filter((m) => player.unlockedDifficulties.includes(m.difficulty))
              .map((m) => (
                <View key={m.id} style={{ gap: 8 }}>
                  <Text style={[s.body, { fontWeight: "800" }]}>{m.title}</Text>
                  {m.challenges.map((q) => {
                    const progress = player.skills[skillKey(m.id, q.id)];
                    return (
                      <Body key={q.id}>
                        {q.spanish.replaceAll("{name}", player.name)} ·{" "}
                        {masteryLabel(progress)} ·{" "}
                        {progress?.recallDays.length ?? 0}/3 review days
                      </Body>
                    );
                  })}
                </View>
              ))}
        </>
      )}
    </Card>
  );
}
