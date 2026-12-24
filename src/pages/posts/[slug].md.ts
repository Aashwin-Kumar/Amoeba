import type { APIRoute, GetStaticPaths } from "astro";
import { siteConfig } from "../../site.config.ts";
import { getPublishedPosts, type PostEntry } from "../../lib/content.ts";
import { exportPostToMarkdown } from "../../lib/markdown-export.ts";
import { buildCanonicalUrl } from "../../lib/seo.ts";

export const getStaticPaths: GetStaticPaths = async () => {
  if (!siteConfig.features.enableRawMarkdown) {
    return [];
  }
  const posts = await getPublishedPosts();
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
};

export const GET: APIRoute = ({ props }) => {
  const post = props.post as PostEntry;
  const canonicalUrl = buildCanonicalUrl(`/posts/${post.id}`, siteConfig.siteUrl);
  const markdown = exportPostToMarkdown({
    title: post.data.title,
    pubDate: post.data.pubDate,
    updatedDate: post.data.updatedDate,
    canonicalUrl,
    tags: post.data.tags,
    body: post.body ?? "",
    siteUrl: siteConfig.siteUrl,
  });

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
