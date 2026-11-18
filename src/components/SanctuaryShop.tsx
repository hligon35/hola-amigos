import { useState } from "react";
import { Action, Body } from "./ui";
import { Sheet } from "./Sheet";
import { FeedbackPanel } from "./Playful";
import { useFeedback } from "./FeedbackProvider";
import { buy, type Player } from "../game/model";
import { items } from "../game/content";

export function SanctuaryShop({ visible, onClose, player, change }: {
  visible: boolean; onClose: () => void; player: Player; change: (fn: (p: Player) => Player) => void;
}) {
  const [purchase, setPurchase] = useState("");
  const { signal } = useFeedback();
  return <Sheet visible={visible} title={`Sanctuary shop · ${player.coins} shells`} onClose={onClose}>
    <Body>Everything uses shells earned in the game. No purchases or real money.</Body>
    {items.map((item) => <Action key={item.id} secondary
      label={`${item.name} · ${player.inventory.includes(item.id) ? "Owned" : `${item.cost} shells`}`}
      disabled={player.inventory.includes(item.id) || player.coins < item.cost}
      onPress={() => { change((p) => buy(p, item.id)); setPurchase(`${item.name} is yours!`); signal("success"); }} />)}
    {items.filter((item) => item.type === "decoration" && player.inventory.includes(item.id)).map((item) => <Action key={item.id}
      label={`${player.decoration === item.id ? "Selected: " : "Display "}${item.name}`}
      onPress={() => change((p) => ({ ...p, decoration: item.id }))} />)}
    {!!purchase && <FeedbackPanel success><Body>{purchase}</Body></FeedbackPanel>}
  </Sheet>;
}
