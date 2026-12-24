import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import { remarkCurrencyMath } from "../../src/lib/remark-currency-math.ts";

async function renderMarkdown(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkCurrencyMath)
    .use(remarkRehype)
    .use(rehypeKatex)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

describe("math and currency safety", () => {
  it("renders inline and display KaTeX math", async () => {
    const html = await renderMarkdown("Complexity is $O(n \\log n)$.\n\n$$\nE = mc^2\n$$");
    expect(html).toContain("katex");
    expect(html).toContain("katex-display");
  });

  it("keeps currency amounts as plain text instead of parsing them as inline math", async () => {
    const html = await renderMarkdown("The budget is between $50 and $100 per month.");
    expect(html).not.toContain("class=\"katex\"");
    expect(html).toContain("$50 and $100");
  });
});
