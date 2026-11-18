import { Mascot } from "../components/Playful";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Action, Body, Card, Screen, Title } from "../components/ui";
import { useGame } from "../game/store";
import { chooseStory, storyChapters, storyReady } from "../game/adventure";
import { ChapterArtwork } from "../components/ChapterArtwork";
export default function Adventure() {
  const { id, mission = "dock" } = useLocalSearchParams<{
    id: string;
    mission: string;
  }>();
  const { player, update, ready } = useGame();
  const p = player(id);
  const [feedback, setFeedback] = useState("");
  const [scouted, setScouted] = useState(false);
  if (!ready || !p)
    return (
      <Screen resetKey={`${mission}/${p?.story?.[mission] ?? 0}`}>
        <Body>
          {ready ? "Choose an explorer first." : "Loading your story…"}
        </Body>
        <Action label="Choose explorer" onPress={() => router.replace("/explorers")} />
      </Screen>
    );
  const chapter = storyChapters.find((s) => s.id === mission);
  const step = p.story?.[mission] ?? 0;
  return (
    <Screen resetKey={`${mission}/${p?.story?.[mission] ?? 0}`}>
      <Title>The friendship map</Title>
      <Mascot kind="keeper" mood={feedback.startsWith("¡Muy bien") ? "celebrate" : feedback ? "encouraging" : "neutral"} />
      <Body>
        Recover the map with the sanctuary keeper. Each discovery leads to
        another destination.
      </Body>
      {chapter && (
        <Card>
          <Title>{chapter.title}</Title>
          <ChapterArtwork mission={mission} kind={step === 3 ? "rescue" : "mission"} label={`${chapter.place}: ${step === 3 ? "discovery complete" : "friendship adventure"}`} />
          <Body>{chapter.opening}</Body>
          {!storyReady(p, mission) ? (
            <Body>
              Complete this chapter’s lessons and the previous story discovery
              to begin.
            </Body>
          ) : step === 3 ? (
            <>
              <Title>Discovery recovered!</Title>
              <Body>
                {chapter.discovery} · 15 shop shells awarded once. Your pet’s
                bond has grown.
              </Body>
            </>
          ) : (
            <>
              <Body>
                Scene {step + 1}/3 · {chapter.steps[step].task}
              </Body>
              <Body>
                Communicate: “
                {chapter.steps[step].meaning.replaceAll("{name}", p.name)}”
              </Body>
              {p.training?.[mission]?.includes("search") && (
                <Action
                  secondary
                  label="Ask your pet to scout · Busca la pelota"
                  onPress={() => setScouted(true)}
                />
              )}
              {scouted && (
                <Body>
                  Your pet found a clue:{" "}
                  {chapter.steps[step].answer.replaceAll("{name}", p.name)}
                </Body>
              )}
              {chapter.steps[step].choices.map((choice) => (
                <Action
                  key={choice}
                  label={choice.replaceAll("{name}", p.name)}
                  onPress={() => {
                    const result = chooseStory(p, mission, step, choice);
                    setFeedback(
                      result === p
                        ? "That phrase does not solve this task. Try another; there are no lost lives."
                        : "¡Muy bien! Your choice moves the story forward.",
                    );
                    setScouted(false);
                    update((v) => ({
                      ...v,
                      players: v.players.map((x) =>
                        x.id === id ? chooseStory(x, mission, step, choice) : x,
                      ),
                    }));
                  }}
                />
              ))}
              <Body>{feedback}</Body>
            </>
          )}
        </Card>
      )}
      <Title>Your discoveries</Title>
      {storyChapters.map((story) => (
        <Action
          secondary
          key={story.id}
          label={`${p.story?.[story.id] === 3 ? "Recovered: " : storyReady(p, story.id) ? "Explore: " : "Locked: "}${story.place}`}
          onPress={() => {
            setFeedback("");
            setScouted(false);
            router.replace({
              pathname: "/adventure",
              params: { id, mission: story.id },
            });
          }}
        />
      ))}
      <Action
        label="Return to journey"
        icon="explore"
        onPress={() => router.replace({ pathname: "/journey", params: { id } })}
      />
    </Screen>
  );
}

