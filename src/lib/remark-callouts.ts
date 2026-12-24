import { visit } from "unist-util-visit";
import type { Blockquote, PhrasingContent, Root, Text } from "mdast";

type CalloutKind = "note" | "tip" | "important" | "warning" | "caution";

const KNOWN_TYPES = new Set<CalloutKind>(["note", "tip", "important", "warning", "caution"]);
const CALLOUT_HEADER_RE = /^\[!([A-Za-z][A-Za-z0-9_-]*)\]([+-])?(?:[ \t]+([^\n]*))?(?:\n([\s\S]*))?$/;

interface HastNode {
  type: "element" | "text";
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function getCalloutIcon(kind: CalloutKind): HastNode {
  let pathChildren: HastNode[];

  switch (kind) {
    case "tip":
      pathChildren = [
        { type: "element", tagName: "path", properties: { d: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2z" }, children: [] },
      ];
      break;
    case "important":
      pathChildren = [
        { type: "element", tagName: "path", properties: { d: "M12 9v4M12 17h.01" }, children: [] },
        { type: "element", tagName: "rect", properties: { x: 3, y: 3, width: 18, height: 18 }, children: [] },
      ];
      break;
    case "warning":
      pathChildren = [
        { type: "element", tagName: "path", properties: { d: "M12 3l10 18H2L12 3zM12 10v4M12 18h.01" }, children: [] },
      ];
      break;
    case "caution":
      pathChildren = [
        { type: "element", tagName: "path", properties: { d: "M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86L7.86 2zM12 8v4M12 16h.01" }, children: [] },
      ];
      break;
    default:
      pathChildren = [
        { type: "element", tagName: "circle", properties: { cx: 12, cy: 12, r: 9 }, children: [] },
        { type: "element", tagName: "path", properties: { d: "M12 11v5M12 8h.01" }, children: [] },
      ];
  }

  return {
    type: "element",
    tagName: "svg",
    properties: {
      className: ["callout-icon"],
      width: 15,
      height: 15,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "square",
      strokeLinejoin: "miter",
      ariaHidden: "true",
    },
    children: pathChildren,
  };
}

/**
 * Transforms Obsidian / GitHub-style blockquote callouts (`> [!NOTE]`) into
 * semantic `<aside>` or foldable `<details>` HAST elements compatible with both
 * `.md` and `.mdx`.
 */
export function remarkCallouts() {
  return (tree: Root) => {
    visit(tree, "blockquote", (node: Blockquote) => {
      const firstChild = node.children[0];
      if (!firstChild || firstChild.type !== "paragraph") return;

      const firstInline = firstChild.children[0];
      if (!firstInline || firstInline.type !== "text") return;

      const match = CALLOUT_HEADER_RE.exec(firstInline.value);
      if (!match || !match[1]) return;

      const rawType = match[1].toLowerCase();
      const foldMarker = match[2]; // '+' | '-' | undefined
      const customTitle = match[3]?.trim();
      const remainderInSameText = match[4];

      const kind: CalloutKind = KNOWN_TYPES.has(rawType as CalloutKind)
        ? (rawType as CalloutKind)
        : "note";
      const label = customTitle && customTitle.length > 0 ? customTitle : rawType.toUpperCase();

      const bodyChildren: Blockquote["children"] = [];

      // Rebuild the first paragraph without the `[!TYPE]` header line.
      const remainingInline: PhrasingContent[] = [];
      if (remainderInSameText !== undefined && remainderInSameText.length > 0) {
        const nextText: Text = { type: "text", value: remainderInSameText };
        remainingInline.push(nextText);
      }

      const trailingInlines = firstChild.children.slice(1);
      // If a soft/hard line break immediately followed the marker line, drop it.
      if (remainingInline.length === 0 && trailingInlines[0]?.type === "break") {
        trailingInlines.shift();
      }
      remainingInline.push(...trailingInlines);

      if (remainingInline.length > 0) {
        bodyChildren.push({
          type: "paragraph",
          children: remainingInline,
        });
      }

      for (let i = 1; i < node.children.length; i++) {
        const child = node.children[i];
        if (child && child.type !== "definition") {
          bodyChildren.push(child);
        }
      }

      const isFoldable = foldMarker === "+" || foldMarker === "-";
      const titleTag = isFoldable ? "summary" : "p";

      const titleNode = {
        type: "calloutTitle" as unknown as "paragraph",
        data: {
          hName: titleTag,
          hProperties: { className: ["callout-title"] },
          hChildren: [
            getCalloutIcon(kind),
            {
              type: "element",
              tagName: "span",
              properties: { className: ["callout-label"] },
              children: [{ type: "text", value: label }],
            },
          ],
        },
        children: [] as PhrasingContent[],
      };

      const bodyWrapper = {
        type: "calloutBody" as unknown as "blockquote",
        data: {
          hName: "div",
          hProperties: { className: ["callout-body"] },
        },
        children: bodyChildren,
      };

      const mutableNode = node as unknown as {
        data?: Record<string, unknown>;
        children: unknown[];
      };

      mutableNode.data = {
        ...(mutableNode.data ?? {}),
        hName: isFoldable ? "details" : "aside",
        hProperties: isFoldable
          ? {
              className: ["callout", `callout-${kind}`],
              ...(foldMarker === "+" ? { open: true } : {}),
            }
          : {
              className: ["callout", `callout-${kind}`],
              ariaLabel: label,
            },
      };

      mutableNode.children =
        bodyChildren.length > 0 ? [titleNode, bodyWrapper] : [titleNode];
    });
  };
}
