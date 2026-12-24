import type { APIRoute, GetStaticPaths } from "astro";
import { siteConfig } from "../site.config.ts";
import { getProjects, getPublishedPosts } from "../lib/content.ts";
import { buildCanonicalUrl } from "../lib/seo.ts";

export const getStaticPaths: GetStaticPaths = () => {
  if (!siteConfig.features.enableLlmsTxt) {
    return [];
  }
  return [{ params: { llms: "llms.txt" } }];
};

export const GET: APIRoute = async () => {
  const [posts, projects] = await Promise.all([getPublishedPosts(), getProjects()]);

  const lines: string[] = [
    `# ${siteConfig.title}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "## Articles",
    "",
    ...posts.map((post) => {
      const targetPath = siteConfig.features.enableRawMarkdown
        ? `/posts/${post.id}.md`
        : `/posts/${post.id}`;
      const url = buildCanonicalUrl(targetPath, siteConfig.siteUrl);
      return `- [${post.data.title}](${url}): ${post.data.description}`;
    }),
    "",
    "## Projects",
    "",
    ...projects.map((project) => {
      const link = project.data.liveUrl ?? project.data.repoUrl ?? buildCanonicalUrl("/projects", siteConfig.siteUrl);
      return `- [${project.data.title}](${link}): ${project.data.summary}`;
    }),
    "",
    "## Pages",
    "",
    `- [Home](${buildCanonicalUrl("/", siteConfig.siteUrl)}): Overview, featured projects, and latest writing.`,
    `- [Writing](${buildCanonicalUrl("/posts", siteConfig.siteUrl)}): Chronological archive of published articles.`,
    `- [Projects](${buildCanonicalUrl("/projects", siteConfig.siteUrl)}): Open-source tools and shipped work.`,
    `- [About](${buildCanonicalUrl("/about", siteConfig.siteUrl)}): Author biography and contact links.`,
    `- [Tags](${buildCanonicalUrl("/tags", siteConfig.siteUrl)}): Topic index across published posts.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
