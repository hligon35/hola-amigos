import { normalize } from "../game/content";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { Artwork } from "./Artwork";
import { layout } from "./theme";
import { storyIcons } from "../game/artwork";
import { Action, Body, Card, Title, s } from "./ui";
import { bond, commands, trainPet } from "../game/adventure";
import type { Player } from "../game/model";
import { useGame } from "../game/store";
import { useGameSpeech } from "./useGameSpeech";
export function PetTraining({
  player,
  mission,
  change,
}: {
  player: Player;
  mission: string;
  change: (fn: (p: Player) => Player) => void;
}) {
  const [selected, setSelected] = useState("come");
  const { save } = useGame();
  const { play, stop } = useGameSpeech(save.settings.audio);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");
  const command = commands.find((c) => c.id === selected)!;
  return (
    <Card>
      <Title>Learn together</Title>
      <View style={layout.row}>
        <Artwork source={storyIcons.companionFriendship} size={40} />
        <View style={layout.grow}>
          <Body>
            Bond: {bond(player, mission).label} · {bond(player, mission).points}/4
            discoveries. There is no penalty for time away.
          </Body>
        </View>
      </View>
      {commands.map((c) => (
        <Action
          key={c.id}
          secondary
          label={`${c.meaning}${player.training?.[mission]?.includes(c.id) ? " · learned" : ""}`}
          onPress={() => {
            stop();
            setSelected(c.id);
            setInput("");
            setNotice("");
          }}
        />
      ))}
      <Body>
        {command.spanish} means “{command.meaning}”. Type the command to teach
        your friend.
      </Body>
      {save.settings.audio && <Action label="Hear the command" secondary icon="volume-up"
        onPress={() => { void play({ id: `pet-training/${command.id}`, text: command.spanish, language: "es-MX" }); }} />}
      <TextInput
        accessibilityLabel="Spanish pet command"
        value={input}
        onChangeText={setInput}
        style={s.input}
        autoCorrect={false}
      />
      <Action
        label="Give command"
        disabled={!input.trim()}
        onPress={() => {
          if (normalize(input) === normalize(command.spanish)) {
            change((p) => trainPet(p, mission, selected, input));
            setNotice(command.reaction);
          } else
            setNotice(
              "Try the Spanish command shown above. You can practise as often as you like.",
            );
        }}
      />
      <Body>
        {notice ||
          "Commands build your bond; they do not earn learning shells."}
      </Body>
    </Card>
  );
}
