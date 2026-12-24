---
title: "How to Write Posts, Projects, and Enable Comments in Amoeba"
description: "Step-by-step reference for adding posts, projects, optimized images, code blocks, callouts, diagrams, math, and optional Giscus comments."
pubDate: 2026-12-23
tags: ["amoeba", "guide", "markdown"]
series: "Amoeba Guide"
seriesOrder: 2
articleType: "TechArticle"
---

Every post and project in Amoeba is a local Markdown (`.md`) or MDX (`.mdx`) file validated at build time.

## Step 1: Add a New Post

Create a file such as `src/content/posts/my-first-post.md`:

```markdown title="src/content/posts/my-first-post.md"
---
title: "My First Post"
description: "A one-sentence summary used in cards, SEO tags, and RSS."
pubDate: 2026-12-24
tags: ["astro", "notes"]
articleType: "BlogPosting"
---

Write your post content here in standard Markdown.
```

Supported frontmatter fields:

| Field | Required | Behavior |
|---|---|---|
| `title` | Yes | Page heading, `<title>`, and OG card title |
| `description` | Yes | Summary shown on lists, meta tags, RSS, and `/llms.txt` |
| `pubDate` | Yes | Publish date formatted in UTC (`YYYY-MM-DD`) |
| `updatedDate` | No | Shown beside publish date and mapped to `dateModified` |
| `tags` | No | Generates `/tags/<slug>` pages and Related writing matches |
| `draft` | No | When `true`, excluded from routes, search, RSS, sitemap, `/llms.txt`, and series totals |
| `series` | No | Groups multiple published posts into a Series navigation box |
| `seriesOrder` | No | Integer order inside a series (`1`, `2`, `3`, ...) |
| `articleType` | No | `"BlogPosting"` (default) or `"TechArticle"` for JSON-LD |
| `coverImage` | No | Local image path from `src/assets/` optimized to AVIF/WebP |
| `coverAlt` | If `coverImage` set | Alt text required by the schema whenever `coverImage` is used |
| `ogImage` | No | Custom `https://` URL or `/path` overriding `/og/<slug>.png` |

## Step 2: Use Built-In Authoring Features

### Code blocks, tabs, terminal frames, collapse, and diffs

````markdown
```ts title="example.ts" collapse={1-2}
import type { SiteConfig } from "./types";
const version = 1;

export function greet(name: string) {
  return `Hello, ${name} (v${version})`;
}
```

```sh frame="terminal"
npm run build
```

```diff
- const mode = "legacy";
+ const mode = "static";
```
````

Every block renders on the light concrete surface with a `COPY` button that switches to `COPIED`.

### Callouts

Supported types are `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, and `CAUTION`. Append `-` to make a callout collapsed by default, or `+` to make it foldable and open by default:

````markdown
> [!NOTE]
> Standard callout block.

> [!TIP]- Click to expand
> Hidden until opened by the reader.
````

### Mermaid diagrams

Write a `mermaid` fence and Amoeba renders it to inline SVG at build time with zero Chromium dependency. Invalid syntax stops the build and prints the failing file path.

````markdown
```mermaid
flowchart LR
  Markdown --> Astro["Astro Build"] --> Static["dist/"]
```
````

### KaTeX math

Use `$...$` for inline math and `$$...$$` for display math. Currency values such as `$50 and $100` stay plain text.

````markdown
Latency follows $T = T_{cache} + T_{origin}$.

$$
E = mc^2
$$
````

## Step 3: Add Optimized Images (AVIF and WebP)

Put article images inside `src/assets/` instead of `public/` so Astro optimizes them at build time into resized AVIF, WebP, and PNG fallback files with explicit `width` and `height` attributes.

**Option A: Cover image in frontmatter**

```yaml
coverImage: "../../assets/my-diagram.png"
coverAlt: "Architecture diagram showing build steps"
```

**Option B: Inline image in an `.mdx` post**

```mdx
import { Picture } from "astro:assets";
import diagram from "../../assets/my-diagram.png";

<figure>
  <Picture
    src={diagram}
    alt="Architecture diagram showing build steps"
    formats={["avif", "webp"]}
    widths={[480, 768, 960]}
    sizes="(max-width: 768px) 100vw, 65ch"
    loading="lazy"
  />
  <figcaption>Click any article image to open it in the Lightbox.</figcaption>
</figure>
```

Keep SVGs and icons such as `logo.svg` and `favicon.svg` in `public/` so they are copied unchanged.

## Step 4: Add a Project

Create a file such as `src/content/projects/my-project.md`:

```markdown title="src/content/projects/my-project.md"
---
title: "My Project"
summary: "One concise sentence describing what this tool does."
tech: ["TypeScript", "Astro"]
repoUrl: "https://github.com/your-username/my-project"
liveUrl: "https://example.com"
featured: true
order: 1
---
```

Set `featured: true` to pin the project to the homepage. Lower `order` values appear first.

## Step 5: Enable Giscus Comments (Optional)

Comments are disabled by default. To enable them using GitHub Discussions:

1. Open your GitHub repository **Settings** and enable **Discussions**.
2. Install the [Giscus GitHub App](https://github.com/apps/giscus) on that repository.
3. Visit [giscus.app](https://giscus.app), select your repository and Discussion category, and copy the generated `repoId` and `categoryId`.
4. Add the `giscus` block to `src/site.config.ts` and switch `enableGiscus` to `true`:

```ts title="src/site.config.ts"
features: {
  enableGiscus: true,
  // ...other flags
},
giscus: {
  repo: "your-username/your-repo",
  repoId: "YOUR_REPO_ID",
  category: "Announcements",
  categoryId: "YOUR_CATEGORY_ID",
  mapping: "pathname",
  lang: "en",
}
```

## What Amoeba Builds Automatically

- **Open Graph cards:** `1200x630` PNG images generated at `/og/<slug>.png`.
- **Raw Markdown export:** Clean `/posts/<slug>.md` route plus a one-click `Copy .md` button.
- **Static search:** Pagefind index opened with `Cmd+K`, `Ctrl+K`, or `/` after `npm run build`.
- **Feeds and SEO:** `/rss.xml`, `/sitemap-index.xml`, `/robots.txt`, `/llms.txt`, and `@graph` JSON-LD.
- **Print / PDF layout:** Pressing `Ctrl+P` strips chrome, expands `<details>`, and prints clean ink-on-white pages with inline link URLs.
