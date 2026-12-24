---
title: "Cache Invalidation Notes Draft"
description: "Unpublished draft fixture verifying complete exclusion from routes, search, feeds, series totals, and raw exports."
pubDate: 2026-12-15
tags: ["architecture", "draft-only-tag"]
series: "Edge Caching Architecture"
seriesOrder: 4
draft: true
---

This draft fixture intentionally shares the `Edge Caching Architecture` series with published demo posts.

When built for production, this entry must not appear in:

- Generated HTML routes under `/posts/` or `/tags/`
- Series Box totals (Parts 1 and 2 must report `Part X of 2`)
- `sitemap-0.xml`, `rss.xml`, `/llms.txt`, `/og/`, or `/posts/*.md`
- The Pagefind search index
