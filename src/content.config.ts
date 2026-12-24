import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { isSafeUrl, isValidOgImage } from "./lib/url.ts";

const safeUrlSchema = z.string().min(1).refine(isSafeUrl, {
  message: "URL must use https:, http:, mailto:, or a root-relative path starting with '/'.",
});

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        description: z.string().min(1),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string().min(1)).default([]),
        draft: z.boolean().default(false),
        series: z.string().min(1).optional(),
        seriesOrder: z.number().int().min(1).optional(),
        articleType: z.enum(["BlogPosting", "TechArticle"]).default("BlogPosting"),
        ogImage: z
          .string()
          .min(1)
          .refine(isValidOgImage, {
            message: "ogImage must be an https:// URL or a root-relative path starting with '/'.",
          })
          .optional(),
        coverImage: image().optional(),
        coverAlt: z.string().min(1).optional(),
      })
      .refine((data) => !data.coverImage || Boolean(data.coverAlt), {
        message: "coverAlt is required when coverImage is provided.",
        path: ["coverAlt"],
      }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    tech: z.array(z.string().min(1)).default([]),
    repoUrl: safeUrlSchema.optional(),
    liveUrl: safeUrlSchema.optional(),
    featured: z.boolean().default(false),
    order: z.number().int().optional(),
  }),
});

export const collections = { posts, projects };
