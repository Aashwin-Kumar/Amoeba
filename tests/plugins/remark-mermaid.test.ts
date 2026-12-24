import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { remarkMermaid } from "../../src/lib/remark-mermaid.ts";

async function renderMarkdown(md: string, path = "src/content/posts/demo.md"): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkMermaid)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process({ value: md, path });
  return String(file);
}

describe("remarkMermaid", () => {
  it("renders valid Mermaid diagrams as inline Brutalist SVG with rx=0 and ry=0", async () => {
    const html = await renderMarkdown("```mermaid\ngraph LR\n  A[Request] --> B[Cache]\n```");
    expect(html).toContain('class="mermaid-figure"');
    expect(html).toContain('class="mermaid-scroll"');
    expect(html).toContain("<svg");
    expect(html).toContain('data-no-lightbox="true"');
    expect(html).not.toMatch(/<rect[^>]*\srx="[1-9]/);
    expect(html).not.toMatch(/<rect[^>]*\sry="[1-9]/);
  });

  it("throws loudly naming the offending file path on invalid Mermaid syntax", async () => {
    await expect(
      renderMarkdown("```mermaid\nnot a valid diagram @@@\n```", "src/content/posts/bad.md"),
    ).rejects.toThrow(/src\/content\/posts\/bad\.md/);
  });
});
