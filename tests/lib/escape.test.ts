import { describe, expect, it } from "vitest";
import { escapeXml, serializeJsonLd } from "../../src/lib/escape.ts";

describe("escape helpers", () => {
  it("escapes all XML special characters", () => {
    expect(escapeXml(`<tag attr="a" other='b'>&</tag>`)).toBe(
      "&lt;tag attr=&quot;a&quot; other=&apos;b&apos;&gt;&amp;&lt;/tag&gt;",
    );
  });

  it("escapes script-tag breakouts and JS line terminators in JSON-LD", () => {
    const payload = {
      headline: "</script><script>alert(1)</script>",
      note: "line\u2028separator\u2029paragraph",
    };

    const serialized = serializeJsonLd(payload);
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(JSON.parse(serialized)).toEqual(payload);
  });

  it("returns null string for undefined", () => {
    expect(serializeJsonLd(undefined)).toBe("null");
  });
});
