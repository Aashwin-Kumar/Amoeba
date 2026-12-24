import { renderMermaidSVG } from "beautiful-mermaid";
import { fromHtml } from "hast-util-from-html";
import { visit } from "unist-util-visit";
import type { Code, Root } from "mdast";
import type { VFile } from "vfile";

interface HastElementLike {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastElementLike[];
}

function normalizeBrutalistSvg(node: HastElementLike): void {
  if (node.type === "element") {
    node.properties = node.properties ?? {};
    if (node.tagName === "svg") {
      node.properties["data-no-lightbox"] = "true";
      node.properties.role = "presentation";
    }
    if (node.tagName === "rect") {
      node.properties.rx = "0";
      node.properties.ry = "0";
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      normalizeBrutalistSvg(child);
    }
  }
}

/**
 * Renders ```mermaid code fences into build-time inline SVGs styled with Warm
 * Concrete tokens via `beautiful-mermaid` (pure JS/TS, zero Chromium runtime).
 * Fails the build loudly with the offending file path on syntax errors.
 */
export function remarkMermaid() {
  return (tree: Root, file: VFile) => {
    visit(tree, "code", (node: Code, index, parent) => {
      if (!parent || index === undefined || node.lang?.toLowerCase() !== "mermaid") {
        return;
      }

      const sourcePath = file.path || file.history[0] || "unknown file";
      let svg: string;

      try {
        svg = renderMermaidSVG(node.value, {
          bg: "#f5f3ee",
          fg: "#1f1e1c",
          surface: "#eae6df",
          border: "#1f1e1c",
          line: "#1f1e1c",
          muted: "#52504a",
          accent: "#b91c1c",
          font: "Geist Sans, system-ui, sans-serif",
          transparent: false,
        });
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        throw new Error(`[remark-mermaid] Invalid Mermaid diagram in ${sourcePath}: ${reason}`);
      }

      const fragment = fromHtml(svg, { fragment: true, space: "svg" }) as unknown as {
        children: HastElementLike[];
      };
      for (const child of fragment.children) {
        normalizeBrutalistSvg(child);
      }

      const figureNode = {
        type: "mermaidFigure",
        data: {
          hName: "figure",
          hProperties: {
            className: ["mermaid-figure"],
            role: "img",
            ariaLabel: "Mermaid diagram",
          },
          hChildren: [
            {
              type: "element",
              tagName: "div",
              properties: { className: ["mermaid-scroll"] },
              children: fragment.children,
            },
          ],
        },
        children: [],
      };

      (parent.children as unknown[])[index] = figureNode;
    });
  };
}
