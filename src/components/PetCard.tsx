import { useEffect, useState } from "react";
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
import { InfoNote } from "./InfoPanels";
import { colors, layout } from "./theme";
import { activities, activityIcons, bedArt, outfitArt, shopArt } from "../game/artwork";
import { activeCareRequest, answerPetCare, careBonus, careDailyLimit, careNeeds, careQuestions, careWindowMs, dayKey, isCorrectCareAnswer, type Pet, type Player } from "../game/model";
import { items, getMission } from "../game/content";
import { CareBadge } from "./CareBadge";
import { shuffle } from "../game/shuffle";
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
  const [openedAt, setOpenedAt] = useState<number>();
  const [hint, setHint] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [clock, setClock] = useState(() => Date.now());
  const request = activeCareRequest(pet);
  const requested = request?.need;
  const activity = request && openedAt === request.at ? request.need : undefined;
  const selected = activity && careQuestions[activity];
  const seconds = request ? Math.ceil((request.at + careWindowMs - Math.max(clock, request.at)) / 1000) : 0;
  useEffect(() => {
    if (!requested) return;
    const timer = setInterval(() => setClock(Date.now()), 250);
    return () => clearInterval(timer);
  }, [requested]);
  const chooseCare = (need: typeof careNeeds[number]) => {
    if (!request || activeCareRequest(pet)?.need !== need) return;
    stop();
    setOpenedAt(request.at);
    setOptions(shuffle(careNeeds.map((option) => careQuestions[option].correct)));
    setLastChoice("");
    setAnswer("");
    setHint(false);
  };
  const offered = p.careChances?.day === dayKey() ? p.careChances.offered : 0;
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
          mood={answer.startsWith("¡Gracias") ? (lastChoice === "Descansar" ? "resting" : "celebrate") : answer ? "encouraging" : activity || requested ? "thinking" : "happy"}
        />
        <View style={{ alignItems: "center", gap: 4 }}><Title>{pet.name}</Title><Text style={layout.small}>A happy friend, even when you’re away.</Text></View>
        <View style={layout.spread}><Text style={layout.section}>A little care</Text><Text style={layout.small}>{offered} / {careDailyLimit} chances today</Text></View>
        {requested ? <InfoNote tone="cream" icon="pets">
          <View style={layout.spread}>
            <View style={layout.grow}>
              <Text accessibilityLiveRegion="polite" style={layout.section}>{pet.name} would like to {requested === "food" ? "have a snack" : requested}.</Text>
              <Text style={layout.small}>Earn {careBonus} shop shells.</Text>
            </View>
            <Text accessibilityLabel={`${seconds} seconds left`} style={{ color: colors.purpleDark, fontWeight: "800", fontVariant: ["tabular-nums"] }}>{seconds}s</Text>
          </View>
        </InfoNote> : <Text style={layout.small}>{offered >= careDailyLimit ? "All care chances have appeared today." : "Look for the Pets badge when a friend asks for care."}</Text>}
        <View style={{ flexDirection: "row", gap: 8 }}>
          {careNeeds.map((need) => {
            const pending = requested === need;
            const question = careQuestions[need];
            return <Pressable key={need} accessibilityRole="button" accessibilityState={{ disabled: !pending, selected: activity === need }}
              aria-pressed={activity === need}
              accessibilityLabel={`${question.action}${pending ? ", care requested" : ""}`}
              disabled={!pending} onPress={() => chooseCare(need)}
              style={{ flex: 1, minHeight: 82, borderRadius: 17, borderWidth: 1, borderColor: pending ? "#a63550" : colors.line,
                backgroundColor: activity === need ? colors.lavender : colors.white, opacity: pending ? 1 : 0.58,
                alignItems: "center", justifyContent: "center", gap: 7, padding: 8 }}>
              <View style={{ width: 34, height: 34, alignItems: "center", justifyContent: "center" }}>
                <Artwork source={need === "food" ? activities.eat : need === "play" ? activities.play : activities.rest} size={34} />
                {pending && <View style={{ position: "absolute", top: -4, right: -9 }}><CareBadge /></View>}
              </View>
              <Text style={{ fontSize: 13, color: colors.ink, fontWeight: "800", textAlign: "center" }}>{question.label}</Text>
            </Pressable>;
          })}
        </View>
        {activity && selected && request && (
          <>
            <InfoNote title={selected.prompt} tone="lavender" icon="school" />
            {options.map((choice) => (
              <Action
                key={choice}
                label={choice}
                secondary
                tone={lastChoice === choice ? "retry" : "neutral"}
                onPress={() => {
                  const now = Date.now();
                  if (!activeCareRequest(pet, now)) return;
                  const correct = isCorrectCareAnswer(activity, choice);
                  setLastChoice(choice);
                  setAttempt((v) => v + 1);
                  signal(correct ? "success" : "retry");
                  if (correct) {
                    stop();
                    change((x) => answerPetCare(x, pet.mission, activity, choice, now, request.at));
                    setOpenedAt(undefined);
                    setAnswer(`¡Gracias! You earned ${careBonus} shop shells.`);
                  } else {
                    setAnswer("Try another word. You can use a hint if you need one.");
                  }
                }}
              />
            ))}
            {audio && <Action label="Hear a hint" icon="volume-up" secondary
              onPress={() => { void play({ id: selected.recording, text: selected.spanish, voice: "lesson-a", language: "es-MX" }); }} />}
            {hint ? <InfoNote icon="lightbulb-outline"><Text accessibilityLiveRegion="polite" style={layout.small}>Listen for or look for “{selected.correct}”.</Text></InfoNote>
              : !!lastChoice && <ButtonRow label="Show a hint" onPress={() => setHint(true)} />}
          </>
        )}
        {(activity || answer.startsWith("¡Gracias")) && !!answer && (
          <FeedbackPanel success={answer.startsWith("¡Gracias")}>
            <Body>{answer}</Body>
          </FeedbackPanel>
        )}
        {openedAt !== undefined && !request && <InfoNote tone="cream" icon="schedule">
          <Text accessibilityLiveRegion="polite" style={layout.small}>This care chance ended. Another may pop up later.</Text>
        </InfoNote>}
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

