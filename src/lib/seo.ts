import type { SiteConfig } from "./config.ts";
import { getModifiedDate, toIsoUtc } from "./posts.ts";
import { isExternalUrl } from "./url.ts";

export const TRAILING_SLASH = "never" as const;

export interface BreadcrumbInput {
  label: string;
  href?: string;
}

export interface JsonLdGraph {
  "@context": "https://schema.org";
  "@graph": Record<string, unknown>[];
}

/**
 * Normalizes a route path to match `trailingSlash: 'never'`:
 * ensures a leading slash, collapses repeated slashes, and strips trailing
 * slashes on non-root paths while preserving file extensions (.md, .xml, .png).
 */
export function normalizePath(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }

  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const collapsed = withLeading.replace(/\/{2,}/g, "/");

  if (collapsed.length > 1 && collapsed.endsWith("/")) {
    return collapsed.replace(/\/+$/, "") || "/";
  }

  return collapsed;
}

export function buildCanonicalUrl(pathname: string, siteUrl: string): string {
  const base = new URL(siteUrl);
  if (
    base.protocol !== "https:" &&
    base.hostname !== "localhost" &&
    base.hostname !== "127.0.0.1"
  ) {
    throw new Error(`Invalid siteUrl protocol for canonical URL: ${siteUrl}`);
  }

  const normalized = normalizePath(pathname);
  const url = new URL(normalized, base.origin);
  return url.toString();
}

export function formatPageTitle(pageTitle: string | undefined, siteTitle: string): string {
  const cleanPage = pageTitle?.trim();
  if (!cleanPage || cleanPage === siteTitle) {
    return siteTitle;
  }
  return `${cleanPage} | ${siteTitle}`;
}

function getIds(siteUrl: string): { origin: string; websiteId: string; personId: string } {
  const origin = new URL(siteUrl).origin;
  return {
    origin,
    websiteId: `${origin}/#website`,
    personId: `${origin}/#person`,
  };
}

export function buildPersonNode(config: SiteConfig): Record<string, unknown> {
  const { origin, personId } = getIds(config.siteUrl);
  const sameAs = config.socialLinks
    .map((item) => item.url)
    .filter((url) => isExternalUrl(url) && url.startsWith("https://"));

  const node: Record<string, unknown> = {
    "@type": "Person",
    "@id": personId,
    name: config.author.name,
    jobTitle: config.author.role,
    description: config.author.bio,
    url: buildCanonicalUrl("/about", origin),
  };

  if (config.author.expertise.length > 0) {
    node.knowsAbout = [...config.author.expertise];
  }
  if (config.author.avatar) {
    node.image = config.author.avatar.startsWith("https://")
      ? config.author.avatar
      : buildCanonicalUrl(config.author.avatar, origin);
  }
  if (sameAs.length > 0) {
    node.sameAs = sameAs;
  }

  return node;
}

export function buildWebSiteNode(config: SiteConfig): Record<string, unknown> {
  const { origin, websiteId, personId } = getIds(config.siteUrl);
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: `${origin}/`,
    name: config.title,
    description: config.description,
    inLanguage: config.language,
    publisher: { "@id": personId },
  };
}

export function buildBreadcrumbNode(
  items: readonly BreadcrumbInput[],
  siteUrl: string,
  canonicalUrl: string,
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href ? buildCanonicalUrl(item.href, siteUrl) : canonicalUrl,
    })),
  };
}

export function buildHomeGraph(config: SiteConfig): JsonLdGraph {
  return {
    "@context": "https://schema.org",
    "@graph": [buildWebSiteNode(config), buildPersonNode(config)],
  };
}

export function buildAboutGraph(
  config: SiteConfig,
  breadcrumbs: readonly BreadcrumbInput[],
): JsonLdGraph {
  const { websiteId, personId } = getIds(config.siteUrl);
  const canonical = buildCanonicalUrl("/about", config.siteUrl);

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteNode(config),
      buildPersonNode(config),
      {
        "@type": "ProfilePage",
        "@id": `${canonical}#profilepage`,
        url: canonical,
        name: formatPageTitle("About", config.title),
        description: `About ${config.author.name}, ${config.author.role}.`,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
        inLanguage: config.language,
      },
      buildBreadcrumbNode(breadcrumbs, config.siteUrl, canonical),
    ],
  };
}

export function buildCollectionGraph(
  config: SiteConfig,
  input: {
    title: string;
    description: string;
    canonicalPath: string;
    breadcrumbs: readonly BreadcrumbInput[];
  },
): JsonLdGraph {
  const { websiteId, personId } = getIds(config.siteUrl);
  const canonical = buildCanonicalUrl(input.canonicalPath, config.siteUrl);

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteNode(config),
      buildPersonNode(config),
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#collection`,
        url: canonical,
        name: formatPageTitle(input.title, config.title),
        description: input.description,
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
        inLanguage: config.language,
      },
      buildBreadcrumbNode(input.breadcrumbs, config.siteUrl, canonical),
    ],
  };
}

export interface ArticleGraphInput {
  title: string;
  description: string;
  canonicalPath: string;
  ogImageUrl: string;
  pubDate: Date;
  updatedDate?: Date;
  tags: readonly string[];
  series?: string;
  articleType?: "BlogPosting" | "TechArticle";
  wordCount: number;
  breadcrumbs: readonly BreadcrumbInput[];
}

export function buildArticleGraph(config: SiteConfig, input: ArticleGraphInput): JsonLdGraph {
  const { websiteId, personId } = getIds(config.siteUrl);
  const canonical = buildCanonicalUrl(input.canonicalPath, config.siteUrl);
  const modified = getModifiedDate(input.pubDate, input.updatedDate);

  const articleNode: Record<string, unknown> = {
    "@type": input.articleType ?? "BlogPosting",
    "@id": `${canonical}#article`,
    mainEntityOfPage: { "@id": canonical },
    isPartOf: { "@id": websiteId },
    headline: input.title,
    description: input.description,
    image: input.ogImageUrl,
    datePublished: toIsoUtc(input.pubDate),
    dateModified: toIsoUtc(modified),
    author: { "@id": personId },
    publisher: { "@id": personId },
    inLanguage: config.language,
    wordCount: input.wordCount,
  };

  const section = input.series?.trim() || input.tags[0]?.trim();
  if (section) {
    articleNode.articleSection = section;
  }
  if (input.tags.length > 0) {
    articleNode.keywords = [...input.tags];
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildWebSiteNode(config),
      buildPersonNode(config),
      articleNode,
      buildBreadcrumbNode(input.breadcrumbs, config.siteUrl, canonical),
    ],
  };
}
