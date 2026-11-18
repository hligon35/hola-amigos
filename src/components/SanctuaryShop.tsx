import { useState } from "react";
import { Body } from "./ui";
import { ButtonRow } from "./SettingsRow";
import { Sheet } from "./Sheet";
import { FeedbackPanel } from "./Playful";
import { useFeedback } from "./FeedbackProvider";
import { buy, type Player } from "../game/model";
import { shopArt } from "../game/artwork";
import { items } from "../game/content";

export function SanctuaryShop({ visible, onClose, player, change }: {
  visible: boolean; onClose: () => void; player: Player; change: (fn: (p: Player) => Player) => void;
}) {
  const [purchase, setPurchase] = useState("");
  const { signal } = useFeedback();
  return <Sheet visible={visible} title={`Sanctuary shop · ${player.coins} shells`} onClose={onClose}>
    <Body>Everything uses shells earned in the game. No purchases or real money.</Body>
    {items.map((item) => <ButtonRow key={item.id} icon="shopping-bag" artwork={shopArt(item.id)}
      label={`${item.name} · ${player.inventory.includes(item.id) ? "Owned" : `${item.cost} shells`}`}
      disabled={player.inventory.includes(item.id) || player.coins < item.cost}
      onPress={() => { change((p) => buy(p, item.id)); setPurchase(`${item.name} is yours!`); signal("success"); }} />)}
    {items.filter((item) => item.type === "decoration" && player.inventory.includes(item.id)).map((item) => <ButtonRow key={item.id} artwork={shopArt(item.id)}
      label={`${player.decoration === item.id ? "Selected: " : "Display "}${item.name}`}
      onPress={() => change((p) => ({ ...p, decoration: item.id }))} />)}
    {!!purchase && <FeedbackPanel success><Body>{purchase}</Body></FeedbackPanel>}
  </Sheet>;
}

