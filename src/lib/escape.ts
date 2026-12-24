const XML_ENTITY_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => XML_ENTITY_MAP[char] ?? char);
}

/**
 * Serializes JSON safely for embedding inside an inline <script type="application/ld+json">.
 * Escapes angle brackets and JS line terminators to prevent script-tag breakouts.
 */
export function serializeJsonLd(data: unknown): string {
  const raw = JSON.stringify(data);
  if (raw === undefined) {
    return "null";
  }
  return raw
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
