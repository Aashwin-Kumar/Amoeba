import type { APIRoute } from "astro";
import { siteConfig } from "../site.config.ts";
import { buildCanonicalUrl } from "../lib/seo.ts";

export const GET: APIRoute = () => {
  const sitemapUrl = buildCanonicalUrl("/sitemap-index.xml", siteConfig.siteUrl);

  const lines = [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${sitemapUrl}`,
    "",
    "# Optional AI crawler controls (verify current crawler names in vendor docs before enabling):",
    "# --- AI search / retrieval crawlers ---",
    "# User-agent: OAI-SearchBot",
    "# Allow: /",
    "# User-agent: PerplexityBot",
    "# Allow: /",
    "# --- Model-training crawlers ---",
    "# User-agent: GPTBot",
    "# Disallow: /",
    "# User-agent: Google-Extended",
    "# Disallow: /",
    "# User-agent: ClaudeBot",
    "# Disallow: /",
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
