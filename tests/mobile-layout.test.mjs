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
let save;
Module._extensions[".ts"] = Module._extensions[".tsx"] = (module, file) => {
  const result = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } });
  module._compile(result.outputText, file);
};
Module._extensions[".png"] = (module, file) => { module.exports = { uri: `/art/${file.split(/[\\/]/).at(-1)}` }; };
Module._load = function(request, parent, isMain) {
  if (request === "react-native") return { ...nativeWeb, useWindowDimensions: () => ({ width, height: 844, scale: 1, fontScale: 1 }) };
  if (request === "expo-router") return { useGlobalSearchParams: () => params, useLocalSearchParams: () => params, usePathname: () => path, router: { push() {}, replace() {} } };
  if (request === "react-native-safe-area-context") return { SafeAreaView: nativeWeb.View, useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
  if (request === "@expo/vector-icons") return { MaterialIcons: (props) => React.createElement("span", { "aria-hidden": true }, props.name) };
  if (request.endsWith("/game/store")) return { useGame: () => ({ save, ready: true, error: "", retry() {}, update() {}, player: (id) => save.players.find((p) => p.id === id) }) };
  if (request.endsWith("/FeedbackProvider")) return { useFeedback: () => ({ reduced: true, signal() {} }) };
  if (request === "expo-speech") return { stop: async () => {}, speak() {} };
  return originalLoad.call(this, request, parent, isMain);
};
const { createPlayer, emptySave, emptyRun } = require("../src/game/model.ts");
const { missions } = require("../src/game/content.ts");
const { ExplorerProvider } = require("../src/components/ExplorerProvider.tsx");
function render(file, route, id = "a") {
  path = route; params = id ? { id } : {};
  const Page = require(`../src/app/${file}.tsx`).default;
  return renderToStaticMarkup(React.createElement(ExplorerProvider, null, React.createElement(Page)));
}
function reset() {
  save = emptySave(); save.players = [createPlayer("Lake’lynn", "a"), createPlayer("Aubrey", "b")];
}

test("all five mobile destinations render at narrow phone, phone and tablet widths", () => {
  reset();
  for (width of [320, 390, 768]) for (const [file, route] of [["journey", "/journey"], ["explore", "/explore"], ["play", "/play"], ["sanctuary", "/sanctuary"], ["family", "/family"]]) {
    const html = render(file, route);
    assert.match(html, /HolaVerse/);
    assert.equal((html.match(/role="tab"/g) ?? []).length, 5, `${route}, ${width}`);
    assert.equal((html.match(/aria-selected="true"/g) ?? []).length, 1, `${route}: one current tab`);
    for (const label of ["Home", "Explore", "Practice", "Pets", "Family"]) assert.ok(html.includes(`aria-label="${label}"`));
  }
});

test("home reads real explorer data, resumes the next chapter and offers review at a mastery gate", () => {
  reset(); width = 390;
  let html = render("journey", "/journey");
  assert.match(html, /A friend at the dock/);
  assert.match(html, /0 shells/);
  assert.doesNotMatch(html, /85 shells|24 words|Sample progress/);
  html = render("journey", "/journey", "b");
  assert.match(html, /Hola, Aubrey/);
  assert.doesNotMatch(html, /Hola, Lake/);
  for (const m of missions.filter((m) => m.difficulty === "beginner")) save.players[1].runs[m.id] = { ...emptyRun(), completed: true };
  assert.match(render("journey", "/journey", "b"), /Follow the memory trail/);
});

test("empty and invalid explorers have a recovery path instead of another child’s tabs", () => {
  reset();
  assert.match(render("journey", "/journey", "unknown"), /Choose an explorer/);
  assert.doesNotMatch(render("journey", "/journey", "unknown"), /role="tab"/);
  save.players = [];
  assert.match(render("index", "/", undefined), /Create your explorer/);
  assert.match(render("family", "/family", undefined), /Create an explorer/);
  assert.doesNotMatch(render("index", "/", undefined), /role="tab"/);
});

test("rescued pets render compact care controls and lesson screens stay focused", () => {
  reset();
  save.players[0].pets = [{ mission: "market", name: "Mango", bed: "Cozy bed", outfit: "" }];
  const html = render("sanctuary", "/sanctuary");
  for (const text of ["Mango", "Snack time", "Play together", "Cozy rest", "Name &amp; wardrobe", "Learn together"]) assert.ok(html.includes(text), text);
  assert.match(html, /aria-label="market, happy"/);
  const { AppShell } = require("../src/components/AppShell.tsx");
  path = "/mission"; params = { id: "a" };
  const focused = renderToStaticMarkup(React.createElement(ExplorerProvider, null, React.createElement(AppShell, null, "Lesson")));
  assert.match(focused, /Pause adventure/);
  assert.doesNotMatch(focused, /role="tab"/);
});
