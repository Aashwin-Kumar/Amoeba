export interface PostDataLike {
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  tags: string[];
  draft: boolean;
  series?: string;
  seriesOrder?: number;
}

export interface PostLike {
  id: string;
  data: PostDataLike;
}

export interface PrevNextEntry<T extends PostLike> {
  prev?: T;
  next?: T;
}

/**
 * Canonical filter and deterministic sort for published posts:
 * excludes drafts, sorts by pubDate descending, then id ascending.
 */
export function filterAndSortPosts<T extends PostLike>(posts: readonly T[]): T[] {
  return posts
    .filter((post) => !post.data.draft)
    .sort((a, b) => {
      const dateDiff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
      if (dateDiff !== 0) return dateDiff;
      return a.id.localeCompare(b.id);
    });
}

export function formatDateUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatLongDateUtc(date: Date, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function toIsoUtc(date: Date): string {
  return date.toISOString();
}

export function getModifiedDate(pubDate: Date, updatedDate?: Date): Date {
  return updatedDate ?? pubDate;
}

/**
 * Builds a single-pass O(n) prev/next lookup map over a newest-first sorted list.
 * `next` points to the newer post (i - 1); `prev` points to the older post (i + 1).
 */
export function buildPrevNextMap<T extends PostLike>(
  sortedPublishedPosts: readonly T[],
): Map<string, PrevNextEntry<T>> {
  const map = new Map<string, PrevNextEntry<T>>();

  for (let i = 0; i < sortedPublishedPosts.length; i++) {
    const current = sortedPublishedPosts[i];
    if (!current) continue;
    map.set(current.id, {
      next: i > 0 ? sortedPublishedPosts[i - 1] : undefined,
      prev: i < sortedPublishedPosts.length - 1 ? sortedPublishedPosts[i + 1] : undefined,
    });
  }

  return map;
}
