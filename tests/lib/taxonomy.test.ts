import { describe, expect, it } from "vitest";
import type { PostLike } from "../../src/lib/posts.ts";
import {
  buildSeriesMap,
  buildTagMap,
  getRelatedPosts,
  getSeriesForPost,
  slugifyTag,
} from "../../src/lib/taxonomy.ts";

function makePost(
  id: string,
  opts: {
    pubDate: string;
    tags?: string[];
    draft?: boolean;
    series?: string;
    seriesOrder?: number;
  },
): PostLike {
  return {
    id,
    data: {
      title: `Title ${id}`,
      description: `Desc ${id}`,
      pubDate: new Date(opts.pubDate),
      tags: opts.tags ?? [],
      draft: opts.draft ?? false,
      series: opts.series,
      seriesOrder: opts.seriesOrder,
    },
  };
}

describe("taxonomy helpers", () => {
  it("groups published series posts, excludes drafts, and orders seriesOrder then pubDate then id", () => {
    const posts = [
      makePost("unordered-b", { pubDate: "2026-01-05T00:00:00Z", series: "  Systems  " }),
      makePost("part-2", { pubDate: "2026-01-10T00:00:00Z", series: "Systems", seriesOrder: 2 }),
      makePost("draft-part-3", {
        pubDate: "2026-01-12T00:00:00Z",
        series: "Systems",
        seriesOrder: 3,
        draft: true,
      }),
      makePost("part-1-tie-b", {
        pubDate: "2026-01-01T00:00:00Z",
        series: "Systems",
        seriesOrder: 1,
      }),
      makePost("part-1-tie-a", {
        pubDate: "2026-01-01T00:00:00Z",
        series: "Systems",
        seriesOrder: 1,
      }),
      makePost("unordered-a", { pubDate: "2026-01-03T00:00:00Z", series: "Systems" }),
    ];

    const seriesMap = buildSeriesMap(posts);
    const group = seriesMap.get("Systems");
    expect(group?.items.map((p) => p.id)).toEqual([
      "part-1-tie-a",
      "part-1-tie-b",
      "part-2",
      "unordered-a",
      "unordered-b",
    ]);

    const part2 = posts[1]!;
    const context = getSeriesForPost(seriesMap, part2);
    expect(context).not.toBeNull();
    expect(context?.partNumber).toBe(3);
    expect(context?.total).toBe(5);
    expect(getSeriesForPost(seriesMap, posts[2]!)).toBeNull();
  });

  it("hides single-post series even if a draft shares the same series name", () => {
    const published = makePost("solo", { pubDate: "2026-02-01T00:00:00Z", series: "Solo Series" });
    const draft = makePost("solo-draft", {
      pubDate: "2026-02-02T00:00:00Z",
      series: "Solo Series",
      draft: true,
    });

    const seriesMap = buildSeriesMap([published, draft]);
    expect(seriesMap.get("Solo Series")?.items).toHaveLength(1);
    expect(getSeriesForPost(seriesMap, published)).toBeNull();
  });

  it("slugifies tags consistently", () => {
    expect(slugifyTag("  Web Performance! ")).toBe("web-performance");
    expect(slugifyTag("Astro 7")).toBe("astro-7");
  });

  it("aggregates tags across published posts only and deduplicates within a post", () => {
    const posts = [
      makePost("p1", { pubDate: "2026-01-01T00:00:00Z", tags: ["Astro", "astro", "TypeScript"] }),
      makePost("p2", { pubDate: "2026-02-01T00:00:00Z", tags: ["Astro", "CSS"] }),
      makePost("p3", { pubDate: "2026-03-01T00:00:00Z", tags: ["Astro", "DraftOnly"], draft: true }),
    ];

    const { bySlug, sorted } = buildTagMap(posts);
    expect(bySlug.get("draftonly")).toBeUndefined();
    expect(bySlug.get("astro")?.count).toBe(2);
    expect(bySlug.get("astro")?.posts.map((p) => p.id)).toEqual(["p2", "p1"]);
    expect(sorted.map((t) => `${t.slug}:${t.count}`)).toEqual([
      "astro:2",
      "css:1",
      "typescript:1",
    ]);
  });

  it("ranks related posts by shared tag count, excludes self and drafts, and respects ties and limits", () => {
    const current = makePost("current", {
      pubDate: "2026-03-01T00:00:00Z",
      tags: ["Astro", "Performance", "CSS"],
    });
    const twoTagsOlder = makePost("two-older", {
      pubDate: "2026-01-10T00:00:00Z",
      tags: ["astro", "css"],
    });
    const twoTagsNewer = makePost("two-newer", {
      pubDate: "2026-02-15T00:00:00Z",
      tags: ["Astro", "Performance"],
    });
    const oneTagTieB = makePost("one-b", {
      pubDate: "2026-02-01T00:00:00Z",
      tags: ["CSS", "css"],
    });
    const oneTagTieA = makePost("one-a", {
      pubDate: "2026-02-01T00:00:00Z",
      tags: ["Performance"],
    });
    const draftMatch = makePost("draft-match", {
      pubDate: "2026-03-02T00:00:00Z",
      tags: ["Astro", "Performance", "CSS"],
      draft: true,
    });
    const unrelated = makePost("unrelated", {
      pubDate: "2026-03-05T00:00:00Z",
      tags: ["Rust"],
    });
    const noTags = makePost("no-tags", {
      pubDate: "2026-03-05T00:00:00Z",
      tags: [],
    });

    const pool = [
      current,
      twoTagsOlder,
      twoTagsNewer,
      oneTagTieB,
      oneTagTieA,
      draftMatch,
      unrelated,
      noTags,
    ];

    expect(getRelatedPosts(pool, current, 4).map((p) => p.id)).toEqual([
      "two-newer",
      "two-older",
      "one-a",
      "one-b",
    ]);
    expect(getRelatedPosts(pool, current, 2).map((p) => p.id)).toEqual([
      "two-newer",
      "two-older",
    ]);
    expect(getRelatedPosts(pool, current, 0)).toEqual([]);
    expect(getRelatedPosts(pool, noTags, 3)).toEqual([]);
  });
});
