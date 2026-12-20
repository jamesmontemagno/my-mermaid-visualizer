import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultSettings, themePresets } from "../data/themes.js";
import { buildThemeVariables, contrastRatio, diagramBackground, textColorFor } from "./color.js";
import { filterSavedDiagrams, mergeSettings } from "./storage.js";

test("background modes follow the editor only when requested", () => {
  const settings = { ...defaultSettings, backgroundColor: "#123456" };
  assert.equal(diagramBackground(settings), "#0b1120");
  assert.equal(diagramBackground({ ...settings, uiTheme: "light" }), "#ffffff");
  assert.equal(diagramBackground({ ...settings, backgroundMode: "light" }), "#ffffff");
  assert.equal(diagramBackground({ ...settings, uiTheme: "light", backgroundMode: "dark" }), "#0b1120");
  assert.equal(diagramBackground({ ...settings, backgroundMode: "custom" }), "#123456");
});

test("legacy backgrounds remain custom when loading drafts and diagrams", () => {
  assert.equal(mergeSettings(defaultSettings, {}).backgroundMode, "match");
  const legacy = mergeSettings(defaultSettings, { backgroundColor: "#123456", primaryColor: "#abcdef" });
  assert.equal(legacy.backgroundMode, "custom");
  assert.equal(legacy.backgroundColor, "#123456");
  assert.equal(legacy.primaryColor, "#abcdef");
  assert.equal(mergeSettings(defaultSettings, { backgroundMode: "light", backgroundColor: "#123456" }).backgroundMode, "light");
});

test("WCAG contrast uses relative luminance", () => {
  assert.equal(contrastRatio("#000", "#fff"), 21);
  assert.ok(contrastRatio(textColorFor("#10b981"), "#10b981") >= 4.5);
  assert.ok(contrastRatio(textColorFor("#2563eb"), "#2563eb") >= 4.5);
});

test("built-in palettes meet text and graphics contrast targets", () => {
  for (const preset of themePresets) {
    const settings = { ...defaultSettings, ...preset.settings, backgroundMode: "custom" };
    const colors = buildThemeVariables(settings);
    for (const [a, b, minimum] of [
      [colors.primaryTextColor, colors.primaryColor, 4.5],
      [colors.signalTextColor, colors.background, 4.5],
      [colors.primaryColor, colors.background, 3],
      [colors.nodeBorder, colors.primaryColor, 3],
      [colors.lineColor, colors.background, 3],
    ]) {
      assert.ok(contrastRatio(a, b) >= minimum, `${preset.id}: ${a} / ${b}`);
    }
  }
});

test("library search matches names and source without changing the saved list", () => {
  const diagrams = [
    { name: "Architecture", source: "flowchart TD\n  A --> B" },
    { name: "Login", source: "sequenceDiagram\n  Alice->>Bob: Hello" },
  ];
  assert.deepEqual(filterSavedDiagrams(diagrams, " ARCH "), [diagrams[0]]);
  assert.deepEqual(filterSavedDiagrams(diagrams, "alice"), [diagrams[1]]);
  assert.deepEqual(filterSavedDiagrams(diagrams, "missing"), []);
  assert.deepEqual(filterSavedDiagrams(diagrams, "  "), diagrams);
  assert.equal(diagrams.length, 2);
});
