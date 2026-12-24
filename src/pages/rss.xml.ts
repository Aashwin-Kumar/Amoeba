import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { siteConfig } from "../site.config.ts";
import { getPublishedPosts } from "../lib/content.ts";
import { escapeXml } from "../lib/escape.ts";
import { buildCanonicalUrl } from "../lib/seo.ts";

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site: siteConfig.siteUrl,
    trailingSlash: false,
    customData: `<language>${escapeXml(siteConfig.language)}</language>`,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: buildCanonicalUrl(`/posts/${post.id}`, siteConfig.siteUrl),
      categories: post.data.tags,
    })),
  });
};
