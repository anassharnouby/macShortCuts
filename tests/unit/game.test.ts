import { describe, it, expect } from "vitest";
import {
  SAFE_SHORTCUT_IDS,
  getGameQuestions,
  pickRandomQuestion,
  comboFromKeyEvent,
  isCorrectAnswer,
} from "../../src/lib/game";

describe("SAFE_SHORTCUT_IDS (research.md §1)", () => {
  it("contains exactly the 14 documented safe shortcuts", () => {
    const expected = [
      "copy",
      "cut",
      "paste",
      "undo",
      "redo",
      "select-all",
      "find",
      "save-as",
      "bold",
      "italic",
      "paste-match-style",
      "get-info",
      "move-to-trash",
      "empty-trash",
    ];
    expect([...SAFE_SHORTCUT_IDS].sort()).toEqual([...expected].sort());
  });

  it("excludes OS-level, browser-reserved, and disruptive-if-leaked shortcuts", () => {
    const excluded = [
      "switch-apps",
      "show-all-windows",
      "show-desktop",
      "system-search",
      "lock-screen",
      "force-quit",
      "emoji-picker",
      "quit-app",
      "close-window",
      "open-file-manager",
      "duplicate",
      "new-folder",
      "open-settings",
      "underline",
      "save",
      "print",
      "minimize-window",
      "hide-app",
      "screenshot-selection",
      "screenshot-fullscreen",
      "screen-recording",
      "invert-colors",
      "contrast",
    ];
    for (const id of excluded) {
      expect(SAFE_SHORTCUT_IDS).not.toContain(id);
    }
  });
});

describe("getGameQuestions", () => {
  it("returns one question per safe shortcut, with Mac and Windows combos", () => {
    const questions = getGameQuestions();
    expect(questions).toHaveLength(SAFE_SHORTCUT_IDS.length);
    const copy = questions.find((q) => q.canonicalId === "copy");
    expect(copy?.macCombo).toBe("⌘+C");
    expect(copy?.windowsCombo).toBe("Ctrl+C");
  });
});

describe("pickRandomQuestion", () => {
  it("never returns the excluded question when more than one is available", () => {
    const questions = getGameQuestions();
    const first = pickRandomQuestion(questions);
    for (let i = 0; i < 25; i++) {
      const next = pickRandomQuestion(questions, first.canonicalId);
      expect(next.canonicalId).not.toBe(first.canonicalId);
    }
  });
});

describe("comboFromKeyEvent", () => {
  it("converts a Meta+C press into the canonical Mac combo format", () => {
    const combo = comboFromKeyEvent({
      key: "c",
      ctrlKey: false,
      altKey: false,
      shiftKey: false,
      metaKey: true,
    });
    expect(combo).toBe("⌘+C");
  });

  it("orders multiple modifiers to match the catalog convention (⌃ ⌥ ⇧ ⌘)", () => {
    const combo = comboFromKeyEvent({
      key: "Z",
      ctrlKey: false,
      altKey: false,
      shiftKey: true,
      metaKey: true,
    });
    expect(combo).toBe("⇧+⌘+Z");
  });

  it("maps Backspace to the ⌫ glyph", () => {
    const combo = comboFromKeyEvent({
      key: "Backspace",
      ctrlKey: false,
      altKey: false,
      shiftKey: false,
      metaKey: true,
    });
    expect(combo).toBe("⌘+⌫");
  });

  it("ignores a keydown for a modifier key pressed alone", () => {
    const combo = comboFromKeyEvent({
      key: "Meta",
      ctrlKey: false,
      altKey: false,
      shiftKey: false,
      metaKey: true,
    });
    expect(combo).toBeNull();
  });
});

describe("isCorrectAnswer", () => {
  const question = getGameQuestions().find((q) => q.canonicalId === "copy")!;

  it("matches the exact expected combo", () => {
    expect(isCorrectAnswer("⌘+C", question)).toBe(true);
  });

  it("rejects a null (modifier-only) combo", () => {
    expect(isCorrectAnswer(null, question)).toBe(false);
  });

  it("does not fuzzy-match a near-miss combo", () => {
    expect(isCorrectAnswer("⌘+X", question)).toBe(false);
  });
});
