import { describe, expect, it } from "vitest";
import { exportPostToMarkdown } from "../../src/lib/markdown-export.ts";

describe("exportPostToMarkdown", () => {
  it("emits a clean metadata header and strips frontmatter, MDX imports, comments, and JSX", () => {
    const body = [
      "---",
      "title: Ignored",
      "draft: false",
      "---",
      "import Chart from '../../components/Chart.astro';",
      "import {",
      "  HelperA,",
      "  HelperB,",
      "} from '../../lib/helpers.ts';",
      "export const demoFlag = true;",
      "<!-- hidden comment -->",
      "<Chart data={demoFlag} />",
      "Read more in [the archive](/posts) or visit <https://example.com/docs>.",
      "![Diagram](/images/diagram.png)",
    ].join("\n");

    const result = exportPostToMarkdown({
      title: "Sample Export",
      pubDate: new Date("2026-11-15T00:00:00.000Z"),
      updatedDate: new Date("2026-12-01T00:00:00.000Z"),
      canonicalUrl: "https://example.com/posts/sample-export",
      tags: ["astro", "seo"],
      body,
      siteUrl: "https://example.com",
    });

    expect(result).toContain("# Sample Export");
    expect(result).toContain("Published: 2026-11-15");
    expect(result).toContain("Updated: 2026-12-01");
    expect(result).toContain("Canonical: https://example.com/posts/sample-export");
    expect(result).toContain("Tags: astro, seo");
    expect(result).not.toContain("Ignored");
    expect(result).not.toContain("import Chart");
    expect(result).not.toContain("HelperA");
    expect(result).not.toContain("export const demoFlag");
    expect(result).not.toContain("hidden comment");
    expect(result).not.toContain("<Chart");
    expect(result).toContain("<https://example.com/docs>");
    expect(result).toContain("[the archive](https://example.com/posts)");
    expect(result).toContain("![Diagram](https://example.com/images/diagram.png)");
  });

  it("converts callouts to plain blockquotes without touching fenced code blocks", () => {
    const body = [
      "> [!TIP]- Custom Advice",
      "> Keep things simple.",
      "",
      "> [!WARNING]",
      "> Check headers.",
      "",
      "```tsx",
      "import React from 'react';",
      "> [!NOTE]",
      "<CustomWidget />",
      "export default function App() { return null; }",
      "```",
      "",
      "~~~md",
      "import stays = 'yes';",
      "~~~",
    ].join("\n");

    const result = exportPostToMarkdown({
      title: "Fences Test",
      pubDate: new Date("2026-11-15T00:00:00.000Z"),
      canonicalUrl: "https://example.com/posts/fences-test",
      tags: [],
      body,
      siteUrl: "https://example.com",
    });

    expect(result).toContain("> **Custom Advice:**\n> Keep things simple.");
    expect(result).toContain("> **Warning:**\n> Check headers.");
    expect(result).toContain("import React from 'react';");
    expect(result).toContain("<CustomWidget />");
    expect(result).toContain("export default function App()");
    expect(result).toContain("import stays = 'yes';");
  });

  it("strips multi-line JSX tags while preserving JSX syntax inside inline code spans", () => {
    const body = [
      "<figure>",
      "  <Image",
      "    src={gridDiagram}",
      '    alt="Architecture diagram"',
      '    loading="eager"',
      "  />",
      "  <figcaption>Figure 1: Diagram caption.</figcaption>",
      "</figure>",
      "",
      "| Strategy | Note |",
      "|---|---|",
      "| `astro:assets` `<Image />` | Automatic |",
    ].join("\n");

    const result = exportPostToMarkdown({
      title: "Multiline JSX",
      pubDate: new Date("2026-11-18T00:00:00.000Z"),
      canonicalUrl: "https://example.com/posts/multiline-jsx",
      tags: ["astro"],
      body,
      siteUrl: "https://example.com",
    });

    expect(result).toContain("---\n\n<figure>");
    expect(result).not.toContain("src={gridDiagram}");
    expect(result).not.toContain('loading="eager"');
    expect(result).toContain("Figure 1: Diagram caption.");
    expect(result).toContain("`<Image />`");
  });
});
