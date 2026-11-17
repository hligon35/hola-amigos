import { useState } from "react";
import { TextInput } from "react-native";
import { Action, Body, Card, Screen, Title, s } from "../components/ui";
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
        <Action
          label={`Game sounds: ${save.settings.sfx ? "on" : "off"}`}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              settings: { ...v.settings, sfx: !v.settings.sfx },
            }))
          }
        />
        <Action
          label={`Gentle haptics: ${save.settings.haptics ? "on" : "off"}`}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              settings: { ...v.settings, haptics: !v.settings.haptics },
            }))
          }
        />
        <Action
          label={`Spoken audio: ${save.settings.audio ? "on" : "off"}`}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              settings: { ...v.settings, audio: !v.settings.audio },
            }))
          }
        />
        <Action
          label={`Reduce motion: ${save.settings.reducedMotion ? "on" : "off"}`}
          secondary
          onPress={() =>
            update((v) => ({
              ...v,
              settings: {
                ...v.settings,
                reducedMotion: !v.settings.reducedMotion,
              },
            }))
          }
        />
        {[3, 5, 8].map((goal) => (
          <Action
            key={goal}
            label={`${save.settings.dailyGoal === goal ? "Selected: " : ""}${goal} different challenges per day`}
            secondary
            onPress={() =>
              update((v) => ({
                ...v,
                settings: { ...v.settings, dailyGoal: goal },
              }))
            }
          />
        ))}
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
        {!save.settings.ai ? (
          <>
            <Action
              label="Enable optional AI responses"
              secondary
              onPress={() => setConsent(true)}
            />
            {consent && (
              <>
                <Body>
                  Parent: enable event-only requests to the app’s Cloudflare
                  Worker?
                </Body>
                <Action
                  label="Enable for this device"
                  onPress={() => {
                    update((v) => ({
                      ...v,
                      settings: { ...v.settings, ai: true },
                    }));
                    setConsent(false);
                  }}
                />
                <Action
                  label="Keep local responses"
                  secondary
                  onPress={() => setConsent(false)}
                />
              </>
            )}
          </>
        ) : (
          <Action
            label="AI requests: on · tap to disable"
            onPress={() =>
              update((v) => ({ ...v, settings: { ...v.settings, ai: false } }))
            }
          />
        )}
      </Card>
      <Card>
        <Title>Backup and transfer</Title>
        <Body>
          Profiles are saved only on this device/browser. Copy a backup
          somewhere private to transfer progress. A restore replaces all
          profiles and settings on this device.
        </Body>
        <Action
          label="Show backup text"

          icon="content-copy"
          secondary
          onPress={() => setBackup(JSON.stringify(save))}
        />
        {!!backup && (
          <TextInput
            accessibilityLabel="Backup text to copy"
            value={backup}
            multiline
            selectTextOnFocus
            style={s.input}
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
          style={s.input}
        />
        <Action
          label="Validate backup"

          icon="fact-check"
          disabled={!restore.trim()}
          secondary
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
            <Action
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
            <Action
              label="Cancel restore"

              icon="close"
              secondary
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
