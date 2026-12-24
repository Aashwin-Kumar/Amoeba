import fs from "node:fs";
import path from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import type { SiteConfig } from "./config.ts";
import { getModifiedDate, toIsoUtc } from "./posts.ts";
import { buildCanonicalUrl } from "./seo.ts";
import { slugifyTag } from "./taxonomy.ts";

export interface SitemapMetadata {
  lastmodByUrl: Map<string, string>;
  excludedUrls: Set<string>;
}

/**
 * Scans `src/content/posts` frontmatter at config time so `@astrojs/sitemap`
 * can emit accurate UTC `lastmod` dates and filter out `noindex` sparse tag pages.
 */
export function buildSitemapMetadata(config: SiteConfig): SitemapMetadata {
  const postsDir = path.join(process.cwd(), "src/content/posts");
  const lastmodByUrl = new Map<string, string>();
  const excludedUrls = new Set<string>();
  const tagCounts = new Map<string, number>();

  excludedUrls.add(buildCanonicalUrl("/404", config.siteUrl));

  if (!fs.existsSync(postsDir)) {
    return { lastmodByUrl, excludedUrls };
  }

  const walk = (dir: string): string[] => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...walk(full));
      } else if (/\.(md|mdx)$/i.test(entry.name)) {
        files.push(full);
      }
    }
    return files;
  };

  for (const filePath of walk(postsDir)) {
    const raw = fs.readFileSync(filePath, "utf8");
    const { frontmatter } = parseFrontmatter(raw);
    if (frontmatter.draft === true) continue;

    const rel = path.relative(postsDir, filePath).replace(/\\/g, "/");
    const slug = rel.replace(/\.(md|mdx)$/i, "").toLowerCase();
    const pubDateRaw = frontmatter.pubDate;
    const updatedDateRaw = frontmatter.updatedDate;

    if (pubDateRaw) {
      const pubDate = new Date(String(pubDateRaw));
      const updatedDate = updatedDateRaw ? new Date(String(updatedDateRaw)) : undefined;
      if (!Number.isNaN(pubDate.getTime())) {
        const mod =
          updatedDate && !Number.isNaN(updatedDate.getTime())
            ? getModifiedDate(pubDate, updatedDate)
            : pubDate;
        lastmodByUrl.set(buildCanonicalUrl(`/posts/${slug}`, config.siteUrl), toIsoUtc(mod));
      }
    }

    if (Array.isArray(frontmatter.tags)) {
      const seen = new Set<string>();
      for (const t of frontmatter.tags) {
        const tagSlug = slugifyTag(String(t));
        if (!tagSlug || seen.has(tagSlug)) continue;
        seen.add(tagSlug);
        tagCounts.set(tagSlug, (tagCounts.get(tagSlug) ?? 0) + 1);
      }
    }
  }

  for (const [tagSlug, count] of tagCounts) {
    if (count < config.tagNoindexMinPosts) {
      excludedUrls.add(buildCanonicalUrl(`/tags/${tagSlug}`, config.siteUrl));
    }
  }

  return { lastmodByUrl, excludedUrls };
}
