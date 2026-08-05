import { getAllPaired } from "./repository";
import type { PairedShortcut } from "./types";

export interface GameQuestion {
  canonicalId: string;
  canonicalName: string;
  macCombo: string;
  windowsCombo: string | null;
}

/**
 * Shortcuts safe to test via a real physical keypress in a browser tab —
 * reliably capturable and harmless even if `preventDefault()` fails.
 * Everything else in the catalog is either OS-level (a webpage never sees
 * the keydown at all), deliberately unblockable by the browser, or would
 * have a real disruptive effect if it leaked through. See research.md §1
 * for the full classification of every excluded shortcut.
 */
export const SAFE_SHORTCUT_IDS = [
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
] as const;

function toGameQuestion(entry: PairedShortcut): GameQuestion {
  return {
    canonicalId: entry.canonicalId,
    canonicalName: entry.canonicalName,
    macCombo: entry.mac.shortcuts[0],
    windowsCombo: entry.windows.noEquivalent ? null : (entry.windows.shortcuts[0] ?? null),
  };
}

/** The full, filtered question pool — one entry per safe shortcut. */
export function getGameQuestions(): GameQuestion[] {
  const safeIds = new Set<string>(SAFE_SHORTCUT_IDS);
  return getAllPaired()
    .filter((entry) => safeIds.has(entry.canonicalId))
    .map(toGameQuestion);
}

/** Picks a random question, avoiding an immediate repeat when possible. */
export function pickRandomQuestion(pool: GameQuestion[], excludeId?: string): GameQuestion {
  const candidates =
    pool.length > 1 && excludeId ? pool.filter((q) => q.canonicalId !== excludeId) : pool;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}

export interface KeyEventLike {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

const MODIFIER_KEYS = new Set(["Control", "Alt", "Shift", "Meta"]);

const KEY_DISPLAY: Record<string, string> = {
  Backspace: "⌫",
  Delete: "⌫",
};

/**
 * Converts a keydown event's modifier flags + key into the catalog's
 * canonical combo format (e.g. "⇧+⌘+Z"), in the same fixed modifier order
 * already used in the data (⌃ then ⌥ then ⇧ then ⌘) — see research.md §2.
 * Returns null for a keydown on a modifier key pressed alone, since a combo
 * isn't complete until its non-modifier key is pressed.
 */
export function comboFromKeyEvent(event: KeyEventLike): string | null {
  if (MODIFIER_KEYS.has(event.key)) return null;

  const modifiers: string[] = [];
  if (event.ctrlKey) modifiers.push("⌃");
  if (event.altKey) modifiers.push("⌥");
  if (event.shiftKey) modifiers.push("⇧");
  if (event.metaKey) modifiers.push("⌘");

  const mainKey = KEY_DISPLAY[event.key] ?? (event.key.length === 1 ? event.key.toUpperCase() : event.key);

  return [...modifiers, mainKey].join("+");
}

/** Exact match only — the game tests real muscle memory, not fuzzy intent. */
export function isCorrectAnswer(pressedCombo: string | null, question: GameQuestion): boolean {
  return pressedCombo !== null && pressedCombo === question.macCombo;
}
