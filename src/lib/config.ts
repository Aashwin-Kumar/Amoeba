import { z } from "astro/zod";
import { isSafeUrl, isValidOgImage } from "./url.ts";

const safeUrlSchema = z.string().min(1).refine(isSafeUrl, {
  message: "URL must use https:, http:, mailto:, or a root-relative path starting with '/'.",
});

export const socialLinkSchema = z.object({
  label: z.string().min(1),
  url: safeUrlSchema,
  icon: z.enum(["github", "x", "linkedin", "facebook", "threads", "bluesky", "rss", "mail", "globe"]),
});

export const navLinkSchema = z.object({
  label: z.string().min(1),
  href: safeUrlSchema,
});

export const giscusSchema = z.object({
  repo: z.string().min(1),
  repoId: z.string().min(1),
  category: z.string().min(1),
  categoryId: z.string().min(1),
  mapping: z.enum(["pathname", "url", "title"]).default("pathname"),
  lang: z.string().default("en"),
});

export const credentialSchema = z.object({
  role: z.string().min(1),
  org: z.string().min(1),
  period: z.string().min(1),
  summary: z.string().min(1),
});

export const siteConfigSchema = z.object({
  siteUrl: z
    .url()
    .refine((u) => u.startsWith("https://") || u.startsWith("http://localhost"), {
      message: "siteUrl must use https:// in production (or http://localhost for local checks).",
    }),
  title: z.string().min(1),
  description: z.string().min(1),
  author: z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    bio: z.string().min(1),
    email: z.email().optional(),
    location: z.string().min(1).optional(),
    avatar: z
      .string()
      .min(1)
      .refine(isValidOgImage, {
        message: "author.avatar must be an https:// URL or a root-relative path starting with '/'.",
      })
      .optional(),
    expertise: z.array(z.string().min(1)).default([]),
    credentials: z.array(credentialSchema).default([]),
    editorialPolicy: z.string().min(1).optional(),
  }),
  locale: z.string().min(1).default("en-US"),
  language: z.string().min(1).default("en"),
  statusText: z.string().optional(),
  postsPerPage: z.number().int().min(1).max(50).default(10),
  tagNoindexMinPosts: z.number().int().min(1).default(1),
  twitterHandle: z.string().min(1).optional(),
  repoUrl: safeUrlSchema.optional(),
  navLinks: z.array(navLinkSchema).min(1),
  socialLinks: z.array(socialLinkSchema).default([]),
  features: z.object({
    enableGiscus: z.boolean().default(false),
    enableLightbox: z.boolean().default(true),
    enableRawMarkdown: z.boolean().default(true),
    enableLlmsTxt: z.boolean().default(true),
    enableHeadingAnchors: z.boolean().default(true),
    enableShareButtons: z.boolean().default(true),
  }),
  giscus: giscusSchema.optional(),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type SiteConfigInput = z.input<typeof siteConfigSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type NavLink = z.infer<typeof navLinkSchema>;
export type GiscusConfig = z.infer<typeof giscusSchema>;

export function validateSiteConfig(
  raw: unknown,
  warn: (message: string) => void = (msg) => console.warn(msg),
): SiteConfig {
  const parsed = siteConfigSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid site configuration in src/site.config.ts:\n${details}`);
  }

  const config = parsed.data;
  if (config.features.enableGiscus && !config.giscus) {
    warn(
      "[site.config] features.enableGiscus is true, but giscus config is missing. Comments will not be rendered until giscus fields are configured.",
    );
  }

  return config;
}

export function isGiscusConfigured(config: SiteConfig): boolean {
  return config.features.enableGiscus && Boolean(config.giscus);
}
