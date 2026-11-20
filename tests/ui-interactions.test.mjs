import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import { test } from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import ts from "typescript";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const require = createRequire(import.meta.url);
const originalLoad = Module._load;
const Store = React.createContext(null);
let params = {};
let route = "/characters";
let latest;
let reducedMotion = true;
let platform = "web";
const updateServices = { __esModule: true };
const navigation = [];
const animation = () => ({ start() {}, stop() {} });
class Value {
  setValue() {} stopAnimation() {} interpolate() { return 0; }
}
Module._extensions[".ts"] = Module._extensions[".tsx"] = (module, file) => {
  module._compile(ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText, file);
};
Module._extensions[".png"] = (module, file) => { module.exports = { uri: file }; };
Module._extensions[".mp3"] = (module, file) => { module.exports = { uri: file }; };
const speechPlayers = [];
const audioModes = [];
let clipPlayer;
const ScrollView = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({ scrollTo() {} }), []);
  return React.createElement("ScrollView", props, props.children);
});
ScrollView.displayName = "MockScrollView";
Module._load = function(request, parent, isMain) {
  if (request === "react-native") return {
    View: "View", Text: "Text", Pressable: "Pressable", Image: "Image", TextInput: "TextInput", Switch: "Switch", ScrollView,
    KeyboardAvoidingView: "KeyboardAvoidingView", Modal: ({ visible, children }) => visible ? children : null,
    Platform: { get OS() { return platform; } }, Keyboard: { addListener: () => ({ remove() {} }) }, AppState: { addEventListener: () => ({ remove() {} }) },
    StyleSheet: { create: (v) => v, absoluteFill: {} },
    Animated: { Value, View: "AnimatedView", Text: "AnimatedText", timing: animation, spring: animation, loop: animation, sequence: animation },
    Easing: { out: () => {}, quad: () => {} },
    useWindowDimensions: () => ({ width: 390, height: 844, fontScale: 1 }),
  };
  if (request === "expo-router") return {
    Redirect: ({ href }) => React.createElement("Redirect", { href }),
    useLocalSearchParams: () => params, useGlobalSearchParams: () => params, usePathname: () => route,
    useFocusEffect: (callback) => React.useEffect(callback, [callback]),
    router: { push: (v) => navigation.push(v), replace: (v) => navigation.push(v) },
  };
  if (request === "react-native-safe-area-context") return { SafeAreaView: "SafeAreaView", useSafeAreaInsets: () => ({ top: 0, bottom: 24, left: 0, right: 0 }) };
  if (request === "@expo/vector-icons") return { MaterialIcons: "Icon" };
  if (request.endsWith("/game/store")) return { useGame: () => React.useContext(Store) };
  if (request.endsWith("/FeedbackProvider")) return { useFeedback: () => ({ reduced: reducedMotion, signal() {} }) };
  if (request === "expo-speech") return { stop: async () => {}, speak() {}, getAvailableVoicesAsync: async () => [] };
  if (request === "expo-audio") return {
    createAudioPlayer: (source) => {
      const player = { source, removed: false, play() {}, pause() {}, remove() { this.removed = true; },
        addListener(event, callback) { this.status = callback; return { remove() {} }; } };
      speechPlayers.push(player); return player;
    },
    setAudioModeAsync: async (mode) => { audioModes.push(mode); },
    RecordingPresets: { HIGH_QUALITY: {} },
    AudioModule: { requestRecordingPermissionsAsync: async () => ({ granted: true }) },
    useAudioRecorder: () => React.useState(() => ({
      isRecording: false, uri: null, takes: 0,
      async prepareToRecordAsync() { this.uri = `file:///take-${++this.takes}.m4a`; },
      record() { this.isRecording = true; },
      async stop() { this.isRecording = false; },
    }))[0],
    useAudioRecorderState: (recorder) => ({ isRecording: recorder.isRecording, durationMillis: recorder.isRecording ? 2400 : 0, url: null }),
    useAudioPlayer: () => React.useState(() => (clipPlayer = { sources: [], plays: 0, replace(source) { this.sources.push(source); }, play() { this.plays++; }, pause() {} }))[0],
  };
  if (request === "expo-file-system") return { File: class { exists = false; delete() {} } };
  if (request === "expo-updates") return updateServices;
  return originalLoad.call(this, request, parent, isMain);
};
const { createPlayer, emptySave, emptyRun, emptyProgress, dayKey, help, skillKey } = require("../src/game/model.ts");
const { missions } = require("../src/game/content.ts");
const { ExplorerProvider } = require("../src/components/ExplorerProvider.tsx");
const { CompanionProvider } = require("../src/components/CompanionProvider.tsx");
const { Screen } = require("../src/components/ui.tsx");
const { Exercise } = require("../src/components/Exercise.tsx");
const Characters = require("../src/app/characters.tsx").default;
const Intro = require("../src/app/index.tsx").default;
const Settings = require("../src/app/settings.tsx").default;
function Harness({ seed, children, flush }) {
  const [save, update] = React.useState(seed);
  React.useEffect(() => { latest = save; }, [save]);
  return React.createElement(Store.Provider, { value: { save, update, flush, ready: true, error: "", retry() {}, player: (id) => save.players.find((p) => p.id === id) } },
    React.createElement(ExplorerProvider, null, React.createElement(CompanionProvider, null, children)));
}
const tree = (seed, child, flush) => React.createElement(Harness, { seed, flush }, child);
const press = (renderer, label) => renderer.root.findAllByType("Pressable").find((n) => n.props.accessibilityLabel === label);
const text = (renderer) => renderer.root.findAllByType("Text").flatMap((n) => n.children.filter((x) => typeof x === "string")).join(" ");
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

test("character selection creates and edits a named explorer without erasing progress", async () => {
  params = {}; route = "/"; navigation.length = 0;
  let renderer;
  await act(async () => { renderer = create(tree(emptySave(), React.createElement(Intro))); });
  await act(async () => action(renderer, "Begin your learning journey").props.onPress());
  assert.equal(navigation.at(-1), "/characters");
  await act(async () => renderer.unmount());
  route = "/characters";
  await act(async () => { renderer = create(tree(emptySave(), React.createElement(Characters))); });
  await act(async () => {
    press(renderer, "Lake’lynn character").props.onPress();
    renderer.root.findByType("TextInput").props.onChangeText("Roldy");
  });
  await act(async () => action(renderer, "Choose companion").props.onPress());
  assert.equal(latest.players.length, 0);
  await act(async () => action(renderer, "Back to character").props.onPress());
  assert.equal(renderer.root.findByType("TextInput").props.value, "Roldy");
  await act(async () => action(renderer, "Choose companion").props.onPress());
  await act(async () => press(renderer, "Moon axolotl companion").props.onPress());
  await act(async () => {
    const start = renderer.root.findAllByType("Pressable").find((n) => n.findAllByType("Text").some((t) => t.children.includes("Start exploring")));
    assert.ok(start, "companion selection follows the explorer step"); start.props.onPress();
  });
  assert.equal(latest.players[0].avatar, "lakelynn");
  assert.equal(latest.players[0].name, "Roldy");
  assert.equal(latest.players[0].companion, "Moon axolotl");
  assert.equal(latest.activeExplorerId, latest.players[0].id);
  assert.equal(navigation.at(-1).pathname, "/journey");
  const saved = latest;
  await act(async () => renderer.unmount());
  saved.players[0].coins = 35;
  params = { id: saved.players[0].id };
  await act(async () => { renderer = create(tree(saved, React.createElement(Characters))); });
  await act(async () => press(renderer, "Aubrey character").props.onPress());
  const saveButton = renderer.root.findAllByType("Pressable").find((n) => n.findAllByType("Text").some((t) => t.children.includes("Save my character")));
  await act(async () => saveButton.props.onPress());
  assert.equal(latest.players[0].avatar, "aubrey");
  assert.equal(latest.players[0].coins, 35);
  assert.equal(latest.players.length, 1);
  await act(async () => renderer.unmount());
});

test("the header menu switches explorers during a lesson and is the entry point for adding another", async () => {
  const { AppShell } = require("../src/components/AppShell.tsx");
  const seed = emptySave();
  seed.players = [
    { ...createPlayer("Aubrey", "a"), avatar: "aubrey", coins: 35 },
    { ...createPlayer("Lake", "b"), avatar: "lakelynn", coins: 10 },
  ];
  params = { id: "a" }; route = "/mission"; navigation.length = 0;
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(AppShell, { immersive: true }, "Lesson"))); });
  await act(async () => press(renderer, "Switch explorer, currently Aubrey").props.onPress());
  await act(async () => press(renderer, "Change companion").props.onPress());
  await act(async () => press(renderer, "Moon axolotl").props.onPress());
  assert.deepEqual(latest.players.map(({ companion }) => companion), ["Moon axolotl", "Coral axolotl"]);
  await act(async () => press(renderer, "Switch to Lake").props.onPress());
  assert.deepEqual(navigation.at(-1), { pathname: "/journey", params: { id: "b" } });
  assert.equal(latest.activeExplorerId, "b");
  assert.deepEqual(latest.players.map(({ coins }) => coins), [35, 10]);
  await act(async () => press(renderer, "Switch explorer, currently Aubrey").props.onPress());
  await act(async () => press(renderer, "Add another explorer").props.onPress());
  assert.deepEqual(navigation.at(-1), { pathname: "/characters", params: { add: "1" } });
  assert.equal(latest.players.length, 2);
  await act(async () => renderer.unmount());
});

test("settings switches and trailing daily-goal controls write the actual saved preferences", async () => {
  const seed = emptySave(); seed.players = [createPlayer("Roldy", "a"), createPlayer("Lake", "b")];
  params = { id: "a" }; route = "/settings";
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Settings))); });
  const toggle = (label) => renderer.root.findAllByType("Switch").find((n) => n.props.accessibilityLabel === label);
  const guided = seed.players[0].guided;
  await act(async () => toggle("English help").props.onValueChange(!guided));
  assert.equal(latest.players[0].guided, !guided);
  assert.equal(latest.players[1].guided, seed.players[1].guided);
  await act(async () => toggle("Spoken audio").props.onValueChange(false));
  assert.equal(latest.settings.audio, false);
  await act(async () => toggle("Reduce motion").props.onValueChange(true));
  assert.equal(latest.settings.reducedMotion, true);
  await act(async () => press(renderer, "8 challenges per day").props.onPress());
  assert.equal(latest.settings.dailyGoal, 8);
  await act(async () => toggle("Optional AI responses").props.onValueChange(true));
  assert.equal(latest.settings.ai, false, "Enabling still needs the existing explicit consent action");
  await act(async () => press(renderer, "Enable for this device").props.onPress());
  assert.equal(latest.settings.ai, true);
  await act(async () => renderer.unmount());
});

test("floating companion exposes the current clue only after a tap and records help once", async () => {
  const seed = emptySave(); seed.players = [createPlayer("Roldy", "a")];
  params = { id: "a" }; route = "/mission";
  const clues = [];
  function Lesson({ q }) {
    const game = React.useContext(Store);
    return React.createElement(Screen, { immersive: true }, React.createElement(Exercise, {
      key: q.id, q, name: "Roldy", guided: false, review: true, mission: "dock", scene: () => null,
      onHelp: () => { clues.push(q.id); game.update((v) => ({ ...v, players: v.players.map((p) => help(p, "dock")) })); },
      onAnswer() {}, onNext() {},
    }));
  }
  let renderer;
  const q1 = missions[0].challenges[0];
  const q2 = missions[0].challenges[1];
  await act(async () => { renderer = create(tree(seed, React.createElement(Lesson, { q: q1 }))); });
  assert.equal(renderer.root.findAllByType("Pressable").filter((n) => n.props.accessibilityRole === "tab").length, 0);
  assert.ok(!text(renderer).includes("Your Coral axolotl companion"), "No inline companion card");
  const helper = () => press(renderer, "Ask Coral axolotl for a hint");
  await act(async () => helper().props.onPress());
  assert.equal(clues.length, 0, "Opening the companion does not reveal or record a clue");
  assert.equal(press(renderer, "Change companion"), undefined);
  assert.doesNotMatch(text(renderer), /English help/);
  await act(async () => press(renderer, "Give me a hint").props.onPress());
  assert.deepEqual(clues, [q1.id]);
  assert.equal(latest.players[0].runs.dock.helped, true);
  assert.ok(text(renderer).includes(q1.hint));
  assert.equal(press(renderer, "Give me a hint"), undefined);
  await act(async () => renderer.update(tree(seed, React.createElement(Lesson, { q: q2 }))));
  assert.equal(press(renderer, "Give me a hint"), undefined, "The next question closes the previous hint panel");
  await act(async () => helper().props.onPress());
  await act(async () => press(renderer, "Give me a hint").props.onPress());
  assert.deepEqual(clues, [q1.id, q2.id]);
  assert.ok(text(renderer).includes(q2.hint));
  await act(async () => renderer.unmount());
});

const Journey = require("../src/app/journey.tsx").default;
const Mission = require("../src/app/mission.tsx").default;
const Sanctuary = require("../src/app/sanctuary.tsx").default;
const Family = require("../src/app/family.tsx").default;
const { JourneyMap } = require("../src/components/JourneyMap.tsx");
const artFiles = (renderer) => renderer.root.findAllByType("Image").map((node) => node.props.source?.uri?.split(/[\\/]/).at(-1)).filter(Boolean);
const action = (renderer, label) => renderer.root.findAllByType("Pressable").find((node) => node.findAllByType("Text").some((t) => t.children.filter((child) => typeof child === "string" || typeof child === "number").join("") === label));

test("pet care badges lead from an active lesson to the right pet and Spanish question", async () => {
  params = { id: "a" }; route = "/mission"; navigation.length = 0;
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a")];
  seed.players[0].careChances = { day: dayKey(), offered: 1 };
  seed.players[0].pets = [
    { mission: "dock", name: "Puppy", bed: "Cozy bed", outfit: "", careRequest: { at: Date.now(), need: "food" } },
    { mission: "cafe", name: "Kitten", bed: "Cozy bed", outfit: "" },
  ];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Mission))); });
  await act(async () => press(renderer, "Pets, 1 pet needs care").props.onPress());
  assert.deepEqual(navigation.at(-1), { pathname: "/sanctuary", params: { id: "a", fromLesson: "1" } });
  await act(async () => renderer.unmount());
  route = "/sanctuary"; params = { id: "a", fromLesson: "1" };
  await act(async () => { renderer = create(tree(seed, React.createElement(Sanctuary))); });
  try {
    assert.ok(action(renderer, "Back to lesson"));
    assert.ok(press(renderer, "Pets, 1 pet needs care"));
    assert.ok(press(renderer, "Select Puppy, Snack requested"));
    assert.ok(press(renderer, "Select Kitten"));
    assert.equal(press(renderer, "Play together").props.disabled, true);
    assert.equal(press(renderer, "Cozy rest").props.disabled, true);
    await act(async () => press(renderer, "Snack time, care requested").props.onPress());
    assert.match(text(renderer), /Which Spanish word means “food”/);
    assert.doesNotMatch(text(renderer), /Comida, por favor/, "The question does not print the answer in the prompt");
    await act(async () => action(renderer, "Jugar").props.onPress());
    assert.ok(press(renderer, "Snack time, care requested"));
    await act(async () => action(renderer, "Comida").props.onPress());
    assert.equal(press(renderer, "Snack time").props.disabled, true);
    assert.equal(latest.players[0].coins, 5);
    assert.ok(press(renderer, "Select Puppy"));
    assert.ok(press(renderer, "Pets"));
    await act(async () => press(renderer, "Select Kitten").props.onPress());
    assert.equal(press(renderer, "Cozy rest").props.disabled, true);
  } finally {
    await act(async () => renderer.unmount());
  }
});

test("pet training separates teaching, hints, recall and the saved reaction", async () => {
  params = { id: "a" }; route = "/sanctuary"; speechPlayers.length = 0;
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a")];
  seed.players[0].pets = [{ mission: "dock", name: "Puppy", bed: "Cozy bed", outfit: "" }];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Sanctuary))); });
  await act(async () => action(renderer, "Learn together").props.onPress());
  assert.match(text(renderer), /Ven aquí/);
  assert.equal(renderer.root.findAllByType("TextInput").length, 0);
  await act(async () => action(renderer, "Ready to try").props.onPress());
  assert.match(text(renderer), /Ask\s+Puppy\s+to\s+come here/);
  assert.doesNotMatch(text(renderer), /Ven aquí/);
  await act(async () => press(renderer, "Hear a hint").props.onPress());
  assert.match(speechPlayers.at(-1).source.uri, /pet-training[\\/]come\.mp3$/);
  assert.doesNotMatch(text(renderer), /Ven aquí/);
  await act(async () => press(renderer, "Show me").props.onPress());
  assert.match(text(renderer), /Ven aquí/);
  assert.equal(renderer.root.findAllByType("TextInput").length, 0);
  await act(async () => action(renderer, "Try again").props.onPress());
  assert.doesNotMatch(text(renderer), /Ven aquí/);
  const answer = () => renderer.root.findByType("TextInput");
  await act(async () => answer().props.onChangeText("hola"));
  await act(async () => action(renderer, "Give command").props.onPress());
  assert.match(text(renderer), /Try again/);
  assert.equal(latest.players[0].training?.dock, undefined);
  await act(async () => answer().props.onChangeText("ven aqui"));
  await act(async () => answer().props.onSubmitEditing());
  assert.match(text(renderer), /finds a trail marker/);
  assert.ok(artFiles(renderer).includes("pet-dock-celebrate.png"));
  assert.deepEqual(latest.players[0].training.dock, ["come"]);
  assert.equal(latest.players[0].coins, 0);
  await act(async () => action(renderer, "Practice again").props.onPress());
  await act(async () => answer().props.onChangeText("Ven aquí"));
  await act(async () => action(renderer, "Give command").props.onPress());
  assert.deepEqual(latest.players[0].training.dock, ["come"], "Repeating the same command does not add bond credit");
  await act(async () => press(renderer, "Rest").props.onPress());
  assert.match(text(renderer), /Descansa/);
  await act(async () => press(renderer, "Close panel").props.onPress());
  await act(async () => renderer.unmount());
});

test("the shared learning panel keeps rules and chapter details available", async () => {
  params = { id: "a" }; route = "/journey";
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a"), createPlayer("Roldy", "b")];
  seed.players.forEach((player) => { player.runs.dock = { ...emptyRun(), completed: true }; });
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Journey))); });
  await act(async () => action(renderer, "Learning progress →").props.onPress());
  assert.match(text(renderer), /Chapters complete/);
  assert.doesNotMatch(text(renderer), /Still needed/);
  await act(async () => press(renderer, "Difficulty details").props.onPress());
  assert.match(text(renderer), /Still needed/);
  assert.match(text(renderer), /How to earn learning shells/);
  assert.match(text(renderer), /First correct answer\s+Without help/);
  await act(async () => press(renderer, "Skill mastery").props.onPress());
  assert.match(text(renderer), /Cove Explorer\s+skill groups/);
  assert.doesNotMatch(text(renderer), /0 \/ 3 review days/);
  await act(async () => press(renderer, "A friend at the dock").props.onPress());
  assert.match(text(renderer), /0 \/ 3 review days/);
  await act(async () => press(renderer, "Close panel").props.onPress());
  await act(async () => renderer.unmount());

});

test("Family Corner shows shared progress, the next explorer, and one-time quest rewards without a hero", async () => {
  params = { id: "a" }; route = "/family"; navigation.length = 0;
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a"), createPlayer("Lake", "b")];
  seed.players[0].runs.dock = { ...emptyRun(), completed: true };
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Family))); });
  assert.match(text(renderer), /Welcome two friends/);
  assert.doesNotMatch(text(renderer), /Family corner|Every explorer shines|Learning details|Grown-up settings/i);
  assert.match(text(renderer), /Aubrey\s+✓ Rescue complete\s+Lake\s+Rescue still to do/);
  await act(async () => action(renderer, "Try another phrase").props.onPress());
  assert.match(text(renderer), /Me llamo…/);
  assert.deepEqual(latest.players.map((player) => player.coins), [0, 0]);
  assert.doesNotMatch(text(renderer), /recover a story map page/);
  await act(async () => press(renderer, "Cove Explorer, 0 / 2 explorers ready").props.onPress());
  assert.match(text(renderer), /recover a story map page/);
  assert.equal(action(renderer, "Collect discovery reward"), undefined);
  await act(async () => action(renderer, "See next step").props.onPress());
  await act(async () => action(renderer, "Continue as Lake").props.onPress());
  assert.equal(latest.activeExplorerId, "b");
  assert.deepEqual(navigation.at(-1), { pathname: "/explore", params: { id: "b", mission: "dock" } });
  await act(async () => renderer.unmount());

  const solo = { ...seed, players: [seed.players[0]] };
  await act(async () => { renderer = create(tree(solo, React.createElement(Family))); });
  assert.ok(action(renderer, "Try another phrase"));
  await act(async () => action(renderer, "See next step").props.onPress());
  assert.match(text(renderer), /Add another explorer from the profile icon/);
  await act(async () => renderer.unmount());

  const ready = { ...seed, players: seed.players.map((player) =>
    ({ ...player, runs: { dock: { ...emptyRun(), completed: true } }, story: { dock: 3 } })) };
  await act(async () => { renderer = create(tree(ready, React.createElement(Family))); });
  await act(async () => action(renderer, "Collect team reward").props.onPress());
  assert.deepEqual(latest.players.map((player) => player.coins), [20, 20]);
  assert.match(text(renderer), /Team reward collected/);
  assert.equal(action(renderer, "Collect team reward"), undefined);
  await act(async () => press(renderer, "Cove Explorer, 2 / 2 explorers ready").props.onPress());
  await act(async () => action(renderer, "Collect discovery reward").props.onPress());
  assert.deepEqual(latest.players.map((player) => player.coins), [40, 40]);
  assert.equal(action(renderer, "Collect discovery reward"), undefined);
  await act(async () => renderer.unmount());
});

test("compact native updates allow deferring and save before restarting", async () => {
  params = { id: "a" }; route = "/settings";
  const calls = [];
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a")];
  const previousDev = globalThis.__DEV__;
  let renderer;
  try {
    platform = "ios";
    globalThis.__DEV__ = false;
    Object.assign(updateServices, {
      isEnabled: true, channel: "standalone", runtimeVersion: "test-runtime",
      useUpdates: () => ({ isUpdatePending: false, isChecking: false, isDownloading: false }),
      checkForUpdateAsync: async () => { calls.push("check"); return { isAvailable: true }; },
      fetchUpdateAsync: async () => { calls.push("fetch"); return { isNew: true }; },
      reloadAsync: async () => { calls.push("reload"); },
    });
    const saveProgress = async () => { calls.push("save"); };
    await act(async () => { renderer = create(tree(seed, React.createElement(Settings), saveProgress)); });
    assert.doesNotMatch(text(renderer), /test-runtime/);
    await act(async () => press(renderer, "Build details").props.onPress());
    assert.match(text(renderer), /test-runtime/);
    await act(async () => { action(renderer, "Check for an update").props.onPress(); await flush(); });
    assert.deepEqual(calls, ["check", "fetch"]);
    await act(async () => action(renderer, "Later").props.onPress());
    assert.equal(action(renderer, "Save & restart"), undefined);
    await act(async () => action(renderer, "Review downloaded update").props.onPress());
    await act(async () => { action(renderer, "Save & restart").props.onPress(); await flush(); });
    assert.deepEqual(calls, ["check", "fetch", "save", "reload"]);
  } finally {
    if (renderer) await act(async () => renderer.unmount());
    platform = "web";
    globalThis.__DEV__ = previousDev;
  }
});

test("sanctuary home layers the selected pet and equipment on the courtyard canvas", async () => {
  params = { id: "a" }; route = "/sanctuary";
  const seed = emptySave();
  seed.players = [createPlayer("Aubrey", "a")];
  seed.players[0].pets = [{ mission: "dock", name: "Puppy", bed: "Ocean bed", outfit: "bandana" }];
  seed.players[0].inventory = ["ocean", "bandana", "castle"];
  seed.players[0].decoration = "castle";
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Sanctuary))); });
  try {
    await act(async () => action(renderer, "A cozy little home").props.onPress());
    const scene = renderer.root.findAllByType("View").find((node) => node.props.accessibilityRole === "image");
    const sprites = scene.findAllByType("Image");
    const names = sprites.map((node) => node.props.source.uri.split(/[\\/]/).at(-1));
    assert.deepEqual(names, ["sky.png", "ground.png", "sanctuary-pet-house.png", "castle.png", "ocean-bed.png", "pet-dock-neutral.png", "bandana-dock.png", "foreground.png"]);
    for (const index of [0, 1, 7]) {
      const style = Object.assign({}, ...[sprites[index].props.style].flat());
      assert.equal(style.width, "100%", "The layer uses scene width instead of intrinsic width");
      assert.match(style.height, /%$/);
    }
    assert.deepEqual(sprites[5].props.style, sprites[6].props.style, "The outfit and neutral pose share a canvas");
    assert.ok(artFiles(renderer).includes("bandana-thumbnail.png"));
  } finally {
    await act(async () => renderer.unmount());
  }
});

test("home shows chapter art, derives locked badges from masters and opens a claimed daily chest", async () => {
  params = { id: "a" }; route = "/journey";
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  seed.players[0].activity[dayKey()] = ["one", "two", "three", "four", "five"];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Journey))); });
  assert.ok(artFiles(renderer).includes("dock-background.png"));
  assert.ok(artFiles(renderer).includes("dock-island.png"));
  assert.ok(artFiles(renderer).includes("reward-closed.png"));
  await act(async () => action(renderer, "Your badges · 0").props.onPress());
  for (const id of ["first-rescue", "cove-explorer", "festival-friend", "memory-star", "sanctuary-stylist"]) {
    const image = renderer.root.findAllByType("Image").find((node) => node.props.source?.uri?.endsWith(`${id}.png`));
    assert.ok(image, id); assert.equal(image.props.style.tintColor, "#93899e");
  }
  assert.equal(latest.players[0].coins, 0, "Opening the gallery never grants rewards");
  await act(async () => press(renderer, "Close panel").props.onPress());
  await act(async () => action(renderer, "Collect 10 shells").props.onPress());
  assert.equal(latest.players[0].coins, 10);
  assert.ok(artFiles(renderer).includes("reward-open.png"));
  assert.equal(action(renderer, "Collect 10 shells"), undefined);
  await act(async () => renderer.unmount());
});

test("chapter artwork keeps locks and map navigation functional", async () => {
  params = { id: "a" }; route = "/explore";
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  const opened = [];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(JourneyMap, { player: seed.players[0], onOpen: (id) => opened.push(id) }))); });
  assert.ok(artFiles(renderer).includes("journey-map.png"));
  for (const [tier, label] of [["beginner", "Cove Explorer"], ["intermediate", "Island Adventurer, locked"], ["advanced", "World Voyager, locked"]]) {
    await act(async () => press(renderer, label).props.onPress());
    assert.equal(press(renderer, label).props.accessibilityState.selected, true);
    const chapters = missions.filter((chapter) => chapter.difficulty === tier);
    const stops = renderer.root.findAllByType("Pressable").filter((node) => node.props.accessibilityLabel?.startsWith("Map stop:"));
    assert.equal(stops.length, chapters.length);
    for (const [index, chapter] of chapters.entries()) {
      assert.ok(artFiles(renderer).includes(`${chapter.id}-island.png`), chapter.id);
      assert.deepEqual(stops[index].findByType("Text").children, [chapter.place.replace(/\s+/g, "\n")]);
    }
  }
  await act(async () => press(renderer, "Cove Explorer").props.onPress());
  await act(async () => press(renderer, "Map stop: Whisker Village, locked").props.onPress());
  assert.ok(artFiles(renderer).includes("cafe-background.png"));
  assert.equal(action(renderer, "Let’s explore!").props.disabled, true);
  await act(async () => press(renderer, "Close panel").props.onPress());
  await act(async () => press(renderer, "Map stop: Critter Cove, ready to explore").props.onPress());
  await act(async () => action(renderer, "Let’s explore!").props.onPress());
  assert.deepEqual(opened, ["dock"]);
  await act(async () => renderer.unmount());
});

test("the friendship map pages through destinations and recovers a page through the saved story", async () => {
  const Adventure = require("../src/app/adventure.tsx").default;
  const { storyChapters } = require("../src/game/adventure.ts");
  const dock = storyChapters[0];
  params = { id: "a" }; route = "/adventure";
  const seed = emptySave();
  const explorer = createPlayer("Aubrey", "a");
  explorer.runs.dock = { ...emptyRun(), completed: true };
  explorer.training = { dock: ["search"] };
  seed.players = [explorer];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Adventure))); });
  assert.ok(artFiles(renderer).includes("journey-map.png"));
  assert.equal(press(renderer, "Previous destinations").props.disabled, true);
  await act(async () => press(renderer, "Whisker Village, locked").props.onPress());
  assert.equal(action(renderer, "Discovery locked").props.disabled, true);
  assert.ok(artFiles(renderer).includes("cafe-background.png"));
  for (let start = 6; start < storyChapters.length; start += 6) {
    await act(async () => press(renderer, "Next destinations").props.onPress());
    for (const item of storyChapters.slice(start, start + 6)) assert.ok(press(renderer, `${item.place}, locked`), item.id);
  }
  assert.equal(press(renderer, "Next destinations").props.disabled, true);
  for (let index = 0; index < 3; index++) await act(async () => press(renderer, "Previous destinations").props.onPress());
  assert.equal(action(renderer, "Hola"), undefined);
  await act(async () => action(renderer, "Start discovery").props.onPress());
  assert.match(text(renderer), /Welcome the shy puppy/);
  const wrong = dock.steps[0].choices.find((choice) => choice !== dock.steps[0].answer);
  await act(async () => action(renderer, wrong.replaceAll("{name}", "Aubrey")).props.onPress());
  assert.match(text(renderer), /Try another phrase/);
  assert.equal(latest.players[0].story?.dock, undefined);
  await act(async () => action(renderer, "Ask your pet to scout · Busca la pelota").props.onPress());
  assert.match(text(renderer), /Your pet found a clue/);
  await act(async () => action(renderer, dock.steps[0].answer).props.onPress());
  assert.equal(latest.players[0].story.dock, 1);
  assert.doesNotMatch(text(renderer), /Your pet found a clue/);
  const partial = latest;
  await act(async () => renderer.unmount());
  await act(async () => { renderer = create(tree(partial, React.createElement(Adventure))); });
  assert.match(text(renderer), /Introduce yourself to earn his trust/);
  for (const scene of dock.steps.slice(1)) {
    await act(async () => action(renderer, scene.answer.replaceAll("{name}", "Aubrey")).props.onPress());
  }
  assert.ok(press(renderer, "Critter Cove, recovered"));
  assert.ok(artFiles(renderer).includes("dock-rescue.png"));
  assert.match(text(renderer), /Page recovered!/);
  assert.equal(latest.players[0].coins, 15);
  assert.equal(renderer.root.findByProps({ accessibilityLabel: "Pages recovered" }).props.accessibilityValue.now, 1);
  await act(async () => renderer.unmount());
  params = { id: "a", mission: storyChapters.at(-1).id };
  await act(async () => { renderer = create(tree(latest, React.createElement(Adventure))); });
  assert.equal(press(renderer, "Voyager Lookout, locked").props.accessibilityState.selected, true);
  await act(async () => renderer.unmount());
});

test("finishing a lesson displays that chapter’s rescue scene", async () => {
  params = { id: "a", mission: "dock" }; route = "/mission";
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  const dock = missions.find((mission) => mission.id === "dock");
  seed.players[0].runs.dock = { ...emptyRun(), step: dock.challenges.length - 1, solved: true };
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Mission))); });
  await act(async () => renderer.root.findByType(Exercise).props.onNext());
  assert.ok(artFiles(renderer).includes("dock-rescue.png"));
  assert.ok(!artFiles(renderer).includes("dock-background.png"), "homecoming shows a single scenic illustration");
  assert.match(text(renderer), /A new friend is home/);
  assert.equal(latest.players[0].runs.dock.completed, true);
  await act(async () => renderer.unmount());
});

test("lesson playback uses its bundled recording and the spoken-audio setting stops it", async () => {
  params = { id: "a" }; route = "/mission"; speechPlayers.length = 0;
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  const lesson = React.createElement(Exercise, { q: missions[0].challenges[0], name: "Aubrey", mission: "dock", guided: true, onAnswer() {}, onHelp() {}, onNext() {} });
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(React.Fragment, null, lesson, React.createElement(Settings)))); });
  await act(async () => { action(renderer, "Listen to the Spanish").props.onPress(); await flush(); });
  assert.equal(speechPlayers.length, 1);
  assert.ok(speechPlayers[0].source.uri.replaceAll("\\", "/").endsWith("curriculum/dock/hello.mp3"));
  const toggle = renderer.root.findAllByType("Switch").find((node) => node.props.accessibilityLabel === "Spoken audio");
  await act(async () => toggle.props.onValueChange(false));
  assert.equal(speechPlayers[0].removed, true);
  assert.equal(action(renderer, "Listen to the Spanish"), undefined);
  await act(async () => renderer.unmount());
});

test("recorded conversations wait for each turn and Stop audio prevents the next turn", async () => {
  const Listening = require("../src/app/listening.tsx").default;
  params = { id: "a" }; route = "/listening"; speechPlayers.length = 0;
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Listening))); });
  await act(async () => { action(renderer, "Play conversation").props.onPress(); await flush(); });
  assert.equal(speechPlayers.length, 1);
  assert.ok(speechPlayers[0].source.uri.replaceAll("\\", "/").endsWith("conversations/1/turn-1.mp3"));
  await act(async () => { speechPlayers[0].status({ playing: false, didJustFinish: true, duration: 1 }); await flush(); });
  assert.equal(speechPlayers.length, 2);
  assert.ok(speechPlayers[1].source.uri.replaceAll("\\", "/").endsWith("conversations/1/turn-2.mp3"));
  const stale = speechPlayers[1].status;
  await act(async () => { action(renderer, "Stop audio").props.onPress(); await flush(); });
  await act(async () => { stale({ playing: false, didJustFinish: true, duration: 1 }); await flush(); });
  assert.equal(speechPlayers.length, 2);
  assert.equal(speechPlayers[1].removed, true);
  await act(async () => renderer.unmount());
});

test("story teaching context reveals text progressively and honors reduced motion", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"] });
  const note = "¿Cómo estás? Answer with Estoy bien, gracias.";
  const q = { ...missions[0].challenges[0], explanation: note };
  const exercise = tree(emptySave(), React.createElement(Exercise, {
    q, name: "Aubrey", guided: true, mission: "dock", onAnswer() {}, onHelp() {}, onNext() {}, scene: () => null,
  }));
  let renderer;
  const context = () => renderer.root.findAllByType("Text").find((node) => node.props.accessibilityLabel === note);
  const revealed = () => context().children.filter((child) => typeof child === "string").join("");
  try {
    reducedMotion = false;
    await act(async () => { renderer = create(exercise); });
    assert.equal(revealed(), "");
    await act(async () => { t.mock.timers.tick(250); });
    assert.ok(revealed().length > 0 && revealed().length < note.length);
    assert.ok(note.startsWith(revealed()));
    await act(async () => { t.mock.timers.tick(2000); });
    assert.equal(revealed(), note);
    await act(async () => renderer.unmount());

    reducedMotion = true;
    await act(async () => { renderer = create(exercise); });
    assert.equal(revealed(), note);
  } finally {
    reducedMotion = true;
    if (renderer) await act(async () => renderer.unmount());
  }
});

test("a chapter plays as a story: opening, teaching, retry, success, pause and exit", async () => {
  params = { id: "a", mission: "dock" }; route = "/mission"; speechPlayers.length = 0; navigation.length = 0;
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")]; seed.players[0].avatar = "aubrey";
  const spoken = () => speechPlayers.map((player) => player.source.uri.replaceAll("\\", "/"));
  let renderer;
  const helper = () => press(renderer, "Ask Coral axolotl for a hint");
  await act(async () => { renderer = create(tree(seed, React.createElement(Mission))); await flush(); });
  assert.equal(helper(), undefined);
  assert.ok(!artFiles(renderer).includes("dock-background.png"), "the opening illustration already contains its scenery");
  assert.ok(artFiles(renderer).includes("dock-mission.png"), "opening vignette");
  assert.ok(spoken().at(-1).includes("/speech/pet-dock/welcome-"), "the pet opens the chapter in its recorded voice");
  assert.equal(renderer.root.findAllByType("Pressable").filter((n) => n.props.accessibilityRole === "tab").length, 0);

  await act(async () => { action(renderer, "Begin adventure").props.onPress(); await flush(); });
  assert.equal(helper(), undefined);
  assert.ok(text(renderer).includes("Hola"), "the pet teaches the phrase in its speech bubble");
  assert.ok(artFiles(renderer).includes("dock-background.png"), "live gameplay uses the chapter background");
  assert.ok(!artFiles(renderer).includes("dock-mission.png"));
  assert.ok(artFiles(renderer).includes("pet-dock-happy.png"));
  assert.ok(artFiles(renderer).includes("avatar-aubrey-neutral-full-body.png"), "the explorer joins the scene");
  assert.ok(spoken().at(-1).endsWith("curriculum/dock/hello.mp3"));

  await act(async () => { action(renderer, "Ready to try").props.onPress(); await flush(); });
  assert.ok(helper());
  await act(async () => press(renderer, "Pause adventure").props.onPress());
  assert.equal(helper(), undefined);
  await act(async () => press(renderer, "Keep playing").props.onPress());
  assert.ok(helper());
  assert.ok(artFiles(renderer).includes("pet-dock-thinking.png"));
  const check = () => press(renderer, "Check answer");
  const sizes = renderer.root.findAllByType("Pressable").filter((n) => n.props.accessibilityRole === "radio")
    .map((n) => n.props.style({ pressed: false }).find((s) => s && s.width)).map((s) => `${s.width}x${s.height}`);
  assert.equal(sizes.length, 3);
  assert.equal(new Set(sizes).size, 1, `answer tiles share one size: ${sizes}`);
  assert.equal(Number(sizes[0].split("x")[0]) * 3 + 20 <= 390, true, "short answers fit on one row");
  assert.equal(press(renderer, "Show words · use a clue"), undefined, "clues come from the companion");
  assert.equal(check().props.disabled, true, "Check waits for a choice");
  await act(async () => press(renderer, "Gracias").props.onPress());
  await act(async () => { check().props.onPress(); await flush(); });
  assert.equal(latest.players[0].runs.dock.misses, 1);
  assert.ok(text(renderer).includes("Not quite"));
  assert.ok(artFiles(renderer).includes("pet-dock-encouraging.png"));
  assert.ok(spoken().at(-1).includes("/speech/coral/retry-"), "the companion encourages a retry");
  assert.equal(check().props.disabled, true, "the same wrong answer is not re-checked");

  await act(async () => press(renderer, "Hola").props.onPress());
  await act(async () => { check().props.onPress(); await flush(); });
  assert.equal(latest.players[0].runs.dock.solved, true);
  assert.equal(helper(), undefined);
  assert.ok(artFiles(renderer).includes("pet-dock-celebrate.png"));
  assert.ok(artFiles(renderer).includes("greet.png"), "a correct answer adds the lesson object to the scene");
  assert.ok(spoken().at(-1).includes("/speech/coral/correct-"));
  assert.ok(action(renderer, "Continue"));

  await act(async () => press(renderer, "Turn spoken audio off").props.onPress());
  assert.equal(latest.settings.audio, false);
  assert.equal(press(renderer, "Replay dialogue").props.disabled, true);
  await act(async () => press(renderer, "Pause adventure").props.onPress());
  await act(async () => press(renderer, "Exit adventure").props.onPress());
  assert.equal(navigation.at(-1).pathname, "/journey");
  assert.equal(latest.players[0].runs.dock.solved, true, "exiting keeps progress");
  await act(async () => renderer.unmount());
});

test("typed and sentence challenges keep their check controls inside the story panel", async () => {
  params = { id: "a" }; route = "/mission";
  const seed = emptySave(); seed.players = [createPlayer("Roldy", "a")];
  const answers = [];
  const dock = missions.find((m) => m.id === "dock");
  const sentence = dock.challenges.find((q) => q.kind === "sentence");
  let renderer;
  const lesson = (q) => React.createElement(Exercise, { key: q.id, q, name: "Roldy", guided: false, review: true, mission: "dock",
    scene: (beat) => React.createElement("Scene", { beat }), onAnswer: (ok) => answers.push(ok), onHelp() {}, onNext() {} });
  await act(async () => { renderer = create(tree(seed, lesson(sentence))); });
  assert.equal(renderer.root.findByType("Scene").props.beat.moment, "prompt");
  assert.equal(press(renderer, "Check sentence").props.disabled, true);
  for (const word of ["Me", "llamo", "Roldy"]) await act(async () => press(renderer, word).props.onPress());
  await act(async () => press(renderer, "Check sentence").props.onPress());
  assert.deepEqual(answers, [true]);
  assert.equal(renderer.root.findByType("Scene").props.beat.moment, "success");
  const recall = dock.challenges.find((q) => q.kind === "cloze");
  await act(async () => renderer.update(tree(seed, lesson(recall))));
  await act(async () => renderer.root.findByType("TextInput").props.onChangeText("adios"));
  await act(async () => press(renderer, "Check answer").props.onPress());
  assert.deepEqual(answers, [true, false]);
  assert.equal(renderer.root.findByType("Scene").props.beat.moment, "retry");
  await act(async () => renderer.unmount());
});

test("speaking studio records, plays back with the ringer switch on silent, and handles repeat takes", async () => {
  const Speaking = require("../src/app/speaking.tsx").default;
  const { StatTiles } = require("../src/components/InfoPanels.tsx");
  params = { id: "a" }; route = "/speaking"; audioModes.length = 0;
  const clip = (renderer) => renderer.root.findByType(StatTiles).props.stats[0];
  const seed = emptySave(); seed.players = [createPlayer("Aubrey", "a")];
  seed.players[0].skills[skillKey("dock", "hello")] = { ...emptyProgress(), correct: 1 };
  let renderer;
  await act(async () => { renderer = create(tree(seed, React.createElement(Speaking))); });
  await act(async () => action(renderer, "Enable microphone practice for this session").props.onPress());
  for (const take of [1, 2]) {
    await act(async () => { action(renderer, "Record up to 30 seconds").props.onPress(); await flush(); });
    assert.deepEqual(audioModes.at(-1), { playsInSilentMode: true, allowsRecording: true });
    assert.ok(text(renderer).includes("Recording. Stop whenever you are ready."), `take ${take} records`);
    assert.deepEqual(clip(renderer), { label: "Recording time", value: "2 s" });
    await act(async () => { action(renderer, "Stop recording").props.onPress(); await flush(); });
    assert.deepEqual(audioModes.at(-1), { playsInSilentMode: true, allowsRecording: false }, "playback stays audible on silent");
    assert.ok(text(renderer).includes("Ready to play back"));
    assert.deepEqual(clip(renderer), { label: "Clip length", value: "2 s" }, "the clip length survives stopping");
    await act(async () => { action(renderer, "Play my recording").props.onPress(); await flush(); });
    assert.equal(clipPlayer.sources.at(-1), `file:///take-${take}.m4a`, `take ${take} plays its own file`);
    assert.equal(clipPlayer.plays, take);
  }
  assert.ok(audioModes.every((mode) => mode.playsInSilentMode === true), "no mode change can mute the session");
  await act(async () => { action(renderer, "Delete recording").props.onPress(); await flush(); });
  assert.ok(text(renderer).includes("Recording deleted."));
  assert.equal(action(renderer, "Play my recording"), undefined);
  await act(async () => renderer.unmount());
});
