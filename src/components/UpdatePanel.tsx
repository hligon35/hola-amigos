import { useRef, useState } from "react";
import { Platform } from "react-native";
import * as Updates from "expo-updates";
import { Action, Body, Card, Title } from "./ui";
import { useGame } from "../game/store";
export function UpdatePanel() {
  if (Platform.OS === "web")
    return (
      <Card>
        <Title>App updates</Title>
        <Body>
          This browser version updates when reopened after a web deployment.
          Native OTA controls appear in an installed iOS build.
        </Body>
      </Card>
    );
  return <NativeUpdatePanel />;
}
function NativeUpdatePanel() {
  const { flush, ready } = useGame();
  const updates = Updates.useUpdates();
  const [status, setStatus] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const enabled = !__DEV__ && Updates.isEnabled;
  const check = async () => {
    if (lock.current || !enabled) return;
    lock.current = true;
    setBusy(true);
    setStatus("Checking for an update…");
    try {
      const result = await Updates.checkForUpdateAsync();
      if (result.isAvailable) {
        setStatus("Downloading the update…");
        await Updates.fetchUpdateAsync();
        setStatus("Update downloaded. Restart when you are ready.");
      } else setStatus("You are up to date.");
    } catch {
      setStatus(
        "Could not check right now. Your current app and saved progress are still available. Try again with a connection.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const restart = async () => {
    if (lock.current || !ready) return;
    lock.current = true;
    setBusy(true);
    try {
      await flush();
      await Updates.reloadAsync();
    } catch {
      setStatus(
        "The app could not save or restart. Keep this session open and try again.",
      );
      setBusy(false);
      lock.current = false;
      setConfirm(false);
    }
  };
  return (
    <Card color="#eee7fa">
      <Title>App updates</Title>
      <Body>
        Channel: {Updates.channel ?? "development"} · Runtime:{" "}
        {Updates.runtimeVersion ?? "not configured"}
      </Body>
      {enabled ? (
        <>
          <Body>
            Updates download without interrupting play. Apply one here when you
            are ready to restart.
          </Body>
          <Action
            label={
              busy || updates.isChecking || updates.isDownloading
                ? "Working…"
                : "Check for an update"
            }
            disabled={busy || updates.isChecking || updates.isDownloading}
            onPress={() => {
              void check();
            }}
          />
          {updates.isUpdatePending && !confirm && (
            <Action
              label="Update ready · restart options"
              secondary
              onPress={() => setConfirm(true)}
            />
          )}
          {confirm && (
            <>
              <Body>Save current progress and restart the app now?</Body>
              <Action
                label="Save & restart now"

                icon="save"
                disabled={busy || !ready}
                onPress={() => {
                  void restart();
                }}
              />
              <Action
                label="Later"

                icon="close"
                secondary
                disabled={busy}
                onPress={() => setConfirm(false)}
              />
            </>
          )}
        </>
      ) : (
        <Body>
          {__DEV__
            ? "This is a development session. OTA installation is available in the standalone internal build; development builds can use the Expo launcher."
            : "OTA is not active in this binary. Link the Expo project, configure updates, and install a new build."}
        </Body>
      )}
      {!!status && <Body>{status}</Body>}
    </Card>
  );
}
