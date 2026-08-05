import { describe, it, expect } from "vitest";
import Ajv2020 from "ajv/dist/2020.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const contractsDir = path.resolve(
  here,
  "../../specs/001-mac-windows-shortcut-lookup/contracts",
);
const dataDir = path.resolve(here, "../../src/data");

function loadJson(p: string) {
  return JSON.parse(readFileSync(p, "utf-8"));
}

const shortcutSchema = loadJson(
  path.join(contractsDir, "shortcut-entry.schema.json"),
);
const categorySchema = loadJson(path.join(contractsDir, "category.schema.json"));

const categories = loadJson(path.join(dataDir, "categories.json"));
const macEntries = loadJson(path.join(dataDir, "mac-shortcuts.json"));
const windowsEntries = loadJson(path.join(dataDir, "windows-shortcuts.json"));

const ajv = new Ajv2020({ allErrors: true, strict: true });
const validateShortcut = ajv.compile(shortcutSchema);
const validateCategory = ajv.compile(categorySchema);

describe("categories.json", () => {
  it("every category conforms to category.schema.json", () => {
    for (const category of categories) {
      const valid = validateCategory(category);
      expect(valid, JSON.stringify(validateCategory.errors)).toBe(true);
    }
  });

  it("has unique ids", () => {
    const ids = categories.map((c: { id: string }) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each([
  ["mac-shortcuts.json", macEntries],
  ["windows-shortcuts.json", windowsEntries],
])("%s", (_name, entries) => {
  it("every entry conforms to shortcut-entry.schema.json", () => {
    for (const entry of entries as Array<{ canonicalId: string }>) {
      const valid = validateShortcut(entry);
      expect(valid, `${entry.canonicalId}: ${JSON.stringify(validateShortcut.errors)}`).toBe(
        true,
      );
    }
  });

  it("has unique canonicalId values", () => {
    const ids = (entries as Array<{ canonicalId: string }>).map((e) => e.canonicalId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every entry's category exists in categories.json", () => {
    const categoryIds = new Set(categories.map((c: { id: string }) => c.id));
    for (const entry of entries as Array<{ category: string }>) {
      expect(categoryIds.has(entry.category)).toBe(true);
    }
  });
});

describe("cross-repository linkage (Constitution Principle II)", () => {
  it("every canonicalId in one repository exists in the other repository", () => {
    const macIds = new Set(macEntries.map((e: { canonicalId: string }) => e.canonicalId));
    const windowsIds = new Set(
      windowsEntries.map((e: { canonicalId: string }) => e.canonicalId),
    );
    for (const id of macIds) {
      expect(windowsIds.has(id), `${id} missing from windows-shortcuts.json`).toBe(true);
    }
    for (const id of windowsIds) {
      expect(macIds.has(id), `${id} missing from mac-shortcuts.json`).toBe(true);
    }
  });

  it("canonicalName matches across platforms for the same canonicalId", () => {
    const macById = new Map(
      macEntries.map((e: { canonicalId: string; canonicalName: string }) => [
        e.canonicalId,
        e,
      ]),
    );
    for (const winEntry of windowsEntries as Array<{
      canonicalId: string;
      canonicalName: string;
    }>) {
      const macEntry = macById.get(winEntry.canonicalId) as
        | { canonicalName: string }
        | undefined;
      if (macEntry) {
        expect(winEntry.canonicalName).toBe(macEntry.canonicalName);
      }
    }
  });
});

describe("schema regression fixtures (Constitution Principle II)", () => {
  it("rejects an entry missing both shortcuts and noEquivalent", () => {
    const invalid = {
      canonicalId: "broken-entry",
      canonicalName: "Broken Entry",
      category: "text-editing",
      platform: "mac",
      osVersions: ["macOS 13 Ventura and later"],
      aliases: [],
    };
    expect(validateShortcut(invalid)).toBe(false);
  });

  it("rejects noEquivalent:true entries that still list shortcuts", () => {
    const invalid = {
      canonicalId: "broken-entry-2",
      canonicalName: "Broken Entry 2",
      category: "text-editing",
      platform: "windows",
      shortcuts: ["Ctrl+X"],
      noEquivalent: true,
      osVersions: ["Windows 11"],
      aliases: [],
    };
    expect(validateShortcut(invalid)).toBe(false);
  });

  it("rejects noEquivalent:false entries with an empty shortcuts array", () => {
    const invalid = {
      canonicalId: "broken-entry-3",
      canonicalName: "Broken Entry 3",
      category: "text-editing",
      platform: "mac",
      shortcuts: [],
      noEquivalent: false,
      osVersions: ["macOS 13 Ventura and later"],
      aliases: [],
    };
    expect(validateShortcut(invalid)).toBe(false);
  });
});
