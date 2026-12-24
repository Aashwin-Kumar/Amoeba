import type { APIRoute } from "astro";
import { siteConfig } from "../../site.config.ts";
import { renderOgPng } from "../../lib/og.ts";

export const GET: APIRoute = async () => {
  const siteDomain = new URL(siteConfig.siteUrl).hostname;
  const png = await renderOgPng({
    title: siteConfig.title,
    eyebrow: siteConfig.author.role,
    siteTitle: siteConfig.author.name,
    siteDomain,
  });

  return new Response(Buffer.from(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
