import { describe, expect, it, vi } from "vitest";
import { isGiscusConfigured, validateSiteConfig } from "../../src/lib/config.ts";

const baseConfig = {
  siteUrl: "https://example.com",
  title: "Demo Theme",
  description: "Minimal developer blog.",
  author: {
    name: "Demo Author",
    role: "Engineer",
    bio: "Writing about software.",
    email: "hello@example.com",
  },
  navLinks: [{ label: "Writing", href: "/posts" }],
  socialLinks: [{ label: "GitHub", url: "https://github.com/example", icon: "github" }],
  features: {
    enableGiscus: false,
    enableLightbox: true,
    enableRawMarkdown: true,
    enableLlmsTxt: true,
    enableHeadingAnchors: true,
  },
};

describe("site config validation", () => {
  it("accepts a valid configuration and applies defaults", () => {
    const warn = vi.fn();
    const config = validateSiteConfig(baseConfig, warn);
    expect(config.locale).toBe("en-US");
    expect(config.language).toBe("en");
    expect(config.postsPerPage).toBe(10);
    expect(config.tagNoindexMinPosts).toBe(1);
    expect(isGiscusConfigured(config)).toBe(false);
    expect(warn).not.toHaveBeenCalled();
  });

  it("allows http://localhost for local checks", () => {
    const config = validateSiteConfig({ ...baseConfig, siteUrl: "http://localhost:4321" });
    expect(config.siteUrl).toBe("http://localhost:4321");
  });

  it("rejects non-https remote siteUrl and malformed URLs", () => {
    expect(() => validateSiteConfig({ ...baseConfig, siteUrl: "http://example.com" })).toThrow(
      /siteUrl/,
    );
    expect(() => validateSiteConfig({ ...baseConfig, siteUrl: "not-a-url" })).toThrow(/siteUrl/);
  });

  it("rejects unsafe social link URLs", () => {
    expect(() =>
      validateSiteConfig({
        ...baseConfig,
        socialLinks: [{ label: "Bad", url: "javascript:alert(1)", icon: "globe" }],
      }),
    ).toThrow(/socialLinks/);
  });

  it("warns without throwing when enableGiscus is true without giscus settings", () => {
    const warn = vi.fn();
    const config = validateSiteConfig(
      {
        ...baseConfig,
        features: { ...baseConfig.features, enableGiscus: true },
      },
      warn,
    );
    expect(warn).toHaveBeenCalledTimes(1);
    expect(isGiscusConfigured(config)).toBe(false);
  });

  it("reports giscus configured when enabled with all required fields", () => {
    const warn = vi.fn();
    const config = validateSiteConfig(
      {
        ...baseConfig,
        features: { ...baseConfig.features, enableGiscus: true },
        giscus: {
          repo: "example/repo",
          repoId: "R_123",
          category: "Comments",
          categoryId: "DIC_456",
        },
      },
      warn,
    );
    expect(warn).not.toHaveBeenCalled();
    expect(isGiscusConfigured(config)).toBe(true);
    expect(config.giscus?.mapping).toBe("pathname");
  });
});
