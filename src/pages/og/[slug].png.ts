import type { APIRoute, GetStaticPaths } from "astro";
import { siteConfig } from "../../site.config.ts";
import { getPublishedPosts, type PostEntry } from "../../lib/content.ts";
import { renderOgPng } from "../../lib/og.ts";
import { formatDateUtc } from "../../lib/posts.ts";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPublishedPosts();
  return posts
    .filter((post) => !post.data.ogImage)
    .map((post) => ({
      params: { slug: post.id },
      props: { post },
    }));
};

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as PostEntry;
  const siteDomain = new URL(siteConfig.siteUrl).hostname;
  const png = await renderOgPng({
    title: post.data.title,
    eyebrow: post.data.series ?? "Article",
    siteTitle: siteConfig.title,
    siteDomain,
    dateLabel: formatDateUtc(post.data.pubDate),
    tags: post.data.tags,
  });

  return new Response(Buffer.from(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
