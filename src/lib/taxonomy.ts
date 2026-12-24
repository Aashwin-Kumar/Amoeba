import type { PostLike } from "./posts.ts";

export interface SeriesGroup<T extends PostLike> {
  name: string;
  items: T[];
}

export interface SeriesContext<T extends PostLike> {
  name: string;
  items: T[];
  currentIndex: number;
  partNumber: number;
  total: number;
}

export interface TagBucket<T extends PostLike> {
  slug: string;
  label: string;
  posts: T[];
  count: number;
}

export interface TagMapResult<T extends PostLike> {
  bySlug: Map<string, TagBucket<T>>;
  sorted: TagBucket<T>[];
}

export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Single-pass O(n) grouping of published posts by normalized series name.
 * Ordered entries (`seriesOrder` defined) precede unordered entries; ties fall
 * back to `pubDate` ascending, then `id` ascending.
 */
export function buildSeriesMap<T extends PostLike>(posts: readonly T[]): Map<string, SeriesGroup<T>> {
  const groups = new Map<string, SeriesGroup<T>>();

  for (const post of posts) {
    if (post.data.draft) continue;
    const rawSeries = post.data.series?.trim();
    if (!rawSeries) continue;

    const existing = groups.get(rawSeries);
    if (existing) {
      existing.items.push(post);
    } else {
      groups.set(rawSeries, { name: rawSeries, items: [post] });
    }
  }

  for (const group of groups.values()) {
    group.items.sort((a, b) => {
      const aOrder = a.data.seriesOrder;
      const bOrder = b.data.seriesOrder;

      if (aOrder !== undefined && bOrder !== undefined && aOrder !== bOrder) {
        return aOrder - bOrder;
      }
      if ((aOrder !== undefined) !== (bOrder !== undefined)) {
        return aOrder !== undefined ? -1 : 1;
      }

      const dateDiff = a.data.pubDate.getTime() - b.data.pubDate.getTime();
      if (dateDiff !== 0) return dateDiff;
      return a.id.localeCompare(b.id);
    });
  }

  return groups;
}

/**
 * Returns series navigation context for a post, or null if the post has no series
 * or the series contains fewer than 2 published posts (avoiding "Part 1 of 1").
 */
export function getSeriesForPost<T extends PostLike>(
  seriesMap: Map<string, SeriesGroup<T>>,
  post: T,
): SeriesContext<T> | null {
  if (post.data.draft) return null;
  const rawSeries = post.data.series?.trim();
  if (!rawSeries) return null;

  const group = seriesMap.get(rawSeries);
  if (!group || group.items.length < 2) return null;

  const currentIndex = group.items.findIndex((item) => item.id === post.id);
  if (currentIndex === -1) return null;

  return {
    name: group.name,
    items: group.items,
    currentIndex,
    partNumber: currentIndex + 1,
    total: group.items.length,
  };
}

/**
 * Single-pass O(n) aggregation of published posts by tag slug.
 * Posts within each bucket are ordered newest-first; buckets are sorted by count
 * descending, then slug ascending.
 */
export function buildTagMap<T extends PostLike>(posts: readonly T[]): TagMapResult<T> {
  const bySlug = new Map<string, TagBucket<T>>();

  for (const post of posts) {
    if (post.data.draft) continue;

    const seenInPost = new Set<string>();
    for (const rawTag of post.data.tags) {
      const label = rawTag.trim();
      const slug = slugifyTag(label);
      if (!slug || seenInPost.has(slug)) continue;
      seenInPost.add(slug);

      const existing = bySlug.get(slug);
      if (existing) {
        existing.posts.push(post);
        existing.count += 1;
      } else {
        bySlug.set(slug, { slug, label, posts: [post], count: 1 });
      }
    }
  }

  for (const bucket of bySlug.values()) {
    bucket.posts.sort((a, b) => {
      const dateDiff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
      if (dateDiff !== 0) return dateDiff;
      return a.id.localeCompare(b.id);
    });
  }

  const sorted = Array.from(bySlug.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.slug.localeCompare(b.slug);
  });

  return { bySlug, sorted };
}

/**
 * Returns up to `limit` published posts ranked by shared normalized tag slugs.
 * Ties break by `pubDate` descending, then `id` ascending.
 */
export function getRelatedPosts<T extends PostLike>(
  posts: readonly T[],
  currentPost: T,
  limit = 3,
): T[] {
  if (limit <= 0) return [];

  const currentTags = new Set<string>();
  for (const rawTag of currentPost.data.tags) {
    const slug = slugifyTag(rawTag);
    if (slug) currentTags.add(slug);
  }
  if (currentTags.size === 0) return [];

  const scored: Array<{ post: T; score: number }> = [];

  for (const post of posts) {
    if (post.data.draft || post.id === currentPost.id) continue;

    const seen = new Set<string>();
    let score = 0;
    for (const rawTag of post.data.tags) {
      const slug = slugifyTag(rawTag);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      if (currentTags.has(slug)) score += 1;
    }

    if (score > 0) {
      scored.push({ post, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const dateDiff = b.post.data.pubDate.getTime() - a.post.data.pubDate.getTime();
    if (dateDiff !== 0) return dateDiff;
    return a.post.id.localeCompare(b.post.id);
  });

  return scored.slice(0, limit).map((entry) => entry.post);
}
