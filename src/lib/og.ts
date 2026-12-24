import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori, { type Font } from "satori";
import { slugifyTag } from "./taxonomy.ts";

export interface OgCardInput {
  title: string;
  siteTitle: string;
  siteDomain: string;
  eyebrow?: string;
  dateLabel?: string;
  tags?: readonly string[];
}

export interface OgTitleLayout {
  fontSize: number;
  lines: string[];
}

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const MAX_LINES = 3;

export function limitOgTags(tags: readonly string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const tag of tags) {
    const slug = slugifyTag(tag);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    result.push(`#${slug}`);
    if (result.length === 3) break;
  }
  return result;
}

/**
 * Steps OG card title font size down by character length and wraps/clamps to
 * 3 lines with ellipsis so headlines never collide with the card footer.
 */
export function getOgTitleLayout(rawTitle: string): OgTitleLayout {
  const title = rawTitle.trim().replace(/\s+/g, " ");
  const len = title.length;

  let fontSize = 64;
  let maxCharsPerLine = 22;

  if (len > 75) {
    fontSize = 42;
    maxCharsPerLine = 34;
  } else if (len > 40) {
    fontSize = 52;
    maxCharsPerLine = 27;
  }

  const words = title.split(" ").filter(Boolean);
  const lines: string[] = [];
  let current = "";
  let truncated = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? "";
    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
      continue;
    }

    if (lines.length === MAX_LINES - 1) {
      const remaining = current ? `${current} ${word}` : word;
      current =
        remaining.length > maxCharsPerLine
          ? `${remaining.slice(0, Math.max(1, maxCharsPerLine - 1)).trimEnd()}…`
          : remaining;
      truncated = i < words.length - 1 || remaining.length > maxCharsPerLine;
      break;
    }

    if (current) {
      lines.push(current);
      current = word.length > maxCharsPerLine ? `${word.slice(0, maxCharsPerLine - 1)}…` : word;
    } else {
      lines.push(`${word.slice(0, maxCharsPerLine - 1)}…`);
      current = "";
    }
  }

  if (current) {
    if (truncated && !current.endsWith("…")) {
      current =
        current.length >= maxCharsPerLine
          ? `${current.slice(0, maxCharsPerLine - 1).trimEnd()}…`
          : `${current}…`;
    }
    lines.push(current);
  }

  return {
    fontSize,
    lines: lines.slice(0, MAX_LINES),
  };
}

let cachedFonts: Font[] | null = null;

function loadOgFonts(): Font[] {
  if (cachedFonts) return cachedFonts;

  const root = process.cwd();
  const readFont = (relPath: string): Buffer => {
    const abs = path.join(root, relPath);
    if (!fs.existsSync(abs)) {
      throw new Error(`[og] Missing local font file required for Satori: ${abs}`);
    }
    return fs.readFileSync(abs);
  };

  cachedFonts = [
    {
      name: "Geist Sans",
      data: readFont("node_modules/@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff"),
      weight: 400,
      style: "normal",
    },
    {
      name: "Geist Sans",
      data: readFont("node_modules/@fontsource/geist-sans/files/geist-sans-latin-700-normal.woff"),
      weight: 700,
      style: "normal",
    },
    {
      name: "Geist Sans",
      data: readFont("node_modules/@fontsource/geist-sans/files/geist-sans-latin-800-normal.woff"),
      weight: 800,
      style: "normal",
    },
    {
      name: "Geist Mono",
      data: readFont("node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff"),
      weight: 400,
      style: "normal",
    },
    {
      name: "Geist Mono",
      data: readFont("node_modules/@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff"),
      weight: 500,
      style: "normal",
    },
  ];

  return cachedFonts;
}

export async function renderOgPng(input: OgCardInput): Promise<Uint8Array> {
  const fonts = loadOgFonts();
  const { fontSize, lines } = getOgTitleLayout(input.title);
  const tags = limitOgTags(input.tags ?? []);
  const eyebrow = (input.eyebrow ?? input.siteTitle).toUpperCase();

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          width: `${OG_WIDTH}px`,
          height: `${OG_HEIGHT}px`,
          backgroundColor: "#f5f3ee",
          padding: "36px",
          fontFamily: "Geist Sans",
          color: "#1f1e1c",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: "100%",
                height: "100%",
                border: "2px solid #1f1e1c",
                backgroundColor: "#f5f3ee",
              },
              children: [
                // Top architectural header bar
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      height: "64px",
                      padding: "0 36px",
                      backgroundColor: "#e2ddd4",
                      borderBottom: "2px solid #1f1e1c",
                      fontFamily: "Geist Mono",
                      fontSize: "20px",
                      fontWeight: 500,
                      letterSpacing: "0.06em",
                    },
                    children: [
                      {
                        type: "div",
                        props: {
                          style: { display: "flex", alignItems: "center", gap: "14px" },
                          children: [
                            {
                              type: "div",
                              props: {
                                style: {
                                  width: "14px",
                                  height: "14px",
                                  backgroundColor: "#ff1a10",
                                },
                              },
                            },
                            { type: "span", props: { children: eyebrow } },
                          ],
                        },
                      },
                      {
                        type: "span",
                        props: {
                          style: { color: "#52504a", fontSize: "18px" },
                          children: input.siteDomain,
                        },
                      },
                    ],
                  },
                },
                // Main headline block
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      flex: 1,
                      padding: "40px 44px",
                      gap: "6px",
                    },
                    children: lines.map((line) => ({
                      type: "div",
                      props: {
                        style: {
                          fontSize: `${fontSize}px`,
                          fontWeight: 800,
                          lineHeight: 1.1,
                          letterSpacing: "-0.03em",
                          color: "#1f1e1c",
                        },
                        children: line,
                      },
                    })),
                  },
                },
                // Bottom metadata bar
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      height: "76px",
                      padding: "0 36px",
                      backgroundColor: "#eae6df",
                      borderTop: "2px solid #1f1e1c",
                      fontFamily: "Geist Mono",
                      fontSize: "20px",
                      color: "#52504a",
                    },
                    children: [
                      {
                        type: "div",
                        props: {
                          style: { display: "flex", alignItems: "center", gap: "20px" },
                          children: [
                            {
                              type: "span",
                              props: {
                                style: { color: "#1f1e1c", fontWeight: 500 },
                                children: input.siteTitle,
                              },
                            },
                            ...(input.dateLabel
                              ? [
                                  {
                                    type: "span",
                                    props: {
                                      style: { color: "#52504a" },
                                      children: input.dateLabel,
                                    },
                                  },
                                ]
                              : []),
                          ],
                        },
                      },
                      {
                        type: "div",
                        props: {
                          style: {
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            color: "#b91c1c",
                            fontSize: "19px",
                            fontWeight: 500,
                          },
                          children: tags.map((tag) => ({
                            type: "span",
                            props: { children: tag },
                          })),
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    } as Parameters<typeof satori>[0],
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fonts,
    },
  );

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: "width",
      value: OG_WIDTH,
    },
  });

  return resvg.render().asPng();
}
