import { useState, type ReactNode } from "react";
import { router, usePathname } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useGame } from "../game/store";
import { companions, pendingPetCare } from "../game/model";
import { activeTab, explorerDestination, parentRoute, tabs } from "../game/navigation";
import { characterArt, companionIdentity, explorerArt, navigation, storyIcons } from "../game/artwork";
import { useExplorerId } from "./ExplorerProvider";
import { Artwork } from "./Artwork";
import { Sheet } from "./Sheet";
import { FloatingCompanion } from "./FloatingCompanion";
import { useCompanion } from "./CompanionProvider";
import { ButtonRow } from "./SettingsRow";
import { useKeyboardVisible } from "./useKeyboardVisible";
import { colors, layout } from "./theme";
import { Glyph } from "./Glyph";
import { CareBadge } from "./CareBadge";

const logo = require("../../public/icon-192.png");

/** Chapter scenes own their lesson controls. The shell keeps profile switching and pet alerts available. */
export function AppShell({ children, immersive = false }: { children: ReactNode; immersive?: boolean }) {
  const path = usePathname();
  const { width } = useWindowDimensions();
  const { save, player, update } = useGame();
  const id = useExplorerId();
  const p = id ? player(id) : undefined;
  const pendingCare = pendingPetCare(p);
  const careLabel = pendingCare === 1 ? "1 pet needs care" : `${pendingCare} pets need care`;
  const [profiles, setProfiles] = useState<"explorers" | "companions" | null>(null);
  const hint = useCompanion();
  const keyboard = useKeyboardVisible();
  const insets = useSafeAreaInsets();
  const current = activeTab(path);
  const parent = parentRoute(path);
  const focusedLesson = path === "/mission";
  // Phones get a centered title with family settings on the left; tablet and desktop keep the original header.
  const mobile = width < 768;
  const showNav = !!p && !["/", "/characters"].includes(path) && !keyboard;
  const familyButton = (
    <Pressable accessibilityRole="button" accessibilityLabel="Family settings" style={styles.iconButton}
      onPress={() => router.push({ pathname: "/settings", params: id ? { id } : {} })}>
      <Artwork source={navigation.settings} size={34} />
    </Pressable>
  );
  const explorerButton = !!save.players.length && (
    <Pressable accessibilityRole="button" accessibilityLabel={p ? `Switch explorer, currently ${p.name}` : "Explorers"}
      onPress={() => setProfiles("explorers")} style={styles.profile}>
      {p && <Artwork source={explorerArt(p.name, p.avatar) ?? characterArt(companionIdentity(p.companion), "happy")!} size={28} />}
      {!p && <Artwork source={storyIcons.chooseExplorer} size={28} />}
      {!mobile && <Text numberOfLines={1} style={styles.profileName}>{p?.name ?? "Explorers"}</Text>}
    </Pressable>
  );
  const explorerPicker = (
    <Sheet visible={profiles !== null} title={profiles === "companions" ? "Choose your companion" : "Explorers"}
      headingArt={storyIcons.chooseExplorer} onClose={() => setProfiles(null)}>
      {profiles === "companions" && p ? <>
        {companions.map((companion) => (
          <ButtonRow key={companion} label={companion} artwork={characterArt(companionIdentity(companion), "happy")}
            selected={p.companion === companion} onPress={() => {
              update((value) => ({ ...value, players: value.players.map((explorer) => explorer.id === p.id ? { ...explorer, companion } : explorer) }));
              setProfiles("explorers");
            }} />
        ))}
        <ButtonRow label="Back to explorers" icon="arrow-back" onPress={() => setProfiles("explorers")} />
      </> : <>
        {save.players.map((explorer) => (
          <Pressable key={explorer.id} accessibilityRole="button" accessibilityLabel={`Switch to ${explorer.name}`} accessibilityState={{ selected: explorer.id === p?.id }} aria-pressed={explorer.id === p?.id}
            onPress={() => {
              setProfiles(null);
              update((value) => value.activeExplorerId === explorer.id ? value : { ...value, activeExplorerId: explorer.id });
              if (explorer.id !== p?.id || !explorer.avatar) router.replace(explorerDestination(explorer));
            }}
            style={[styles.explorer, explorer.id === p?.id && styles.selected]}>
            <Artwork source={explorerArt(explorer.name, explorer.avatar) ?? characterArt(companionIdentity(explorer.companion), "happy")!} size={60} />
            <View style={layout.grow}><Text style={layout.section}>{explorer.name}</Text><Text style={layout.small}>{explorer.pets.length} friends · {explorer.coins} shells</Text></View>
            <Glyph name={explorer.id === p?.id ? "check-circle" : "arrow-forward"} size={22} color={colors.purpleDark} />
          </Pressable>
        ))}
        {p && <>
          <ButtonRow label="Change my character" icon="face" onPress={() => { setProfiles(null); router.push({ pathname: "/characters", params: { id: p.id } }); }} />
          <ButtonRow label="Change companion" description={p.companion}
            artwork={characterArt(companionIdentity(p.companion), "happy")} onPress={() => setProfiles("companions")} />
        </>}
        {save.players.length < 12 && <ButtonRow label="Add another explorer" artwork={storyIcons.chooseExplorer}
          onPress={() => { setProfiles(null); router.push({ pathname: "/characters", params: { add: "1" } }); }} />}
      </>}
    </Sheet>
  );
  if (immersive)
    return <SafeAreaView edges={["top", "bottom", "left", "right"]} style={styles.shell}>
      {p && <View style={styles.lessonHeader}>
        {!!pendingCare && <Pressable accessibilityRole="button" accessibilityLabel={`Pets, ${careLabel}`}
          onPress={() => router.push({ pathname: "/sanctuary", params: { id: p.id, fromLesson: "1" } })}
          style={styles.lessonPets}>
          <Artwork source={navigation.pets} size={26} />
          <Text style={styles.lessonPetsText}>Pets</Text>
          <CareBadge count={pendingCare} />
        </Pressable>}
        {explorerButton}
      </View>}
      {children}
      {focusedLesson && p && hint && <KeyboardAvoidingView pointerEvents="box-none" style={styles.helperLayer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View pointerEvents="box-none" style={{ alignItems: "flex-end", marginRight: Math.max(insets.right, (width - 740) / 2) + 12, marginBottom: insets.bottom + 12 }}>
          <FloatingCompanion key={`${p.id}/${hint.owner}`} companion={p.companion} hint={hint} />
        </View>
      </KeyboardAvoidingView>}
      {explorerPicker}
    </SafeAreaView>;
  return (
    <SafeAreaView edges={showNav ? ["top", "left", "right"] : ["top", "bottom", "left", "right"]} style={styles.shell}>
      <View style={styles.header}>
        {mobile ? (
          <>
            <View style={styles.headerSide}>{familyButton}</View>
            <Pressable accessibilityRole="button" accessibilityLabel="HolaVerse home" style={styles.brandCenter}
              onPress={() => router.replace(p ? { pathname: "/journey", params: { id: p.id } } : "/")}>
              <Text style={styles.brand}>HolaVerse</Text>
            </Pressable>
            <View style={[styles.headerSide, { alignItems: "flex-end" }]}>{explorerButton}</View>
          </>
        ) : (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="HolaVerse home" style={[layout.row, { minHeight: 44 }]}
              onPress={() => router.replace(p ? { pathname: "/journey", params: { id: p.id } } : "/")}>
              <Artwork source={logo} size={31} />
              <Text style={styles.brand}>HolaVerse</Text>
            </Pressable>
            <View style={[layout.row, { gap: 5 }]}>
              {familyButton}
              {explorerButton}
            </View>
          </>
        )}
      </View>
      {parent && (
        <View style={styles.backRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={focusedLesson ? "Pause adventure and keep progress" : "Back"}
            style={styles.back} onPress={() => {
              if (path === "/characters" && router.canGoBack()) router.back();
              else router.replace(parent === "/" || !p ? parent : { pathname: parent, params: { id: p.id } });
            }}>
            <Glyph name="arrow-back" size={18} color={colors.purpleDark} />
            <Text style={styles.backText}>{focusedLesson ? "Pause adventure" : parent === "/play" ? "Practice" : parent === "/explore" ? "Explore" : parent === "/" ? (save.players.length ? "Back" : "Welcome") : "Family"}</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.content}>{children}</View>
      {showNav && (
        <View accessibilityRole="tablist" style={[styles.nav, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          {tabs.map((tab) => (
            <Pressable key={tab.key} accessibilityRole="tab" accessibilityLabel={tab.key === "pets" && pendingCare ? `Pets, ${careLabel}` : tab.label}
              accessibilityState={{ selected: current === tab.key }} aria-selected={current === tab.key}
              onPress={() => { if (current !== tab.key || path !== tab.path) router.replace({ pathname: tab.path, params: { id: p.id } }); }}
              style={({ pressed }) => [styles.tab, current === tab.key && styles.selected, pressed && { opacity: 0.7 }]}>
              <View>
                <Artwork source={tab.key === "home" ? logo : navigation[tab.icon]} size={34} />
                {tab.key === "pets" && !!pendingCare && <View style={styles.tabBadge}><CareBadge count={pendingCare} /></View>}
              </View>
              <Text style={[styles.tabLabel, current === tab.key && { color: colors.purpleDark }]}>{tab.label}</Text>
              {current === tab.key && <View style={styles.indicator} />}
            </Pressable>
          ))}
        </View>
      )}
      {explorerPicker}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, minHeight: 0, backgroundColor: colors.paper },
  content: { flex: 1, minHeight: 0 },
  helperLayer: { ...StyleSheet.absoluteFill, justifyContent: "flex-end", zIndex: 20 },
  header: { width: "100%", maxWidth: 740, alignSelf: "center", paddingHorizontal: 16, paddingVertical: 9, minHeight: 65, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  brand: { fontSize: 20, fontWeight: "900", letterSpacing: -0.7, color: colors.ink },
  brandCenter: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" },
  headerSide: { width: 52, alignItems: "flex-start", justifyContent: "center" },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  profile: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingHorizontal: 7, minWidth: 44, minHeight: 44, borderRadius: 24, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  profileName: { maxWidth: 83, fontSize: 12, fontWeight: "800", color: colors.ink },
  backRow: { width: "100%", maxWidth: 740, alignSelf: "center", paddingHorizontal: 18 },
  back: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 },
  backText: { fontSize: 13, fontWeight: "700", color: colors.purpleDark, flexShrink: 1 },
  nav: { width: "100%", maxWidth: 740, alignSelf: "center", flexShrink: 0, flexDirection: "row", gap: 2, paddingTop: 6, paddingHorizontal: 8, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  tab: { flex: 1, minWidth: 0, minHeight: 64, borderRadius: 17, alignItems: "center", justifyContent: "center", gap: 2, paddingTop: 4, paddingBottom: 7 },
  selected: { backgroundColor: colors.lavender },
  tabLabel: { fontSize: 11, fontWeight: "800", color: colors.muted, maxWidth: "100%", textAlign: "center" },
  tabBadge: { position: "absolute", top: -3, right: -8 },
  lessonHeader: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 5, paddingHorizontal: 10 },
  lessonPets: { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 6,
    minHeight: 44, paddingHorizontal: 9, borderRadius: 13, backgroundColor: colors.lavender },
  lessonPetsText: { fontWeight: "800", color: colors.purpleDark },
  indicator: { position: "absolute", bottom: 3, width: 14, height: 3, borderRadius: 2, backgroundColor: colors.purple },
  explorer: { minHeight: 82, padding: 12, gap: 12, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.line, borderRadius: 20, backgroundColor: colors.white },
});

