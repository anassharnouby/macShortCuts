export type Platform = "mac" | "windows";
export type Tier = "common" | "advanced";

export interface ShortcutEntryData {
  canonicalId: string;
  canonicalName: string;
  category: string;
  platform: Platform;
  shortcuts: string[];
  noEquivalent: boolean;
  osVersions: string[];
  aliases: string[];
  tier: Tier;
}

export interface CategoryData {
  id: string;
  name: string;
  description?: string;
}

export interface PairedShortcut {
  canonicalId: string;
  canonicalName: string;
  category: string;
  tier: Tier;
  mac: ShortcutEntryData;
  windows: ShortcutEntryData;
}

export interface SearchIndexRecord {
  canonicalId: string;
  canonicalName: string;
  category: string;
  aliases: string[];
}

export interface CategorySearchRecord {
  id: string;
  name: string;
  description: string;
}
