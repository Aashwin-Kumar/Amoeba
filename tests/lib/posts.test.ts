import { describe, expect, it } from "vitest";
import {
  buildPrevNextMap,
  filterAndSortPosts,
  formatDateUtc,
  formatLongDateUtc,
  getModifiedDate,
  type PostLike,
} from "../../src/lib/posts.ts";

function makePost(id: string, pubDate: string, draft = false, updatedDate?: string): PostLike {
  return {
    id,
    data: {
      title: `Post ${id}`,
      description: `Description ${id}`,
      pubDate: new Date(pubDate),
      updatedDate: updatedDate ? new Date(updatedDate) : undefined,
      tags: [],
      draft,
    },
  };
}

describe("posts helpers", () => {
  it("excludes drafts and sorts newest-first with id ascending tie-breaker", () => {
    const input = [
      makePost("b-post", "2026-05-10T00:00:00.000Z"),
      makePost("draft-post", "2026-12-01T00:00:00.000Z", true),
      makePost("a-post", "2026-05-10T00:00:00.000Z"),
      makePost("latest", "2026-06-01T00:00:00.000Z"),
    ];

    const result = filterAndSortPosts(input);
    expect(result.map((p) => p.id)).toEqual(["latest", "a-post", "b-post"]);
  });

  it("formats dates deterministically in UTC across day boundaries", () => {
    const date = new Date("2026-12-31T23:30:00.000Z");
    expect(formatDateUtc(date)).toBe("2026-12-31");
    expect(formatLongDateUtc(date, "en-US")).toBe("Dec 31, 2026");
  });

  it("derives modified date strictly from updatedDate ?? pubDate", () => {
    const pub = new Date("2026-01-01T00:00:00.000Z");
    const upd = new Date("2026-02-15T00:00:00.000Z");
    expect(getModifiedDate(pub)).toBe(pub);
    expect(getModifiedDate(pub, upd)).toBe(upd);
  });

  it("builds a single-pass prev/next map for newest-first posts", () => {
    const sorted = [
      makePost("newest", "2026-03-01T00:00:00.000Z"),
      makePost("middle", "2026-02-01T00:00:00.000Z"),
      makePost("oldest", "2026-01-01T00:00:00.000Z"),
    ];

    const map = buildPrevNextMap(sorted);
    expect(map.get("newest")?.next).toBeUndefined();
    expect(map.get("newest")?.prev?.id).toBe("middle");
    expect(map.get("middle")?.next?.id).toBe("newest");
    expect(map.get("middle")?.prev?.id).toBe("oldest");
    expect(map.get("oldest")?.next?.id).toBe("middle");
    expect(map.get("oldest")?.prev).toBeUndefined();
  });
});
