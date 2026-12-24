import { describe, expect, it } from "vitest";
import { isExternalUrl, isSafeUrl, isValidOgImage, sanitizeUrl } from "../../src/lib/url.ts";

describe("url helpers", () => {
  it("allows https, http, mailto, and root-relative paths", () => {
    expect(isSafeUrl("https://example.com/posts")).toBe(true);
    expect(isSafeUrl("http://localhost:4321")).toBe(true);
    expect(isSafeUrl("mailto:hello@example.com")).toBe(true);
    expect(isSafeUrl("/posts/hello-world")).toBe(true);
    expect(isSafeUrl("/")).toBe(true);
  });

  it("rejects unsafe protocols, protocol-relative URLs, whitespace, and control chars", () => {
    expect(isSafeUrl("")).toBe(false);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeUrl("vbscript:msgbox(1)")).toBe(false);
    expect(isSafeUrl("//evil.com/path")).toBe(false);
    expect(isSafeUrl(" https://example.com")).toBe(false);
    expect(isSafeUrl("https://example.com\n")).toBe(false);
    expect(isSafeUrl("relative/path")).toBe(false);
  });

  it("sanitizes URLs cleanly", () => {
    expect(sanitizeUrl("  https://example.com  ")).toBe("https://example.com");
    expect(sanitizeUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeUrl(undefined)).toBeUndefined();
  });

  it("validates ogImage overrides strictly", () => {
    expect(isValidOgImage("/og/custom.png")).toBe(true);
    expect(isValidOgImage("https://example.com/card.png")).toBe(true);
    expect(isValidOgImage("http://example.com/card.png")).toBe(false);
    expect(isValidOgImage("//cdn.example.com/card.png")).toBe(false);
    expect(isValidOgImage("data:image/png;base64,abc")).toBe(false);
  });

  it("detects external http(s) URLs", () => {
    expect(isExternalUrl("https://example.com")).toBe(true);
    expect(isExternalUrl("http://example.com")).toBe(true);
    expect(isExternalUrl("/about")).toBe(false);
    expect(isExternalUrl("mailto:hello@example.com")).toBe(false);
  });
});
