import { useRef, useState } from "react";
import { Platform, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import * as Updates from "expo-updates";
import { navigation } from "../game/artwork";
import { useGame } from "../game/store";
import { Artwork } from "./Artwork";
import { DisclosureRow } from "./SettingsRow";
import { colors, layout } from "./theme";
import { Action } from "./ui";

export function UpdatePanel() {
  if (Platform.OS !== "web") return <NativeUpdatePanel />;
  return <View style={styles.card}>
    <UpdateHeading status="This browser version updates when reopened after a web deployment." />
  </View>;
}

function UpdateHeading({ status }: { status: string }) {
  return <View style={layout.row}>
    <Artwork source={navigation.settings} size={34} />
    <View style={layout.grow}>
      <Text accessibilityRole="header" style={layout.section}>App updates</Text>
      <Text accessibilityLiveRegion="polite" style={layout.small}>{status}</Text>
    </View>
  </View>;
}

function NativeUpdatePanel() {
  const { flush, ready } = useGame();
  const updates = Updates.useUpdates();
  const { width, fontScale } = useWindowDimensions();
  const [status, setStatus] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const [deferred, setDeferred] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const enabled = !__DEV__ && Updates.isEnabled;
  const pending = downloaded || updates.isUpdatePending;
  const working = busy || updates.isChecking || updates.isDownloading;
  const check = async () => {
    if (lock.current || working || !enabled) return;
    lock.current = true;
    setBusy(true);
    setStatus("Checking for an update…");
    try {
      const result = await Updates.checkForUpdateAsync();
      if (result.isAvailable || result.isRollBackToEmbedded) {
        setStatus("Downloading the update…");
        const fetched = await Updates.fetchUpdateAsync();
        if (fetched.isNew || fetched.isRollBackToEmbedded) {
          setDownloaded(true);
          setDeferred(false);
          setStatus("");
        } else {
          setStatus("No new update was downloaded.");
        }
      } else setStatus("You’re up to date.");
    } catch {
      setStatus("Could not check for an update. Try again with a connection.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const restart = async () => {
    if (lock.current || working || !enabled || !pending || !ready) return;
    lock.current = true;
    setBusy(true);
    setStatus("Saving your progress…");
    try {
      await flush();
      await Updates.reloadAsync();
    } catch {
      setStatus("The app could not save or restart. Keep this session open and try again.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  const message = status || (pending
    ? deferred ? "Update downloaded. Apply it when you’re ready." : "Update downloaded"
    : enabled ? "Check for an update when you’re ready."
    : __DEV__ ? "Use the Expo launcher to preview updates in a development build."
      : "Over-the-air updates are unavailable in this build.");

  return <View style={styles.card}>
    <UpdateHeading status={message} />
    {enabled && (pending ? deferred ? (
      <Action label="Review downloaded update" secondary disabled={working} onPress={() => { setDeferred(false); setStatus(""); }} />
    ) : <>
      <Text style={layout.small}>Save your progress and restart to apply the update.</Text>
      <View style={width < 350 || fontScale > 1.3 ? styles.stackedActions : styles.actions}>
        <Action label="Save & restart" disabled={working || !ready} onPress={() => { void restart(); }} />
        <Action label="Later" secondary disabled={working} onPress={() => { setDeferred(true); setStatus(""); }} />
      </View>
    </> : <Action label={working ? "Working…" : "Check for an update"} disabled={working} onPress={() => { void check(); }} />)}
    <DisclosureRow label="Build details" expanded={detailsOpen} onPress={() => setDetailsOpen(!detailsOpen)} />
    {detailsOpen && <View style={styles.details}>
      <Text style={layout.small}>Channel: {Updates.channel ?? "development"}</Text>
      <Text style={layout.small}>Runtime: {Updates.runtimeVersion ?? "not configured"}</Text>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  card: { gap: 7, padding: 12, borderRadius: 17, borderWidth: 1, borderColor: "#e2d8ed", backgroundColor: colors.lavender },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  stackedActions: { gap: 6 },
  details: { gap: 3, paddingHorizontal: 10 },
});
