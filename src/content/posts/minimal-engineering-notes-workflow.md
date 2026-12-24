---
title: "Minimal Engineering Notes Workflow"
description: "Writing portable Markdown posts with clean raw exports, semantic callouts, and strict frontmatter validation."
pubDate: 2026-12-08
tags: ["markdown", "tooling", "astro"]
articleType: "BlogPosting"
---

Keeping engineering notes in plain Markdown with validated frontmatter makes articles durable across editors, static generators, and automated text consumers.

## Portable Structure

Start every post with a direct one-to-two sentence summary, nest `##` and `###` headings logically, and keep configuration separated from prose. Each published article also exposes a clean raw Markdown endpoint via the `raw .md` link in its metadata strip.

> [!IMPORTANT]
> Validate frontmatter dates, optional URLs, and image alt text with a strict schema at build time so incomplete drafts never break production templates.

> [!CAUTION]
> Never embed secrets, private email addresses, or local filesystem paths inside committed sample posts or build scripts.

> [!NOTE]- Optional frontmatter fields
> Posts accept `updatedDate`, `series`, `seriesOrder`, `articleType` (`BlogPosting` or `TechArticle`), `ogImage`, `coverImage`, and `coverAlt`.

## Tag Organization

Keep tags short, consistent, and lowercase kebab-case (`architecture`, `http`, `performance`). Sparse single-post tags can automatically opt out of search indexing by raising `tagNoindexMinPosts` in `src/site.config.ts`.
