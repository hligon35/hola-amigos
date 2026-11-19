import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ButtonRow, SettingRow, ToggleRow } from "../components/SettingsRow";
import { colors } from "../components/theme";
import { Body, Card, Screen, Title, s } from "../components/ui";
import { useGame } from "../game/store";
import { UpdatePanel } from "../components/UpdatePanel";
import { decode } from "../game/model";
export default function Settings() {
  const { save, update, ready } = useGame();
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
        <Body>
          Local character responses work offline. Optional Workers AI chooses
          approved responses using only the game event, chapter, and character
          type. Names, typed answers, voice recordings, and learning history are
          not sent. Requests still expose network information to the hosting
          provider.
        </Body>
        <Body>
          AI must also be enabled on the deployed Worker. Until then, the app
          uses local responses.
        </Body>
        <ToggleRow label="Optional AI responses" description="Use approved, event-only character responses." value={save.settings.ai}
          onValueChange={(enabled) => {
            if (enabled) setConsent(true);
            else { setConsent(false); update((v) => ({ ...v, settings: { ...v.settings, ai: false } })); }
          }} />
        {consent && <>
          <Body>Parent: enable event-only requests to the app’s Cloudflare Worker?</Body>
          <ButtonRow label="Enable for this device" icon="check-circle" onPress={() => {
            update((v) => ({ ...v, settings: { ...v.settings, ai: true } })); setConsent(false);
          }} />
          <ButtonRow label="Keep local responses" icon="close" onPress={() => setConsent(false)} />
        </>}
      </Card>
      <Card>
        <Title>Backup and transfer</Title>
        <Body>
          Profiles are saved only on this device/browser. Copy a backup
          somewhere private to transfer progress. A restore replaces all
          profiles and settings on this device.
        </Body>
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
        {!!message && <Body>{message}</Body>}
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
        <Body>
          Open hola.alphazonelabs.com in Safari, choose Share, then Add to Home
          Screen. First open needs internet. The app caches its screens for
          later offline use; AI needs a connection. Voice availability depends
          on your device.
        </Body>
        <Body>
          No ads, real-money purchases, public chat, or public leaderboards.
          This family build does not sync profiles through the cloud.
        </Body>
      </Card>
    </Screen>
  );
}

