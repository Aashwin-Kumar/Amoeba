import { describe, expect, it } from "vitest";
import { buildShareLinks } from "../../src/lib/share.ts";

describe("buildShareLinks", () => {
  it("encodes title and URL across all share targets without third-party SDKs", () => {
    const links = buildShareLinks({
      title: "Caching & Headers: A Practical Guide",
      url: "https://example.com/posts/caching?ref=test",
    });

    const expectedCombined =
      "Caching%20%26%20Headers%3A%20A%20Practical%20Guide%20https%3A%2F%2Fexample.com%2Fposts%2Fcaching%3Fref%3Dtest";

    expect(links.bluesky).toBe(`https://bsky.app/intent/compose?text=${expectedCombined}`);
    expect(links.facebook).toBe(
      "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.com%2Fposts%2Fcaching%3Fref%3Dtest",
    );
    expect(links.threads).toBe(`https://www.threads.net/intent/post?text=${expectedCombined}`);
    expect(links.x).toBe(
      "https://x.com/intent/tweet?text=Caching%20%26%20Headers%3A%20A%20Practical%20Guide&url=https%3A%2F%2Fexample.com%2Fposts%2Fcaching%3Fref%3Dtest",
    );
    expect(links.linkedin).toContain(
      "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fexample.com%2Fposts%2Fcaching%3Fref%3Dtest",
    );
    expect(links.hackerNews).toContain(
      "https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fexample.com%2Fposts%2Fcaching%3Fref%3Dtest",
    );
    expect(links.email.startsWith("mailto:?subject=")).toBe(true);
  });

  it("strips leading @ and appends via handle on X share URL when configured", () => {
    const links = buildShareLinks({
      title: "Hello",
      url: "https://example.com/posts/hello",
      viaHandle: "@demo_dev",
    });

    expect(links.x).toContain("&via=demo_dev");
  });
});
