import { describe, expect, it } from "vitest";
import { getOgTitleLayout, limitOgTags } from "../../src/lib/og.ts";

describe("og card layout helpers", () => {
  it("steps font sizes down for longer titles", () => {
    expect(getOgTitleLayout("Short Title").fontSize).toBe(64);
    expect(
      getOgTitleLayout("A Medium Technical Headline Explaining Static Caching Behavior").fontSize,
    ).toBe(52);
    expect(
      getOgTitleLayout(
        "A Very Long Engineering Post Title That Exceeds Seventy Five Characters And Must Shrink Cleanly",
      ).fontSize,
    ).toBe(42);
  });

  it("clamps extremely long titles to at most 3 lines with ellipsis", () => {
    const layout = getOgTitleLayout(
      "Word ".repeat(40).trim(),
    );
    expect(layout.lines.length).toBeLessThanOrEqual(3);
    expect(layout.lines.at(-1)?.endsWith("…")).toBe(true);
  });

  it("limits and deduplicates up to 3 normalized #slug tags", () => {
    expect(limitOgTags(["Astro", "astro", "Web Perf", "CSS", "HTML"])).toEqual([
      "#astro",
      "#web-perf",
      "#css",
    ]);
  });
});
