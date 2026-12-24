const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

/**
 * Validates that a URL uses https:, http:, mailto:, or a single-slash root-relative path.
 * Rejects protocol-relative URLs (//), javascript:, data:, vbscript:, and control chars.
 */
export function isSafeUrl(value: string): boolean {
  if (!value || value !== value.trim() || hasControlChars(value)) {
    return false;
  }

  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }

  try {
    const parsed = new URL(value);
    return ALLOWED_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return isSafeUrl(trimmed) ? trimmed : undefined;
}

/**
 * Validates an Open Graph image override: HTTPS absolute URL or root-relative path.
 */
export function isValidOgImage(value: string): boolean {
  if (!value || value !== value.trim() || hasControlChars(value)) {
    return false;
  }

  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isExternalUrl(value: string): boolean {
  if (!isSafeUrl(value) || value.startsWith("/")) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
