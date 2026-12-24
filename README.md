# Amoeba

A single-light-theme **Warm Concrete Brutalist** developer blog and portfolio theme built on **Astro 7** and **Tailwind CSS v4**. Designed for fast static publishing, sustained technical reading comfort, and zero required backend services.

- **Live Demo:** `https://example.com` *(replace with your deployed URL)*
- **Desktop Screenshot:** *Add `docs/screenshot-desktop.png` (1280×800)*
- **Mobile Screenshot:** *Add `docs/screenshot-mobile.png` (375×812)*

## Features

- **Single Light Theme:** Warm unbleached canvas (`#f5f3ee`), concrete surface (`#eae6df`), carbon ink (`#1f1e1c`), restrained signal red (`#b91c1c` text-safe / `#ff1a10` non-text marks), `0px` corners, zero drop shadows.
- **Developer Authoring Pipeline:**
  - `astro-expressive-code` on a calm light concrete surface with filename tabs, terminal frames, line highlights, git diff markers (`+`/`-`), collapsible blocks, and one-click copy (`COPY` → `COPIED`).
  - Obsidian/GitHub-style callouts (`NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`), custom titles, foldable `+`/`-` blocks, and nested Markdown/code.
  - Build-time **Mermaid** SVG rendering via `beautiful-mermaid` (pure JS/TS, zero Chromium binary required, fails loudly with file path on syntax errors).
  - Build-time **KaTeX** math with bundled local CSS, horizontal scroll wrappers, and currency (`$50 and $100`) safety.
  - Heading anchors (`h2`/`h3`), scrollable Markdown tables, styled GFM footnotes, multi-part **Series** navigation, tag-matched **Related writing**, reading progress hairline, sticky desktop Table of Contents (`IntersectionObserver`), and mobile `<details>` ToC.
- **Media, Reading UX & Print:** `astro:assets` WebP/AVIF image optimization, native `<dialog>` warm-light **Lightbox**, accessible mobile drawer, one-click **Copy Markdown** (`Copy .md` / Share menu), dedicated `@media print` PDF stylesheet, and lazy-loaded **Pagefind `Cmd+K` / `Ctrl+K` / `/`** command palette.
- **SEO & Machine-Readable Outputs:** Connected `@graph` JSON-LD (`WebSite`, `Person`, `ProfilePage`, `CollectionPage`, `BlogPosting`/`TechArticle`, `BreadcrumbList`), Satori + resvg build-time `1200×630` OG PNG cards, `@astrojs/sitemap` with UTC `lastmod`, `/rss.xml`, `/robots.txt`, `/llms.txt`, and raw Markdown endpoints (`/posts/[slug].md`).
- **Opt-In Comments:** Giscus support powered by GitHub Discussions (`enableGiscus: false` by default, pinned to `data-theme="light"`).

## Quick Start

Requirements: **Node.js `>=22.12.0`** and `npm` (or `pnpm`).

```bash
npm create astro@latest -- --template Aashwin-Kumar/amoeba
cd amoeba
npm install
npm run dev
```

Available scripts:

| Command | Description |
|---|---|
| `npm run dev` | Start local Astro dev server (`http://localhost:4321`) |
| `npm run check` | Run strict TypeScript and Astro template diagnostics |
| `npm test` | Run Vitest unit tests for pure helpers and Markdown plugins |
| `npm run build` | Build static site to `dist/` and generate Pagefind search index |
| `npm run preview` | Serve `dist/` locally to preview production output and `Cmd+K` search |

> **Note:** The Pagefind search index is built during `npm run build`. In `npm run dev`, opening `Cmd+K` shows a helpful message until a production build has been generated.

## Configuration (`src/site.config.ts`)

All site identity, navigation, social links, and feature flags live in `src/site.config.ts` and are validated at build time with Zod:

| Key | Purpose | Default |
|---|---|---|
| `siteUrl` | Production canonical origin (`https://...` or `http://localhost`) | `https://example.com` |
| `title` | Brand / site title | `Amoeba` |
| `description` | Default meta description and feed summary | Theme summary |
| `author` | `{ name, role, bio, email?, location?, avatar?, expertise?, credentials?, editorialPolicy? }` used in intro, article author card, `/about`, and JSON-LD `Person` | Neutral demo author |
| `locale` / `language` | `og:locale` and `<html lang>` / JSON-LD `inLanguage` | `en-US` / `en` |
| `statusText` | Optional short availability line beside the `#ff1a10` status square | Example string |
| `postsPerPage` | Pagination size for `/posts` (`1`–`50`) | `10` |
| `tagNoindexMinPosts` | Tags with fewer posts emit `noindex, follow` and leave the sitemap | `1` |
| `twitterHandle` | Optional `@handle` for `twitter:site` / `twitter:creator` | Unset |
| `repoUrl` | Optional source link in footer | Placeholder GitHub URL |
| `navLinks` | Header navigation entries (`label`, `href`) | Writing, Projects, About |
| `socialLinks` | External profile links (also populate JSON-LD `sameAs`) | GitHub, X, LinkedIn, Facebook, Threads |
| `features` | Booleans: `enableGiscus`, `enableLightbox`, `enableRawMarkdown`, `enableLlmsTxt`, `enableHeadingAnchors`, `enableShareButtons` | Giscus `false`, others `true` |
| `giscus` | Optional `{ repo, repoId, category, categoryId, mapping, lang }` | Unset |

Update `src/site.config.ts`, `public/site.webmanifest`, `public/logo.svg`, `public/favicon.svg`, and `LICENSE` with your own details before publishing your site.

## Remove Demo Content

After cloning, remove the sample posts and projects in one command:

**macOS / Linux (bash):**
```bash
rm -rf src/content/posts/* src/content/projects/* src/assets/grid-architecture.png
```

**Windows (PowerShell):**
```powershell
Remove-Item -Force src\content\posts\*, src\content\projects\*, src\assets\grid-architecture.png
```

Then add your own `.md` or `.mdx` files under `src/content/posts/` and `src/content/projects/`.

## Fonts & Color Tokens

Typography and colors are configured in `src/styles/global.css` using Tailwind CSS v4 `@theme` tokens.

- **Default:** `Geist Sans` + `Geist Mono` (`@fontsource/geist-sans` and `@fontsource/geist-mono`).
- **Drop-in alternatives:** Install `@fontsource/inter` or `@fontsource/atkinson-hyperlegible` + `@fontsource/jetbrains-mono`, update the `@import` lines and `--font-sans` / `--font-mono` tokens in `src/styles/global.css`, and update the `.woff` paths inside `src/lib/og.ts` so generated OG cards match.

## Build-Time Mermaid Note

Mermaid diagrams render to static inline SVGs at build time using **`beautiful-mermaid`** (pure JS/TS, **no Playwright or Chromium required**). Builds run cleanly on free static CI hosts like Cloudflare Pages, Vercel, Netlify, and GitHub Pages. Supported diagram types: Flowchart, State, Sequence, Class, ER, and XY Chart. Invalid Mermaid syntax fails the build loudly with the offending file path.

## Optional `Content-Type` Headers for `.md` & `/llms.txt`

Static hosts may serve `.md` files as `application/octet-stream` unless configured. Add one of the snippets below if you want explicit UTF-8 text headers:

**Cloudflare Pages / Netlify (`public/_headers`):**
```text
/posts/*.md
  Content-Type: text/markdown; charset=utf-8

/llms.txt
  Content-Type: text/plain; charset=utf-8
```

**Vercel (`vercel.json`):**
```json
{
  "headers": [
    {
      "source": "/posts/(.*).md",
      "headers": [{ "key": "Content-Type", "value": "text/markdown; charset=utf-8" }]
    },
    {
      "source": "/llms.txt",
      "headers": [{ "key": "Content-Type", "value": "text/plain; charset=utf-8" }]
    }
  ]
}
```

## Deploying (Free Static Tiers)

The project uses `output: "static"` with `trailingSlash: "never"` and `build: { format: "file" }`. A `.nvmrc` pins Node `22`, and `wrangler.jsonc` configures Cloudflare Workers Static Assets directly without an adapter.

- **Cloudflare Workers (Static Assets):** Build command `npm run build`, deploy command `npx wrangler deploy` (uses `wrangler.jsonc`, serves `./dist` with custom `404.html` and `drop-trailing-slash`).
- **Cloudflare Pages / Vercel / Netlify / GitHub Pages:** Build command `npm run build`, output directory `dist`, Node version `22` or newer. No environment variables or database setup required.

## License

MIT License. See [LICENSE](LICENSE).
