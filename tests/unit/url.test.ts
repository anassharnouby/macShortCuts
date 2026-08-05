import { describe, it, expect } from "vitest";
import { withBase } from "../../src/lib/url";

describe("withBase (spec 006 FR-004)", () => {
  it("returns the path unchanged when base is root (today's local/test behavior)", () => {
    expect(withBase("/mac/", "/")).toBe("/mac/");
    expect(withBase("/", "/")).toBe("/");
  });

  it("prefixes the path with the base when base is a subpath", () => {
    expect(withBase("/mac/", "/macShortCuts/")).toBe("/macShortCuts/mac/");
    expect(withBase("/", "/macShortCuts/")).toBe("/macShortCuts/");
  });

  it("handles a path without a leading slash", () => {
    expect(withBase("mac/", "/macShortCuts/")).toBe("/macShortCuts/mac/");
  });

  it("handles a base without a trailing slash", () => {
    expect(withBase("/mac/", "/macShortCuts")).toBe("/macShortCuts/mac/");
  });

  it("never produces a double slash at the join point", () => {
    const result = withBase("/mac/", "/macShortCuts/");
    expect(result).not.toContain("//mac");
  });
});
