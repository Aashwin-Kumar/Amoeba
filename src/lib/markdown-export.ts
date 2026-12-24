import { formatDateUtc } from "./posts.ts";

export interface MarkdownExportInput {
  title: string;
  pubDate: Date;
  updatedDate?: Date;
  canonicalUrl: string;
  tags: readonly string[];
  body: string;
  siteUrl: string;
}

const FENCE_OPEN_RE = /^(\s*)(`{3,}|~{3,})/;
const IMPORT_EXPORT_START_RE = /^\s*(import|export)\s+/;
const CALLOUT_LINE_RE = /^(\s*>\s*)\[!([A-Za-z][A-Za-z0-9_-]*)\][+-]?(?:[ \t]+([^\n]*))?$/;
const SELF_CLOSING_JSX_LINE_RE = /^\s*<[A-Z][A-Za-z0-9_.]*(?:\s[^>]*)?\/>\s*$/;
const MULTILINE_JSX_OPEN_RE = /^\s*<[A-Z][A-Za-z0-9_.]*(?:\s[^>]*)?$/;
const JSX_TAG_RE = /<\/?[A-Z][A-Za-z0-9_.]*(?:\s+[^<>]*)?\/?>/g;
const INLINE_CODE_SPLIT_RE = /(`[^`]+`)/g;
const REL_LINK_RE = /(!?\[[^\]]*\]\()(\/(?!\/)[^)\s]+)(\))/g;

function stripJsxOutsideInlineCode(line: string): string {
  return line
    .split(INLINE_CODE_SPLIT_RE)
    .map((segment) => {
      if (segment.startsWith("`") && segment.endsWith("`")) {
        return segment;
      }
      return segment.replace(JSX_TAG_RE, "");
    })
    .join("");
}

function titleCase(word: string): string {
  const lower = word.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function stripHtmlCommentsOutsideFences(line: string, state: { inComment: boolean }): string {
  let current = line;
  if (state.inComment) {
    const endIdx = current.indexOf("-->");
    if (endIdx === -1) return "";
    current = current.slice(endIdx + 3);
    state.inComment = false;
  }

  let output = "";
  while (current.includes("<!--")) {
    const openIdx = current.indexOf("<!--");
    output += current.slice(0, openIdx);
    const closeIdx = current.indexOf("-->", openIdx + 4);
    if (closeIdx === -1) {
      state.inComment = true;
      return output;
    }
    current = current.slice(closeIdx + 3);
  }

  return output + current;
}

function resolveRootRelativeLinks(line: string, origin: string): string {
  return line.replace(REL_LINK_RE, (_, prefix: string, relPath: string, suffix: string) => {
    return `${prefix}${origin}${relPath}${suffix}`;
  });
}

/**
 * Converts raw `.md`/`.mdx` post body into clean Markdown for `/posts/[slug].md`.
 * Uses a line-state scanner so fenced code blocks are never mutated.
 */
export function exportPostToMarkdown(input: MarkdownExportInput): string {
  const origin = new URL(input.siteUrl).origin;
  const headerLines = [
    `# ${input.title}`,
    "",
    `Published: ${formatDateUtc(input.pubDate)}`,
    ...(input.updatedDate ? [`Updated: ${formatDateUtc(input.updatedDate)}`] : []),
    `Canonical: ${input.canonicalUrl}`,
    ...(input.tags.length > 0 ? [`Tags: ${input.tags.join(", ")}`] : []),
    "",
    "---",
  ];

  const lines = input.body.replace(/\r\n?/g, "\n").split("\n");

  // Strip leading YAML frontmatter if present.
  let startIndex = 0;
  if (lines[0]?.trim() === "---") {
    const closingIndex = lines.findIndex((line, idx) => idx > 0 && line.trim() === "---");
    if (closingIndex !== -1) {
      startIndex = closingIndex + 1;
    }
  }

  let inFence = false;
  let fenceChar = "";
  let fenceLength = 0;
  let inMultilineImportExport = false;
  let inMultilineJsx = false;
  const commentState = { inComment: false };
  const outputLines: string[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const rawLine = lines[i] ?? "";

    if (inFence) {
      outputLines.push(rawLine);
      const trimmed = rawLine.trimStart();
      const closeRe = new RegExp(`^${fenceChar}{${fenceLength},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        fenceChar = "";
        fenceLength = 0;
      }
      continue;
    }

    const fenceMatch = FENCE_OPEN_RE.exec(rawLine);
    if (fenceMatch && fenceMatch[2]) {
      inFence = true;
      fenceChar = fenceMatch[2][0] ?? "`";
      fenceLength = fenceMatch[2].length;
      outputLines.push(rawLine);
      continue;
    }

    // Strip single-line and simple multi-line MDX import/export statements.
    if (inMultilineImportExport) {
      if (rawLine.includes(";") || /\bfrom\s+["'][^"']+["']/.test(rawLine) || rawLine.trim() === "}") {
        inMultilineImportExport = false;
      }
      continue;
    }

    if (IMPORT_EXPORT_START_RE.test(rawLine)) {
      const trimmed = rawLine.trim();
      const opensBlock =
        (trimmed.includes("{") && !trimmed.includes("}")) ||
        /^import\s+[^;]+$/.test(trimmed) && !/\bfrom\s+["'][^"']+["']/.test(trimmed);
      if (opensBlock) {
        inMultilineImportExport = true;
      }
      continue;
    }

    let line = stripHtmlCommentsOutsideFences(rawLine, commentState);
    if (line !== rawLine && line.trim() === "") {
      continue;
    }

    // Drop standalone self-closing JSX components (single-line and multi-line).
    if (inMultilineJsx) {
      if (rawLine.includes("/>") || rawLine.includes(">")) {
        inMultilineJsx = false;
      }
      continue;
    }
    if (SELF_CLOSING_JSX_LINE_RE.test(line)) {
      continue;
    }
    if (MULTILINE_JSX_OPEN_RE.test(line) && !line.includes(">")) {
      inMultilineJsx = true;
      continue;
    }

    // Convert callout markers into readable plain blockquotes.
    const calloutMatch = CALLOUT_LINE_RE.exec(line);
    if (calloutMatch && calloutMatch[1] && calloutMatch[2]) {
      const prefix = calloutMatch[1];
      const customTitle = calloutMatch[3]?.trim();
      const label = customTitle && customTitle.length > 0 ? customTitle : titleCase(calloutMatch[2]);
      outputLines.push(`${prefix}**${label}:**`);
      continue;
    }

    // Strip remaining uppercase JSX component tags without touching inline code or `<https://...>` autolinks.
    line = stripJsxOutsideInlineCode(line);

    // Resolve root-relative links/images against site origin.
    line = resolveRootRelativeLinks(line, origin);

    outputLines.push(line);
  }

  const normalizedBody = outputLines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return `${headerLines.join("\n")}\n\n${normalizedBody}\n`;
}
