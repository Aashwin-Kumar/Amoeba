import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import tailwindcss from "@tailwindcss/vite";
import expressiveCode from "astro-expressive-code";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { rehypeHeadingAnchors } from "./src/lib/rehype-heading-anchors.ts";
import { rehypeTableWrap } from "./src/lib/rehype-table-wrap.ts";
import { remarkCallouts } from "./src/lib/remark-callouts.ts";
import { remarkCurrencyMath } from "./src/lib/remark-currency-math.ts";
import { remarkMermaid } from "./src/lib/remark-mermaid.ts";
import { normalizePath } from "./src/lib/seo.ts";
import { buildSitemapMetadata } from "./src/lib/sitemap-meta.ts";
import { siteConfig } from "./src/site.config.ts";

const sitemapMeta = buildSitemapMetadata(siteConfig);

const brutalistCopyLabelPlugin = {
  name: "brutalist-copy-label",
  hooks: {
    postprocessRenderedBlockGroup({ renderedGroupContents }) {
      const walk = (node) => {
        if (!node || typeof node !== "object") return;
        if (node.type === "element" && node.tagName === "button" && node.properties) {
          if ("dataCopied" in node.properties) {
            node.properties.dataCopied = "COPIED";
            node.properties.title = "Copy code";
          } else if ("data-copied" in node.properties) {
            node.properties["data-copied"] = "COPIED";
            node.properties.title = "Copy code";
          }
        }
        if (Array.isArray(node.children)) {
          for (const child of node.children) walk(child);
        }
      };
      for (const item of renderedGroupContents) {
        walk(item.renderedBlockAst);
      }
    },
  },
};

export default defineConfig({
  site: siteConfig.siteUrl,
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
  },
  integrations: [
    // Register Expressive Code BEFORE @astrojs/mdx so MDX code fences are transformed properly.
    expressiveCode({
      themes: ["github-light"],
      plugins: [pluginCollapsibleSections(), brutalistCopyLabelPlugin],
      styleOverrides: {
        borderRadius: "0px",
        borderWidth: "1px",
        borderColor: "#ccc7bc",
        codeBackground: "#eae6df",
        codeForeground: "#1f1e1c",
        codeFontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, monospace',
        codeFontSize: "0.875rem",
        codeLineHeight: "1.6",
        uiFontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, monospace',
        frames: {
          frameBoxShadowCssValue: "none",
          editorBackground: "#eae6df",
          editorTabBarBackground: "#e2ddd4",
          editorActiveTabBackground: "#eae6df",
          editorActiveTabForeground: "#1f1e1c",
          editorActiveTabIndicatorTopColor: "#ff1a10",
          editorTabBarBorderBottomColor: "#ccc7bc",
          terminalBackground: "#eae6df",
          terminalTitlebarBackground: "#e2ddd4",
          terminalTitlebarForeground: "#1f1e1c",
          terminalTitlebarDotsForeground: "#52504a",
          terminalTitlebarBorderBottomColor: "#ccc7bc",
          inlineButtonBackground: "#f5f3ee",
          inlineButtonForeground: "#1f1e1c",
          inlineButtonBorder: "#1f1e1c",
          tooltipSuccessBackground: "#1f1e1c",
          tooltipSuccessForeground: "#ffffff",
        },
        textMarkers: {
          markBackground: "rgb(185 28 28 / 0.08)",
          markBorderColor: "#b91c1c",
          insBackground: "rgb(45 90 61 / 0.12)",
          insBorderColor: "#2d5a3d",
          insDiffIndicatorColor: "#2d5a3d",
          delBackground: "rgb(185 28 28 / 0.12)",
          delBorderColor: "#b91c1c",
          delDiffIndicatorColor: "#b91c1c",
        },
        collapsibleSections: {
          closedBackgroundColor: "#e2ddd4",
          closedTextColor: "#1f1e1c",
          closedBorderColor: "#ccc7bc",
          openBorderColor: "#ccc7bc",
        },
      },
    }),
    mdx(),
    sitemap({
      filter: (page) => {
        const parsed = new URL(page);
        const normalized = new URL(normalizePath(parsed.pathname), parsed.origin).toString();
        return !sitemapMeta.excludedUrls.has(normalized);
      },
      serialize: (item) => {
        const parsed = new URL(item.url);
        const normalized = new URL(normalizePath(parsed.pathname), parsed.origin).toString();
        const lastmod = sitemapMeta.lastmodByUrl.get(normalized);
        return {
          url: normalized,
          ...(lastmod ? { lastmod } : {}),
        };
      },
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMermaid, remarkCallouts, remarkMath, remarkCurrencyMath],
      rehypePlugins: [
        rehypeKatex,
        rehypeTableWrap,
        rehypeHeadingIds,
        [rehypeHeadingAnchors, { enabled: siteConfig.features.enableHeadingAnchors }],
      ],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
