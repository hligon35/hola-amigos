import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module, { createRequire } from "node:module";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as nativeWeb from "react-native-web";
import ts from "typescript";

// Render the actual screens with React Native Web, substituting only host services.
// Each Node test file runs in its own process, so these loaders cannot affect other suites.
const require = createRequire(import.meta.url);
const originalLoad = Module._load;
let params = { id: "a" };
let path = "/journey";
let width = 390;
let fontScale = 1;
let save;
Module._extensions[".ts"] = Module._extensions[".tsx"] = (module, file) => {
  const result = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  module._compile(result.outputText, file);
};
Module._extensions[".png"] = (module, file) => { module.exports = { uri: `/art/${file.split(/[\\/]/).at(-1)}` }; };
Module._extensions[".mp3"] = (module, file) => { module.exports = { uri: `/speech/${file.split(/[\\/]/).at(-1)}` }; };
Module._load = function(request, parent, isMain) {
  if (request === "react-native") return { ...nativeWeb, Image: (props) => React.createElement(nativeWeb.Image, { ...props, testID: props.source?.uri }), useWindowDimensions: () => ({ width, height: 844, scale: 1, fontScale }) };
  if (request === "expo-router") return {
    useGlobalSearchParams: () => params, useLocalSearchParams: () => params, usePathname: () => path, useFocusEffect() {},
    Redirect: ({ href }) => React.createElement("span", { "data-redirect": typeof href === "string" ? href : href.pathname, "data-explorer": href.params?.id }),
    router: { push() {}, replace() {}, back() {} },
  };
  if (request === "react-native-safe-area-context") return { SafeAreaView: nativeWeb.View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
  if (request === "@expo/vector-icons") return { MaterialIcons: (props) => React.createElement("span", { "aria-hidden": true }, props.name) };
  if (request.endsWith("/game/store")) return { useGame: () => ({ save, ready: true, error: "", retry() {}, update() {}, player: (id) => save.players.find((p) => p.id === id) }) };
  if (request.endsWith("/FeedbackProvider")) return { useFeedback: () => ({ reduced: true, signal() {} }) };
  if (request === "expo-speech") return { stop: async () => {}, speak() {}, getAvailableVoicesAsync: async () => [] };
  if (request === "expo-updates") return {};
  if (request === "expo-file-system") return { File: class {} };
  if (request === "expo-audio") return { setAudioModeAsync: async () => {}, RecordingPresets: { HIGH_QUALITY: {} }, useAudioRecorder: () => ({}), useAudioRecorderState: () => ({ isRecording: false, durationMillis: 0 }), useAudioPlayer: () => ({ play() {}, pause() {}, replace() {}, addListener: () => ({ remove() {} }) }) };
  return originalLoad.call(this, request, parent, isMain);
};
const { createPlayer, emptySave, emptyRun } = require("../src/game/model.ts");
const { missions } = require("../src/game/content.ts");
const { ExplorerProvider } = require("../src/components/ExplorerProvider.tsx");
function render(file, route, id = "a", extra = {}) {
  path = route; params = id ? { id, ...extra } : extra;
  const Page = require(`../src/app/${file}.tsx`).default;
  return renderToStaticMarkup(React.createElement(ExplorerProvider, null, React.createElement(Page)));
}
function reset() {
  fontScale = 1;
  save = emptySave(); save.players = [createPlayer("Lake’lynn", "a"), createPlayer("Aubrey", "b")];
}

test("all five mobile destinations render at narrow phone, phone and tablet widths", () => {
  reset();
  for (width of [320, 390, 768]) for (const [file, route] of [["journey", "/journey"], ["explore", "/explore"], ["play", "/play"], ["sanctuary", "/sanctuary"], ["family", "/family"]]) {
    const html = render(file, route);
    assert.match(html, /HolaVerse/);
    assert.equal((html.match(/role="tab"/g) ?? []).length, route === "/explore" ? 8 : 5, `${route}, ${width}`);
    assert.equal((html.match(/aria-selected="true"/g) ?? []).length, route === "/explore" ? 2 : 1, `${route}: one current tab per tab list`);
    for (const label of ["Home", "Explore", "Practice", "Pets", "Family"]) assert.ok(html.includes(`aria-label="${label}"`));
  }
});

test("every chapter plays as an immersive story scene across opening, discovery, answer and finale states", () => {
  reset(); width = 320;
  const p = save.players[0];
  p.unlockedDifficulties = ["beginner", "intermediate", "advanced"];
  for (const m of missions) p.runs[m.id] = { ...emptyRun(), completed: true };
  for (const m of missions) {
    for (const step of [0, m.challenges.length - 1]) {
      for (const solved of [false, true]) {
        p.runs[m.id] = { ...emptyRun(), step, solved, completed: true };
        const html = render("mission", "/mission", "a", { mission: m.id });
        assert.ok(html.includes(m.title), `${m.id}: title`);
        assert.match(html, /Rescue progress/);
        assert.equal((html.match(/role="tab"/g) ?? []).length, 0, `${m.id}: the scene replaces app chrome`);
        for (const label of ["Pause adventure", "Replay dialogue", "Turn spoken audio off", "Talk to Coral axolotl", "Switch explorer, currently Lake’lynn"]) assert.ok(html.includes(label), `${m.id}: ${label}`);
        if (step === 0 && !solved) {
          assert.match(html, /Begin adventure/);
          assert.ok(html.includes(`aria-label="${m.title}"`), `${m.id}: opening vignette`);
          assert.ok(html.includes(`/art/${m.id}-mission.png`), `${m.id}: illustrated setting`);
          assert.ok(!html.includes(`/art/${m.id}-background.png`), `${m.id}: no second scenery layer`);
        } else {
          assert.doesNotMatch(html, /Begin adventure/);
          assert.ok(html.includes(`aria-label="${m.pet}, ${solved ? "celebrate" : "thinking"}"`), `${m.id}: posed pet in the scene`);
          assert.ok(html.includes(`/art/${m.id}-background.png`), `${m.id}: live scene background`);
        }
        if (solved) assert.match(html, /Continue/);
      }
    }
  }
});

test("practice, story, settings and speaking destinations render with long names and enlarged text", () => {
  reset(); width = 320; fontScale = 1.6;
  save.players[0].name = "AnExtraLongExplorerXX";
  for (const [file, route, title] of [
    ["journey", "/journey", "AnExtraLongExplorerXX"],
    ["practice", "/practice", "Memory trail"],
    ["games", "/games", "Practice playground"],
    ["adventure", "/adventure", "The friendship map"],
    ["listening", "/listening", "Conversation corner"],
    ["speaking", "/speaking", "Speaking studio"],
    ["settings", "/settings", "Family settings"],
  ]) assert.ok(render(file, route).includes(title), route);
});

test("all sentence and recall formats render advanced phrases without removing words", () => {
  reset(); width = 320;
  const { Exercise } = require("../src/components/Exercise.tsx");
  const { reviewChallenge } = require("../src/game/review.ts");
  for (const m of missions.filter((m) => m.difficulty === "advanced")) {
    for (const q of m.challenges) {
      const challenge = reviewChallenge(q, "recall", true);
      const html = renderToStaticMarkup(React.createElement(Exercise, {
        q: challenge, name: "Aubrey", mission: m.id, guided: false, review: true,
        onHelp() {}, onAnswer() {}, onNext() {},
      }));
      assert.doesNotMatch(html, /Your Coral axolotl companion/);
      assert.match(html, /Your Spanish answer|Check sentence/);
    }
  }
});

test("home reads real explorer data, resumes the next chapter and offers review at a mastery gate", () => {
  reset(); width = 390;
  let html = render("journey", "/journey");
  assert.match(html, /A friend at the dock/);
  assert.match(html, /aria-label="0 shells"[^>]*>0</);
  assert.doesNotMatch(html, />0 shells</);
  assert.doesNotMatch(html, /85 shells|24 words|Sample progress/);
  save.players[1].coins = 1_000_000_000;
  width = 320;
  html = render("journey", "/journey", "b");
  assert.match(html, /Hola, Aubrey/);
  assert.match(html, /aria-label="1000000000 shells"[^>]*>1000000000</);
  assert.doesNotMatch(html, />1000000000 shells</);
  assert.doesNotMatch(html, /Hola, Lake/);
  for (const m of missions.filter((m) => m.difficulty === "beginner")) save.players[1].runs[m.id] = { ...emptyRun(), completed: true };
  assert.match(render("journey", "/journey", "b"), /Follow the memory trail/);
});

test("empty and invalid explorers have a recovery path instead of another child’s tabs", () => {
  reset();
  assert.match(render("journey", "/journey", "unknown"), /Return to HolaVerse/);
  assert.doesNotMatch(render("journey", "/journey", "unknown"), /role="tab"/);
  save.players = [];
  assert.match(render("index", "/", undefined), /Begin your learning journey/);
  assert.match(render("explorers", "/explorers", undefined), /data-redirect="\/"/);
  assert.match(render("family", "/family", undefined), /Begin your learning journey/);
  assert.doesNotMatch(render("index", "/", undefined), /role="tab"/);
});

test("rescued pets render care controls and lessons retain navigation and floating help", () => {
  reset();
  save.players[0].pets = [{ mission: "market", name: "Mango", bed: "Cozy bed", outfit: "" }];
  const html = render("sanctuary", "/sanctuary");
  for (const text of ["Mango", "Snack time", "Play together", "Cozy rest", "Name &amp; wardrobe", "Learn together"]) assert.ok(html.includes(text), text);
  assert.match(html, /aria-label="market, happy"/);
  const { AppShell } = require("../src/components/AppShell.tsx");
  path = "/mission"; params = { id: "a" };
  const focused = renderToStaticMarkup(React.createElement(ExplorerProvider, null, React.createElement(AppShell, null, "Lesson")));
  assert.match(focused, /Pause adventure/);
  assert.equal((focused.match(/role="tab"/g) ?? []).length, 5);
  assert.match(focused, /Talk to Coral axolotl/);
});


test("onboarding skips the old explorer picker and returning players resume their profile", () => {
  reset(); width = 320;
  save.players[0].avatar = "lakelynn";
  save.players[1].avatar = "aubrey";
  assert.match(render("index", "/", null), /data-redirect="\/journey" data-explorer="a"/);
  save.activeExplorerId = "b";
  assert.match(render("index", "/", null), /data-redirect="\/journey" data-explorer="b"/);
  assert.match(render("characters", "/characters", null), /data-redirect="\/"/);
  save = emptySave();
  const intro = render("index", "/", undefined);
  assert.match(intro, /Little words/);
  assert.match(intro, /Begin your learning journey/);
  assert.doesNotMatch(intro, /Add another explorer/);
  assert.doesNotMatch(intro, /role="tab"/);
  const characters = render("characters", "/characters", null);
  assert.equal((characters.match(/role="radio"/g) ?? []).length, 2);
  assert.match(characters, /Explorer name/);
  assert.match(characters, /Aubrey character/);
  assert.match(characters, /Lake’lynn character/);
  assert.doesNotMatch(characters, /role="tab"/);
});

test("settings use named switches and preserve current values", () => {
  reset();
  const html = render("settings", "/settings");
  for (const label of ["Game sounds", "Gentle haptics", "Spoken audio", "Reduce motion", "Optional AI responses"]) {
    assert.ok(html.includes(`aria-label="${label}"`), label);
  }
  assert.equal((html.match(/role="switch"/g) ?? []).length, 5);
  assert.match(html, /5 challenges per day/);
});

test("every chapter shuffles answer tiles and never deals a sentence in answer order", () => {
  reset(); width = 390;
  const { Exercise } = require("../src/components/Exercise.tsx");
  const { normalize } = require("../src/game/content.ts");
  const decode = (s) => s.replaceAll("&#x27;", "'").replaceAll("&quot;", "\"").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const dealt = (m, q) => {
    const words = q.options.map((o) => o.replaceAll("{name}", "Aubrey"));
    const html = renderToStaticMarkup(React.createElement(Exercise, {
      q, name: "Aubrey", mission: m.id, guided: false, review: true, onHelp() {}, onAnswer() {}, onNext() {},
    }));
    return [...html.matchAll(/aria-label="([^"]*)"/g)].map((match) => decode(match[1])).filter((label) => words.includes(label));
  };
  for (const m of missions) for (const q of m.challenges) {
    if (q.kind === "sentence") {
      for (let deal = 0; deal < 5; deal++) {
        const tiles = dealt(m, q);
        assert.equal(tiles.length, q.options.length, `${m.id}/${q.id}`);
        assert.notEqual(normalize(tiles.join(" ")), normalize(q.answer.replaceAll("{name}", "Aubrey")), `${m.id}/${q.id} dealt in order`);
      }
    } else if (q.options.length > 1) {
      const answer = q.answer.replaceAll("{name}", "Aubrey");
      const positions = new Set();
      for (let deal = 0; deal < 20; deal++) {
        const tiles = dealt(m, q);
        assert.equal(tiles.length, q.options.length, `${m.id}/${q.id}`);
        positions.add(tiles.indexOf(answer));
      }
      assert.ok(positions.size > 1, `${m.id}/${q.id}: the answer always sits in the same place`);
    }
  }
});
