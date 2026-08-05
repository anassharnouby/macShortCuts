import categoriesData from "../data/categories.json";
import macData from "../data/mac-shortcuts.json";
import windowsData from "../data/windows-shortcuts.json";
import type { CategoryData, PairedShortcut, ShortcutEntryData } from "./types";

const categories = categoriesData as CategoryData[];
const macEntries = macData as ShortcutEntryData[];
const windowsEntries = windowsData as ShortcutEntryData[];

const macById = new Map(macEntries.map((entry) => [entry.canonicalId, entry]));
const windowsById = new Map(windowsEntries.map((entry) => [entry.canonicalId, entry]));

const pairedShortcuts: PairedShortcut[] = macEntries.map((mac) => {
  const windows = windowsById.get(mac.canonicalId);
  if (!windows) {
    throw new Error(
      `Data integrity error: "${mac.canonicalId}" exists in mac-shortcuts.json but not in windows-shortcuts.json`,
    );
  }
  return {
    canonicalId: mac.canonicalId,
    canonicalName: mac.canonicalName,
    category: mac.category,
    tier: mac.tier,
    mac,
    windows,
  };
});

for (const winId of windowsById.keys()) {
  if (!macById.has(winId)) {
    throw new Error(
      `Data integrity error: "${winId}" exists in windows-shortcuts.json but not in mac-shortcuts.json`,
    );
  }
}

export function getAllCategories(): CategoryData[] {
  return categories;
}

export function getCategory(id: string): CategoryData | undefined {
  return categories.find((c) => c.id === id);
}

export function getAllPaired(): PairedShortcut[] {
  return pairedShortcuts;
}

export function getPairedByCategory(categoryId: string): PairedShortcut[] {
  return pairedShortcuts.filter((entry) => entry.category === categoryId);
}

export function getPaired(canonicalId: string): PairedShortcut | undefined {
  return pairedShortcuts.find((entry) => entry.canonicalId === canonicalId);
}
