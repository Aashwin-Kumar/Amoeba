---
title: "Getting Started with Amoeba"
description: "What Amoeba is, what is included, and the exact steps to install, configure, and deploy it in under 10 minutes."
pubDate: 2026-12-24
tags: ["amoeba", "guide", "astro"]
series: "Amoeba Guide"
seriesOrder: 1
articleType: "TechArticle"
---

Amoeba is an open-source developer blog and portfolio theme built with Astro 7 and Tailwind CSS v4. It ships as a single light Warm Concrete design with no backend, no database, no tracking scripts, and no dark mode toggle.

## Requirements

- Node.js `>=22.12.0`
- `npm` or `pnpm`
- A free static host: Cloudflare Pages, Vercel, Netlify, or GitHub Pages

## Step 1: Clone and Run Locally

```sh frame="terminal"
npm create astro@latest -- --template Aashwin-Kumar/amoeba
cd amoeba
npm install
npm run dev
```

Open `http://localhost:4321` in your browser.

## Step 2: Remove the Demo Content

Delete the sample posts, projects, and sample diagram image so you start clean.

On macOS or Linux:

```sh frame="terminal"
rm -rf src/content/posts/* src/content/projects/* src/assets/grid-architecture.png
```

On Windows (PowerShell):

```powershell frame="terminal"
Remove-Item -Force src\content\posts\*, src\content\projects\*, src\assets\grid-architecture.png
```

## Step 3: Set Your Site Identity

Edit `src/site.config.ts` and replace the placeholder values:

- `siteUrl`: Your production domain (for example `https://yourdomain.com`).
- `title`: Your site or blog name.
- `description`: Default meta description and RSS summary.
- `author`: Your `name`, `role`, `bio`, optional `email`, `location`, `expertise`, `credentials`, and `editorialPolicy`.
- `socialLinks`: Your public profile links (these also populate structured data `sameAs`).
- `repoUrl`: Your GitHub repository URL, or remove the field to hide the footer source link.

Then replace the brand files in `public/`:

- `public/logo.svg`
- `public/favicon.svg`
- `public/apple-touch-icon.png` (`180x180`)
- `public/site.webmanifest`

Missing required fields or malformed URLs stop the build immediately with a Zod validation error.

## Step 4: Toggle Features

Every optional feature is controlled from the `features` block in `src/site.config.ts`:

```ts title="src/site.config.ts"
features: {
  enableGiscus: false,       // GitHub Discussions comments (off by default)
  enableLightbox: true,      // Click-to-zoom dialog on article images
  enableRawMarkdown: true,   // Exposes /posts/<slug>.md and Copy .md button
  enableLlmsTxt: true,       // Generates /llms.txt for AI/text consumers
  enableHeadingAnchors: true,// Adds # anchor links to h2 and h3 headings
  enableShareButtons: true,  // Zero-tracker share menu below each article
}
```

## Step 5: Verify and Preview Search Locally

Run the type check, production build, and local preview:

```sh frame="terminal"
npm run check
npm run build
npm run preview
```

Pagefind generates the search index during `npm run build`. In `npm run dev`, opening search (`Cmd+K`, `Ctrl+K`, or `/`) shows a notice until a production build exists.

## Step 6: Deploy

Push your repository to GitHub and connect it to any static host using these settings:

| Host | Build command | Output / deploy | Node version |
|---|---|---|---|
| Cloudflare Workers (Static Assets) | `npm run build` | `npx wrangler deploy` (uses `wrangler.jsonc`) | `22` |
| Cloudflare Pages | `npm run build` | `dist` | `22` |
| Vercel | `npm run build` | `dist` | `22` |
| Netlify | `npm run build` | `dist` | `22` |
| GitHub Pages | `npm run build` (via Actions) | `dist` | `22` |

After deploying, update `siteUrl` in `src/site.config.ts` to match your live domain so canonical links, RSS, sitemap, and Open Graph cards point to the right origin.
