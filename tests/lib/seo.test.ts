import { describe, expect, it } from "vitest";
import type { SiteConfig } from "../../src/lib/config.ts";
import { serializeJsonLd } from "../../src/lib/escape.ts";
import {
  TRAILING_SLASH,
  buildAboutGraph,
  buildArticleGraph,
  buildCanonicalUrl,
  buildCollectionGraph,
  buildHomeGraph,
  formatPageTitle,
  normalizePath,
} from "../../src/lib/seo.ts";

const sampleConfig: SiteConfig = {
  siteUrl: "https://example.com",
  title: "Demo Theme",
  description: "Minimal developer blog.",
  author: {
    name: "Demo Author",
    role: "Engineer",
    bio: "Writing about software.",
    email: "hello@example.com",
    expertise: ["Static Architecture", "HTTP Caching"],
    credentials: [],
  },
  locale: "en-US",
  language: "en",
  postsPerPage: 10,
  tagNoindexMinPosts: 1,
  navLinks: [{ label: "Writing", href: "/posts" }],
  socialLinks: [
    { label: "GitHub", url: "https://github.com/example", icon: "github" },
    { label: "RSS", url: "/rss.xml", icon: "rss" },
  ],
  features: {
    enableGiscus: false,
    enableLightbox: true,
    enableRawMarkdown: true,
    enableLlmsTxt: true,
    enableHeadingAnchors: true,
    enableShareButtons: true,
  },
};

describe("seo helpers", () => {
  it("locks trailing slash policy to never", () => {
    expect(TRAILING_SLASH).toBe("never");
  });

  it("normalizes paths consistently while preserving root and file extensions", () => {
    expect(normalizePath("")).toBe("/");
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("posts/hello/")).toBe("/posts/hello");
    expect(normalizePath("//posts///hello///")).toBe("/posts/hello");
    expect(normalizePath("/posts/hello.md")).toBe("/posts/hello.md");
    expect(normalizePath("/rss.xml")).toBe("/rss.xml");
  });

  it("builds canonical URLs matching trailingSlash: never", () => {
    expect(buildCanonicalUrl("/", "https://example.com")).toBe("https://example.com/");
    expect(buildCanonicalUrl("/posts/", "https://example.com")).toBe("https://example.com/posts");
    expect(buildCanonicalUrl("/posts/demo-post/", "https://example.com/")).toBe(
      "https://example.com/posts/demo-post",
    );
    expect(buildCanonicalUrl("/posts/demo-post.md", "https://example.com")).toBe(
      "https://example.com/posts/demo-post.md",
    );
    expect(buildCanonicalUrl("/about", "http://localhost:4321")).toBe("http://localhost:4321/about");
    expect(() => buildCanonicalUrl("/about", "http://example.com")).toThrow(/protocol/);
  });

  it("formats page titles cleanly without duplicating site title", () => {
    expect(formatPageTitle(undefined, "Theme")).toBe("Theme");
    expect(formatPageTitle("Theme", "Theme")).toBe("Theme");
    expect(formatPageTitle("Writing", "Theme")).toBe("Writing | Theme");
  });

  it("builds Home @graph with WebSite + Person sameAs https-only and no SearchAction", () => {
    const graph = buildHomeGraph(sampleConfig);
    const json = serializeJsonLd(graph);
    expect(json).not.toContain("SearchAction");
    expect(json).not.toContain("potentialAction");
    const person = graph["@graph"].find((n) => n["@type"] === "Person");
    expect(person?.sameAs).toEqual(["https://github.com/example"]);
    expect(person?.knowsAbout).toEqual(["Static Architecture", "HTTP Caching"]);
  });

  it("builds About ProfilePage and CollectionPage graphs with matching BreadcrumbList", () => {
    const about = buildAboutGraph(sampleConfig, [
      { label: "Home", href: "/" },
      { label: "About" },
    ]);
    expect(about["@graph"].some((n) => n["@type"] === "ProfilePage")).toBe(true);
    const aboutCrumbs = about["@graph"].find((n) => n["@type"] === "BreadcrumbList");
    expect(aboutCrumbs?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "About", item: "https://example.com/about" },
    ]);

    const col = buildCollectionGraph(sampleConfig, {
      title: "Writing",
      description: "All posts",
      canonicalPath: "/posts",
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Writing" },
      ],
    });
    expect(col["@graph"].some((n) => n["@type"] === "CollectionPage")).toBe(true);
  });

  it("builds Article @graph supporting TechArticle, UTC dateModified, and script-safe escaping", () => {
    const pubDate = new Date("2026-11-15T00:00:00.000Z");
    const updatedDate = new Date("2026-12-01T00:00:00.000Z");
    const graph = buildArticleGraph(sampleConfig, {
      title: "Safe </script> Guide",
      description: "Testing JSON-LD escaping.",
      canonicalPath: "/posts/safe-guide",
      ogImageUrl: "https://example.com/og/safe-guide.png",
      pubDate,
      updatedDate,
      tags: ["astro", "security"],
      articleType: "TechArticle",
      wordCount: 420,
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Writing", href: "/posts" },
        { label: "Safe </script> Guide" },
      ],
    });

    const article = graph["@graph"].find((n) => n["@type"] === "TechArticle");
    expect(article?.datePublished).toBe("2026-11-15T00:00:00.000Z");
    expect(article?.dateModified).toBe("2026-12-01T00:00:00.000Z");
    expect(article?.wordCount).toBe(420);
    expect(article?.keywords).toEqual(["astro", "security"]);
    expect(serializeJsonLd(graph)).not.toContain("</script>");
  });
});
