import { useState } from "react";
import { FactRows, InfoNote } from "../components/InfoPanels";
import { Pressable, Text, TextInput, View } from "react-native";
import { ButtonRow, SettingRow, ToggleRow } from "../components/SettingsRow";
import { colors, layout } from "../components/theme";
import { Body, Card, Screen, Title, s } from "../components/ui";
import { useGame } from "../game/store";
import { UpdatePanel } from "../components/UpdatePanel";
import { decode } from "../game/model";
import { resumeExplorer } from "../game/navigation";
import { useExplorerId } from "../components/ExplorerProvider";
export default function Settings() {
  const { save, update, ready, player } = useGame();
  const id = useExplorerId();
  const explorer = (id ? player(id) : undefined) ?? resumeExplorer(save);
  const [backup, setBackup] = useState("");
  const [restore, setRestore] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  if (!ready)
    return (
      <Screen>
        <Body>Load your save before changing settings.</Body>
      </Screen>
    );
  return (
    <Screen>
      <Title>Family settings</Title>
      <UpdatePanel />
      <Card>
        <Title>Learning preferences</Title>
        {([
          ["sfx", "Game sounds", "Gentle feedback for answers and rewards."],
          ["haptics", "Gentle haptics", "Small vibrations on supported devices."],
          ["audio", "Spoken audio", "Hear Spanish words and character voices."],
          ["reducedMotion", "Reduce motion", "Keep animations still and transitions simple."],
        ] as const).map(([key, label, description]) => <ToggleRow key={key} label={label} description={description} compact
          value={save.settings[key]} onValueChange={(value) => update((v) => ({ ...v, settings: { ...v.settings, [key]: value } }))} />)}
        {explorer && <ToggleRow label="English help" compact description={`Show translations and English guidance for ${explorer.name}.`}
          value={explorer.guided} onValueChange={(guided) => update((v) => ({
            ...v, players: v.players.map((p) => p.id === explorer.id ? { ...p, guided } : p),
          }))} />}
        <SettingRow label="Daily practice" description="Different challenges per day">
          <View style={{ flexDirection: "row", gap: 3 }}>
            {[3, 5, 8].map((goal) => <Pressable key={goal} accessibilityRole="button" accessibilityLabel={`${goal} challenges per day`}
              accessibilityState={{ selected: save.settings.dailyGoal === goal }} onPress={() => update((v) => ({ ...v, settings: { ...v.settings, dailyGoal: goal } }))}
              style={{ minWidth: 44, minHeight: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1,
                borderColor: save.settings.dailyGoal === goal ? colors.purple : colors.line, backgroundColor: save.settings.dailyGoal === goal ? colors.lavender : colors.white }}>
              <Text style={{ color: colors.purpleDark, fontWeight: "800" }}>{goal}</Text>
            </Pressable>)}
          </View>
        </SettingRow>
      </Card>
      <Card>
        <Title>Character intelligence</Title>
        <FactRows facts={[
          { label: "Local responses", detail: "Work offline. The app uses them while Workers AI is disabled on the deployed Worker." },
          { label: "Optional Workers AI", detail: "Chooses approved responses using only the game event, chapter, and character type." },
          { label: "Privacy", detail: "Names, typed answers, recordings, and learning history are not sent. The hosting provider still receives network information." },
        ]} />
        <ToggleRow label="Optional AI responses" description="Use approved, event-only character responses." value={save.settings.ai}
          onValueChange={(enabled) => {
            if (enabled) setConsent(true);
            else { setConsent(false); update((v) => ({ ...v, settings: { ...v.settings, ai: false } })); }
          }} />
        {consent && <>
          <InfoNote tone="cream" icon="lock-outline" title="Parent approval">
            Enable event-only requests to the app’s Cloudflare Worker?
          </InfoNote>
          <ButtonRow label="Enable for this device" icon="check-circle" onPress={() => {
            update((v) => ({ ...v, settings: { ...v.settings, ai: true } })); setConsent(false);
          }} />
          <ButtonRow label="Keep local responses" icon="close" onPress={() => setConsent(false)} />
        </>}
      </Card>
      <Card>
        <Title>Backup and transfer</Title>
        <InfoNote icon="content-copy" title="Keep a private copy">
          Profiles are saved only on this device or browser. Copy a backup somewhere private to transfer progress.
        </InfoNote>
        <InfoNote icon="info-outline" tone="cream" title="Before you restore">
          A restore replaces all profiles and settings on this device.
        </InfoNote>
        <ButtonRow
          label="Show backup text"

          icon="content-copy"
          onPress={() => setBackup(JSON.stringify(save))}
        />
        {!!backup && (
          <TextInput
            accessibilityLabel="Backup text to copy"
            value={backup}
            multiline
            selectTextOnFocus
            style={[s.input, s.backupInput]}
            onChangeText={setBackup}
          />
        )}
        <TextInput
          accessibilityLabel="Paste backup to restore"
          placeholder="Paste backup JSON"
          value={restore}
          onChangeText={(v) => {
            setRestore(v);
            setConfirm(false);
          }}
          multiline
          style={[s.input, s.backupInput]}
        />
        <ButtonRow
          label="Validate backup"

          icon="fact-check"
          disabled={!restore.trim()}
          onPress={() => {
            try {
              if (restore.length > 500000) throw new Error();
              const data = decode(restore);
              setConfirm(true);
              setMessage(
                `Valid backup: ${data.players.length} explorers. Review before replacing current progress.`,
              );
            } catch {
              setMessage(
                "This backup is invalid. Current progress has not changed.",
              );
              setConfirm(false);
            }
          }}
        />
        {!!message && <InfoNote icon="info-outline"><Text accessibilityLiveRegion="polite" style={layout.small}>{message}</Text></InfoNote>}
        {confirm && (
          <>
            <ButtonRow
              label="Replace current progress with this backup"
              onPress={() => {
                try {
                  const data = decode(restore);
                  update(() => data);
                  setConfirm(false);
                  setRestore("");
                  setMessage("Backup restored.");
                } catch {
                  setMessage("Unable to restore backup.");
                }
              }}
            />
            <ButtonRow
              label="Cancel restore"

              icon="close"
              onPress={() => setConfirm(false)}
            />
          </>
        )}
      </Card>
      <Card>
        <Title>Install on iPhone or iPad</Title>
        <FactRows facts={[
          { label: "1. Open Safari", detail: "Go to hola.alphazonelabs.com." },
          { label: "2. Open the Share menu" },
          { label: "3. Choose Add to Home Screen" },
        ]} />
        <InfoNote title="Internet and audio" icon="wifi">
          The first launch needs internet. Screens are saved for offline use. Optional AI needs a connection, and voice availability depends on your device.
        </InfoNote>
        <InfoNote title="Family privacy" icon="lock-outline" tone="lavender">
          No ads, real-money purchases, public chat, or public leaderboards. Profiles stay on this device or browser.
        </InfoNote>
      </Card>
    </Screen>
  );
}

