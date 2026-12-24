<div align="center">

<img src="public/logo.svg" alt="Amoeba logo" width="64" height="64" />

# Amoeba

**A single-light-theme Warm Concrete Brutalist blog and portfolio for engineers.**<br />
Built with Astro 7 and Tailwind CSS v4. Static-first. Zero trackers. Zero dark mode bloat.

<p>
  <img src="https://img.shields.io/badge/Astro-7.5-1F1E1C?style=flat-square&logo=astro&logoColor=F5F3EE" alt="Astro 7.5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-1F1E1C?style=flat-square&logo=tailwindcss&logoColor=F5F3EE" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-1F1E1C?style=flat-square&logo=typescript&logoColor=F5F3EE" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/License-MIT-EAE6DF?style=flat-square&labelColor=1F1E1C" alt="MIT License" />
  <img src="https://img.shields.io/badge/PageSpeed-100%2F100-2D5A3D?style=flat-square&labelColor=1F1E1C" alt="PageSpeed 100/100" />
  <a href="https://amoeba.ashwinkumar577.workers.dev"><img src="https://img.shields.io/badge/Live_Demo-Online-B91C1C?style=flat-square&labelColor=1F1E1C" alt="Live Demo" /></a>
</p>

<p>
  <a href="https://amoeba.ashwinkumar577.workers.dev"><strong>Live Demo</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://amoeba.ashwinkumar577.workers.dev/posts">Posts</a>
  &nbsp;&middot;&nbsp;
  <a href="https://amoeba.ashwinkumar577.workers.dev/posts/complete-feature-showcase">Feature Showcase</a>
  &nbsp;&middot;&nbsp;
  <a href="https://amoeba.ashwinkumar577.workers.dev/posts/getting-started-with-amoeba">Getting Started Guide</a>
</p>

</div>

---

## Preview

<table>
  <tr>
    <th align="left">Desktop</th>
    <th align="left">Mobile</th>
  </tr>
  <tr>
    <td valign="top" width="72%">
      <img src="docs/screenshot-desktop.jpg" alt="Amoeba desktop homepage" width="100%" />
    </td>
    <td valign="top" width="28%">
      <img src="docs/screenshot-mobile.jpg" alt="Amoeba mobile homepage" width="100%" />
    </td>
  </tr>
</table>

## Why Amoeba?

- **One light theme, dialed in:** Warm unbleached canvas, sharp `0px` corners, zero drop shadows, and calibrated WCAG contrast designed for long technical reading.
- **No framework bloat:** Pure `.astro` templates and minimal vanilla TypeScript. Mermaid diagrams, KaTeX math, AVIF/WebP images, and OG cards all compile at build time with zero Chromium binary required.
- **Ready for humans and AI tools:** `65ch` prose measure, dedicated PDF print stylesheet, `/llms.txt`, clean `/posts/<slug>.md` exports with one-click `Copy .md`, and connected `@graph` JSON-LD.

## PageSpeed Insights

Verified on the live Cloudflare Workers deployment: **100 Performance · 100 Accessibility · 100 Best Practices · 100 SEO · 3/3 Agentic Browsing** on both Desktop and Mobile.

<table>
  <tr>
    <th align="left">Desktop (100 / 100 / 100 / 100)</th>
    <th align="left">Mobile (100 / 100 / 100 / 100)</th>
  </tr>
  <tr>
    <td valign="top" width="50%">
      <img src="docs/pagespeed-desktop.jpg" alt="PageSpeed Insights Desktop 100 score across all categories" width="100%" />
    </td>
    <td valign="top" width="50%">
      <img src="docs/pagespeed-mobile.jpg" alt="PageSpeed Insights Mobile 100 score across all categories" width="100%" />
    </td>
  </tr>
</table>

## Design System Palette

| Swatch | Token | Hex | Role |
| :---: | --- | --- | --- |
| <img src="https://img.shields.io/badge/%20-F5F3EE?style=flat-square" alt="#F5F3EE" /> | `canvas` | `#F5F3EE` | Primary page background |
| <img src="https://img.shields.io/badge/%20-EAE6DF?style=flat-square" alt="#EAE6DF" /> | `surface` | `#EAE6DF` | Code blocks, callouts, subtle surfaces |
| <img src="https://img.shields.io/badge/%20-E2DDD4?style=flat-square" alt="#E2DDD4" /> | `surface-header` | `#E2DDD4` | Code header bars and active hover states |
| <img src="https://img.shields.io/badge/%20-1F1E1C?style=flat-square" alt="#1F1E1C" /> | `ink` | `#1F1E1C` | Primary body text and headings |
| <img src="https://img.shields.io/badge/%20-52504A?style=flat-square" alt="#52504A" /> | `muted` | `#52504A` | Dates, metadata, captions |
| <img src="https://img.shields.io/badge/%20-B91C1C?style=flat-square" alt="#B91C1C" /> | `signal` | `#B91C1C` | Text-safe links and accents (`#FF1A10` for non-text marks only) |

## Features at a Glance

| Area | Included |
| --- | --- |
| **Authoring** | `astro-expressive-code` (tabs, terminal frames, diffs, collapsible lines, `COPY` button), Obsidian/GitHub callouts (incl. foldable), build-time **Mermaid SVG** (`beautiful-mermaid`, pure JS), build-time **KaTeX** math with `$` currency safety, scrollable tables, styled GFM footnotes |
| **Reading & UX** | Multi-part **Series** navigation, tag-matched **Related writing**, sticky desktop ToC + mobile `<details>` ToC, `2px` reading progress hairline, heading anchors (`h2`/`h3`), warm-light `<dialog>` **Lightbox**, accessible mobile drawer, dedicated **`@media print`** PDF layout |
| **Media, SEO & AI** | `astro:assets` AVIF/WebP `<Picture />` pipeline, lazy **Pagefind** command palette (`Cmd+K` / `Ctrl+K` / `/`), Satori + resvg `1200x630` OG PNG cards, connected `@graph` JSON-LD (`BlogPosting`/`TechArticle`), `@astrojs/sitemap`, `/rss.xml`, `/robots.txt`, `/llms.txt`, `/posts/<slug>.md` + one-click **`Copy .md`** |
| **Safety & Extras** | Strict Zod validation on config and frontmatter, `draft: true` excluded everywhere (routes, search, RSS, sitemap, series totals, `.md`), zero-tracker share popover (official brand SVGs), E-E-A-T author card & `/about` page, opt-in **Giscus** comments (`enableGiscus: false` default) |

## Quick Start

Requires **Node.js `>=22.12.0`**.

```sh
npm create astro@latest -- --template Aashwin-Kumar/amoeba
cd amoeba
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local dev server (`http://localhost:4321`) |
| `npm run check` | Run strict TypeScript and Astro diagnostics |
| `npm test` | Run Vitest unit tests (`53` tests covering helpers & Markdown plugins) |
| `npm run build` | Build static site to `dist/` and generate Pagefind search index |
| `npm run preview` | Preview the production build and test `Cmd+K` / `/` search locally |

> **Search note:** Pagefind builds its index during `npm run build`. In `npm run dev`, opening search shows a helpful notice until a production build exists.

## Deploy Anywhere (Free Static Tiers)

Built with `output: "static"`, `trailingSlash: "never"`, and `build: { format: "file" }`. Node `22` is pinned via `.nvmrc`, and `wrangler.jsonc` configures Cloudflare Workers Static Assets directly with no adapter.

| Host | Build Command | Output / Deploy | Node |
| --- | --- | --- | --- |
| **Cloudflare Workers** *(Static Assets)* | `npm run build` | `npx wrangler deploy` (uses `wrangler.jsonc`) | `22` |
| **Cloudflare Pages** | `npm run build` | `dist` | `22` |
| **Vercel** | `npm run build` | `dist` | `22` |
| **Netlify** | `npm run build` | `dist` | `22` |
| **GitHub Pages** | `npm run build` (via Actions) | `dist` | `22` |

## Reference

<details>
<summary><strong>Remove Demo Content (1 command)</strong></summary>

<br />

Start clean after creating your repository from the template:

**macOS / Linux:**
```sh
rm -rf src/content/posts/* src/content/projects/* src/assets/grid-architecture.png
```

**Windows (PowerShell):**
```powershell
Remove-Item -Force src\content\posts\*, src\content\projects\*, src\assets\grid-architecture.png
```

Then add your own `.md` or `.mdx` files under `src/content/posts/` and `src/content/projects/`.

</details>

<details>
<summary><strong>Configuration Reference (<code>src/site.config.ts</code>)</strong></summary>

<br />

All site identity, navigation, social links, and feature flags live in `src/site.config.ts` and are validated at build time with Zod:

| Key | Purpose |
| --- | --- |
| `siteUrl` | Production canonical origin (`https://...` or `http://localhost`) |
| `title` | Brand / site title |
| `description` | Default meta description and RSS summary |
| `author` | `{ name, role, bio, email?, location?, avatar?, expertise?, credentials?, editorialPolicy? }` for byline, author card, `/about`, and JSON-LD `Person` |
| `locale` / `language` | `og:locale` and `<html lang>` / JSON-LD `inLanguage` |
| `statusText` | Optional short availability line beside the `#FF1A10` status square |
| `postsPerPage` | Pagination size for `/posts` (`1` to `50`) |
| `tagNoindexMinPosts` | Tags with fewer posts emit `noindex, follow` and leave the sitemap |
| `twitterHandle` | Optional `@handle` for `twitter:site` / `twitter:creator` |
| `repoUrl` | Optional source repository link in footer |
| `navLinks` | Header navigation entries (`label`, `href`) |
| `socialLinks` | External profile links (defaults: `GitHub`, `X`, `LinkedIn`, `Facebook`, `Threads`; also populate JSON-LD `sameAs`) |
| `features` | `enableGiscus`, `enableLightbox`, `enableRawMarkdown`, `enableLlmsTxt`, `enableHeadingAnchors`, `enableShareButtons` |
| `giscus` | Optional `{ repo, repoId, category, categoryId, mapping, lang }` |

Update `src/site.config.ts`, `public/site.webmanifest`, `public/logo.svg`, `public/favicon.svg`, and `LICENSE` with your own details before publishing your site.

</details>

<details>
<summary><strong>Fonts, Color Tokens & Optional Markdown Headers</strong></summary>

<br />

**Swapping fonts:**
- **Default:** `Geist Sans` + `Geist Mono` (`@fontsource/geist-sans`, `@fontsource/geist-mono`).
- **Alternatives:** Install `@fontsource/inter` or `@fontsource/atkinson-hyperlegible` + `@fontsource/jetbrains-mono`, update the `@import` lines and `--font-sans` / `--font-mono` tokens in `src/styles/global.css`, and update the `.woff` paths in `src/lib/og.ts` so OG cards match.

**Explicit UTF-8 headers for `.md` & `/llms.txt` (optional):**

Cloudflare Pages / Netlify (`public/_headers`):
```text
/posts/*.md
  Content-Type: text/markdown; charset=utf-8

/llms.txt
  Content-Type: text/plain; charset=utf-8
```

Vercel (`vercel.json`):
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

</details>

<details>
<summary><strong>Project Structure</strong></summary>

<br />

```text
src/
├── assets/          # Optimized build-time images (AVIF/WebP via astro:assets)
├── components/
│   ├── layout/      # Header, Footer, SeoHead
│   ├── post/        # ReadingProgress, SeriesBox, TableOfContents, ShareBar, AuthorCard, Lightbox, Giscus
│   └── ui/          # Breadcrumb, CommandPalette, PostList, ProjectGrid, SocialIcon
├── content/
│   ├── posts/       # Markdown / MDX blog posts
│   └── projects/    # Portfolio project entries
├── layouts/         # BaseLayout, PostLayout
├── lib/             # Pure helpers, Zod schemas, SEO graph, OG cards, Markdown plugins
├── pages/           # Routes, /rss.xml, /robots.txt, /llms.txt, /og/*.png, /posts/*.md
└── styles/          # global.css (Tailwind v4 @theme tokens + print stylesheet)
tests/               # Vitest unit tests
docs/                # Preview and PageSpeed screenshots for README
public/              # logo.svg, favicon.svg, apple-touch-icon.png, site.webmanifest
wrangler.jsonc       # Cloudflare Workers Static Assets config
```

</details>

## License

MIT License. See [LICENSE](LICENSE).
