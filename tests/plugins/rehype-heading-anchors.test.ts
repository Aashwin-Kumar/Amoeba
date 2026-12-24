import { describe, expect, it } from "vitest";
import { unified } from "unified";
import rehypeParse from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { visit } from "unist-util-visit";
import type { Element, Root } from "hast";
import { rehypeHeadingAnchors } from "../../src/lib/rehype-heading-anchors.ts";

function assignIds() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName === "h2" || node.tagName === "h3" || node.tagName === "h4") {
        node.properties = { ...(node.properties ?? {}), id: "section-id" };
      }
    });
  };
}

describe("rehypeHeadingAnchors", () => {
  it("adds accessible # anchors to h2 and h3 only when enabled", async () => {
    const file = await unified()
      .use(remarkParse)
      .use(remarkRehype)
      .use(assignIds)
      .use(rehypeHeadingAnchors, { enabled: true })
      .use(rehypeParse)
      .process("## Overview\n\n### Details\n\n#### Minor");

    const html = String(file);
    expect(html).toContain('aria-label="Link to section: Overview"');
    expect(html).toContain('aria-label="Link to section: Details"');
    expect(html).not.toContain('aria-label="Link to section: Minor"');
  });

  it("omits anchors when disabled", async () => {
    const file = await unified()
      .use(remarkParse)
      .use(remarkRehype)
      .use(assignIds)
      .use(rehypeHeadingAnchors, { enabled: false })
      .use(rehypeParse)
      .process("## Overview");

    expect(String(file)).not.toContain("heading-anchor");
  });
});
