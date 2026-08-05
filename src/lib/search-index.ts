import Fuse from "fuse.js";
import type { CategorySearchRecord, SearchIndexRecord } from "./types";

export const SEARCH_THRESHOLD = 0.3;
export const SUGGESTION_THRESHOLD = 0.5;

const FUSE_KEYS = [
  { name: "canonicalName", weight: 0.6 },
  { name: "aliases", weight: 0.4 },
];

const CATEGORY_FUSE_KEYS = [
  { name: "name", weight: 0.7 },
  { name: "description", weight: 0.3 },
];

export function createSearchIndex(records: SearchIndexRecord[]) {
  return new Fuse(records, {
    keys: FUSE_KEYS,
    threshold: SEARCH_THRESHOLD,
    ignoreLocation: true,
    minMatchCharLength: 2,
    isCaseSensitive: false,
  });
}

export function createSuggestionIndex(records: SearchIndexRecord[]) {
  return new Fuse(records, {
    keys: FUSE_KEYS,
    threshold: SUGGESTION_THRESHOLD,
    ignoreLocation: true,
    minMatchCharLength: 2,
    isCaseSensitive: false,
  });
}

/** Matches a query against category name/description (spec FR-003). */
export function createCategorySearchIndex(records: CategorySearchRecord[]) {
  return new Fuse(records, {
    keys: CATEGORY_FUSE_KEYS,
    threshold: SEARCH_THRESHOLD,
    ignoreLocation: true,
    minMatchCharLength: 2,
    isCaseSensitive: false,
  });
}

const SYMBOL_WORDS: Record<string, string[]> = {
  "⌘": ["cmd", "command"],
  "⌥": ["option", "alt"],
  "⇧": ["shift"],
  "⌃": ["control", "ctrl"],
};

/**
 * Lowercase form used as an exact-match key. Collapses spaces and dashes to
 * "+" so "ctrl c", "ctrl-c", and "ctrl+c" all normalize to the same key as
 * the stored "Ctrl+C" combo.
 */
export function normalizeCombo(combo: string): string {
  return combo
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "+")
    .replace(/\+{2,}/g, "+");
}

/**
 * A shortcut typed with words a Windows switcher already knows (e.g. "cmd+c")
 * should exact-match the Mac glyph combo ("⌘+C") without fuzzy scoring — this
 * expands each glyph combo into every symbol/word spelling of itself.
 */
export function comboVariants(combo: string): string[] {
  const base = normalizeCombo(combo);
  let variants = [base];
  for (const [symbol, words] of Object.entries(SYMBOL_WORDS)) {
    if (!base.includes(symbol)) continue;
    const next: string[] = [];
    for (const variant of variants) {
      if (!variant.includes(symbol)) {
        next.push(variant);
        continue;
      }
      for (const word of words) {
        next.push(variant.split(symbol).join(word));
      }
    }
    variants = next;
  }
  return Array.from(new Set(variants));
}

/**
 * Word/glyph variants of only a combo's first key (e.g. "⌘+C" → "cmd",
 * "command"; "Ctrl+Shift+Esc" → "ctrl"). Used to match a bare modifier-name
 * query like "ctrl" against every shortcut that starts with it (spec 004),
 * without fuzzy-scoring full combo strings the way `comboVariants` does for
 * exact-combo queries.
 */
export function firstKeyVariants(combo: string): string[] {
  const firstKey = normalizeCombo(combo).split("+")[0];
  return comboVariants(firstKey);
}
