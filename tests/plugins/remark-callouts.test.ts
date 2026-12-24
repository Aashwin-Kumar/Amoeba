import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { remarkCallouts } from "../../src/lib/remark-callouts.ts";

async function renderMarkdown(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkCallouts)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(md);
  return String(file);
}

describe("remarkCallouts", () => {
  it("renders standard callout types as semantic aside elements", async () => {
    const html = await renderMarkdown("> [!WARNING]\n> Watch cache headers closely.");
    expect(html).toContain('<aside class="callout callout-warning" aria-label="WARNING">');
    expect(html).toContain("Watch cache headers closely.");
    expect(html).toContain('aria-hidden="true"');
  });

  it("supports custom titles", async () => {
    const html = await renderMarkdown("> [!TIP] Measure First\n> Profile before optimizing.");
    expect(html).toContain('class="callout callout-tip"');
    expect(html).toContain('aria-label="Measure First"');
    expect(html).toContain(">Measure First<");
  });

  it("supports Obsidian foldable + and - markers using details/summary", async () => {
    const closedHtml = await renderMarkdown("> [!NOTE]- Hidden Details\n> Expanded on click.");
    expect(closedHtml).toContain('<details class="callout callout-note">');
    expect(closedHtml).not.toContain(" open");
    expect(closedHtml).toContain('<summary class="callout-title">');

    const openHtml = await renderMarkdown("> [!IMPORTANT]+ Open By Default\n> Visible now.");
    expect(openHtml).toContain('<details class="callout callout-important" open>');
  });

  it("falls back to note styling for unknown callout types", async () => {
    const html = await renderMarkdown("> [!custom]\n> Preserved text.");
    expect(html).toContain('class="callout callout-note"');
    expect(html).toContain(">CUSTOM<");
    expect(html).toContain("Preserved text.");
  });

  it("preserves nested lists and code blocks and leaves normal blockquotes untouched", async () => {
    const nested = await renderMarkdown(
      "> [!NOTE]\n> First line.\n>\n> - Item one\n> - Item two\n>\n> ```ts\n> const x = 1;\n> ```",
    );
    expect(nested).toContain("<ul>");
    expect(nested).toContain("Item one");
    expect(nested).toContain("<pre>");

    const plain = await renderMarkdown("> Plain quoted sentence.");
    expect(plain).toContain("<blockquote>");
    expect(plain).not.toContain("callout");
  });
});
