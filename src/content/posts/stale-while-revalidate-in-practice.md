---
title: "Stale-While-Revalidate in Practice"
description: "Balancing tail latency against content freshness with bounded background revalidation and simple queuing math."
pubDate: 2026-10-28
updatedDate: 2026-11-12
tags: ["architecture", "performance", "astro"]
series: "Edge Caching Architecture"
seriesOrder: 2
articleType: "TechArticle"
---

The `stale-while-revalidate` directive hides cache-refresh latency from readers by serving a slightly aged response in $O(1)$ time while refreshing the entry asynchronously in the background.

## Core Mechanism

When a cached object passes `max-age` but remains inside its `stale-while-revalidate` window, the edge proxy returns the stored bytes immediately and triggers one background fetch.

### Verifying Headers Locally

Run a quick header inspection command against a preview build or deployed URL:

```bash frame="terminal" title="Verify headers"
curl -sI https://example.com/posts/http-caching-layer-design
curl -sI https://example.com/_astro/global.css
```

### Bounded Revalidation Policy

The collapsible module below parses a header entry and decides whether to serve fresh, serve stale while refreshing, or block for origin revalidation:

```ts title="swr-middleware.ts" collapse={5-14}
export type CacheDecision = "fresh" | "stale-revalidate" | "miss";

export function evaluateCacheAge(
  ageSeconds: number,
  maxAge: number,
  swrWindow: number,
): CacheDecision {
  if (!Number.isFinite(ageSeconds) || ageSeconds < 0) {
    return "miss";
  }
  if (ageSeconds <= maxAge) {
    return "fresh";
  }
  if (ageSeconds <= maxAge + swrWindow) {
    return "stale-revalidate";
  }
  return "miss";
}
```

## Expected Latency Model

Let $p_h$ be the fresh hit ratio, $p_s$ the stale-window hit ratio, $T_e$ the edge read time, and $T_o$ the origin fetch latency. The expected reader-visible response time is:

$$
E[T] = (p_h + p_s) \cdot T_e + (1 - p_h - p_s) \cdot (T_e + T_o)
$$

Because $T_e \ll T_o$, shifting misses into the stale window collapses tail spikes during traffic bursts without adding application servers.

## Operational Trade-offs

Keep `stale-while-revalidate` windows proportional to how quickly you need corrections to propagate. For immutable technical notes, a 60-second `max-age` paired with a 300-second stale window gives readers fast loads while bounding staleness to a few minutes.
