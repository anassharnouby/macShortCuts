import { describe, it, expect } from "vitest";
import { normalizeCombo, comboVariants, firstKeyVariants } from "../../src/lib/search-index";

describe("normalizeCombo separator equivalence (FR-001/FR-002)", () => {
  it("treats spaces, dashes, and plus signs as equivalent separators", () => {
    expect(normalizeCombo("win l")).toBe("win+l");
    expect(normalizeCombo("win-l")).toBe("win+l");
    expect(normalizeCombo("win+l")).toBe("win+l");
    expect(normalizeCombo("Win L")).toBe("win+l");
  });

  it("collapses repeated or mixed whitespace/separators to a single +", () => {
    expect(normalizeCombo("win   l")).toBe("win+l");
    expect(normalizeCombo("win - l")).toBe("win+l");
    expect(normalizeCombo("  win l  ")).toBe("win+l");
  });
});

describe("comboVariants covers space-separated queries against glyph combos", () => {
  it("generates a space-normalizable variant for a Mac glyph combo", () => {
    const variants = comboVariants("⌃+⌘+Q");
    // A user typing "control cmd q" (spaces) should hit one of these variants
    // once their own query is passed through normalizeCombo.
    expect(variants).toContain(normalizeCombo("control+cmd+q"));
  });
});

describe("firstKeyVariants (spec 004: modifier-key prefix search)", () => {
  it("returns word/glyph variants of only the combo's first key", () => {
    const variants = firstKeyVariants("⌘+C");
    expect(variants).toContain("cmd");
    expect(variants).toContain("command");
    expect(variants).not.toContain("c");
  });

  it("handles a plain-word Windows combo", () => {
    expect(firstKeyVariants("Ctrl+Shift+Esc")).toContain("ctrl");
  });

  it("handles a Mac Control-key combo via its ctrl/control synonyms", () => {
    const variants = firstKeyVariants("⌃+⌘+Q");
    expect(variants).toContain("control");
    expect(variants).toContain("ctrl");
  });

  it("returns the whole normalized token for a single-key combo with no modifier", () => {
    expect(firstKeyVariants("Delete")).toContain("delete");
  });
});
