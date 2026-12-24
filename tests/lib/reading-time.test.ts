import { describe, expect, it } from "vitest";
import { estimateReadingTime, formatReadingTime } from "../../src/lib/reading-time.ts";

describe("reading-time estimator", () => {
  it("floors empty or short input to 1 minute", () => {
    expect(estimateReadingTime("")).toEqual({ minutes: 1, wordCount: 0, codeBlocks: 0 });
    expect(estimateReadingTime("Short technical note.")).toEqual({
      minutes: 1,
      wordCount: 3,
      codeBlocks: 0,
    });
    expect(formatReadingTime(0)).toBe("1 min read");
  });

  it("strips frontmatter, MDX imports/exports, and HTML comments", () => {
    const doc = [
      "---",
      "title: Ignored Title Words Here",
      "description: Ignored Description Words",
      "---",
      "import Diagram from './Diagram.astro';",
      "export const count = 42;",
      "<!-- hidden comment words that must not count -->",
      "<!--",
      "  multi-line hidden comment",
      "-->",
      "Visible prose sentence with [linked text](https://example.com/a/b).",
    ].join("\n");

    const result = estimateReadingTime(doc);
    expect(result.wordCount).toBe(6);
    expect(result.codeBlocks).toBe(0);
    expect(result.minutes).toBe(1);
  });

  it("counts fenced backtick and tilde code blocks separately from prose words", () => {
    const prose = Array.from({ length: 200 }, (_, i) => `word${i}`).join(" ");
    const doc = [
      prose,
      "",
      "```ts",
      "import { something } from 'pkg';",
      "// this should stay inside the code block",
      "const value = 123;",
      "```",
      "",
      "~~~bash",
      "echo 'hello world'",
      "~~~",
    ].join("\n");

    const result = estimateReadingTime(doc);
    expect(result.wordCount).toBe(200);
    expect(result.codeBlocks).toBe(2);
    // 200/200 + (2 * 8)/60 = 1.266... -> ceil = 2
    expect(result.minutes).toBe(2);
  });

  it("does not count fence-like comments inside an open tilde block", () => {
    const doc = ["~~~md", "```js", "const a = 1;", "```", "~~~", "One two three."].join("\n");
    const result = estimateReadingTime(doc);
    expect(result.codeBlocks).toBe(1);
    expect(result.wordCount).toBe(3);
  });
});
