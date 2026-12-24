export interface ReadingTimeResult {
  minutes: number;
  wordCount: number;
  codeBlocks: number;
}

const WORDS_PER_MINUTE = 200;
const SECONDS_PER_CODE_BLOCK = 8;

const FENCE_OPEN_RE = /^(\s*)(`{3,}|~{3,})/;
const IMPORT_EXPORT_RE = /^\s*(import|export)\s+/;

function countWords(text: string): number {
  const cleaned = text
    // Replace Markdown images with their alt text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    // Replace Markdown links with their visible label
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Drop inline code backticks while keeping identifiers readable
    .replace(/`+/g, " ")
    // Drop remaining simple HTML tags
    .replace(/<[^>]+>/g, " ")
    .trim();

  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter((token) => /[a-zA-Z0-9]/.test(token)).length;
}

/**
 * Estimates reading time using a line-state scanner so fenced code blocks are
 * counted separately from prose and never stripped accidentally.
 */
export function estimateReadingTime(rawMarkdown: string): ReadingTimeResult {
  const lines = rawMarkdown.replace(/\r\n?/g, "\n").split("\n");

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
  let inHtmlComment = false;
  let codeBlocks = 0;
  const proseLines: string[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    let line = lines[i] ?? "";

    if (inFence) {
      const trimmed = line.trimStart();
      const closeRe = new RegExp(`^${fenceChar}{${fenceLength},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        fenceChar = "";
        fenceLength = 0;
      }
      continue;
    }

    // Handle single-line and multi-line HTML comments outside fences.
    if (inHtmlComment) {
      const endIdx = line.indexOf("-->");
      if (endIdx === -1) continue;
      line = line.slice(endIdx + 3);
      inHtmlComment = false;
    }

    while (line.includes("<!--")) {
      const openIdx = line.indexOf("<!--");
      const closeIdx = line.indexOf("-->", openIdx + 4);
      if (closeIdx === -1) {
        line = line.slice(0, openIdx);
        inHtmlComment = true;
        break;
      }
      line = `${line.slice(0, openIdx)} ${line.slice(closeIdx + 3)}`;
    }

    const fenceMatch = FENCE_OPEN_RE.exec(line);
    if (fenceMatch && fenceMatch[2]) {
      inFence = true;
      fenceChar = fenceMatch[2][0] ?? "`";
      fenceLength = fenceMatch[2].length;
      codeBlocks += 1;
      continue;
    }

    if (IMPORT_EXPORT_RE.test(line)) {
      continue;
    }

    proseLines.push(line);
  }

  const wordCount = countWords(proseLines.join("\n"));
  const totalMinutes = wordCount / WORDS_PER_MINUTE + (codeBlocks * SECONDS_PER_CODE_BLOCK) / 60;
  const minutes = Math.max(1, Math.ceil(totalMinutes));

  return { minutes, wordCount, codeBlocks };
}

export function formatReadingTime(minutes: number): string {
  return `${Math.max(1, Math.round(minutes))} min read`;
}
