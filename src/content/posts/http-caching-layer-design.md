---
title: "HTTP Caching Layer Design"
description: "Practical Cache-Control policies, immutable asset fingerprints, and edge request routing for static-first web applications."
pubDate: 2026-10-14
tags: ["architecture", "http", "performance"]
series: "Edge Caching Architecture"
seriesOrder: 1
articleType: "BlogPosting"
---

Separating HTML revalidation from fingerprinted asset immutability lets static sites stay fresh on deploy while serving repeat visits directly from edge caches.

## Policy Boundaries

Every static deployment mixes two categories of responses: entry documents whose URLs stay stable across builds, and hashed assets whose filenames change whenever bytes change. Treating both with the same `Cache-Control` header either serves stale pages or wastes origin bandwidth.

> [!NOTE]
> HTML documents should always revalidate quickly so deploys take effect immediately, while content-hashed scripts, styles, and fonts can safely use a one-year immutable lifetime.

> [!TIP] Verify headers directly from production
> Inspect `cf-cache-status`, `x-vercel-cache`, or `age` alongside `cache-control` before tuning TTL values.

### Choosing Response Headers

Below is a minimal helper contrasting a conservative asset policy with an immutable hashed-asset rule:

```ts title="cache-policy.ts" {3} del={6} ins={7}
export function cacheControlFor(pathname: string): string {
  if (pathname.endsWith(".html") || pathname === "/") {
    return "public, max-age=0, must-revalidate";
  }

  return "public, max-age=3600";
  return "public, max-age=31536000, immutable";
}
```

> [!WARNING]
> Never mark an unhashed file path as `immutable`. Once a browser caches an unhashed asset for a year, changing the file on the server will not update returning visitors until the cache entry expires.

## Request Flow Through the Edge

```mermaid
flowchart LR
  A[Browser Request] --> B{Edge Cache}
  B -->|Hit| C[Serve Cached Bytes]
  B -->|Miss| D[Static Origin]
  D --> E[Store With Policy]
  E --> C
```

### Budget Sanity Check

For low-to-moderate engineering blogs, custom domain DNS and static edge hosting typically cost between $50 and $100 per year at most, and often stay entirely within free static tiers.

In Part 2 of this series, we layer `stale-while-revalidate` math, bounded middleware code, and build-time checks on top of this foundation.
