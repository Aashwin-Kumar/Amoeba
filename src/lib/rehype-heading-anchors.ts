import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import type { Element, Root } from "hast";

export interface HeadingAnchorsOptions {
  enabled?: boolean;
}

/**
 * Appends accessible `#` permalink anchors inside `h2` and `h3` headings that
 * already carry an `id` attribute.
 */
export function rehypeHeadingAnchors(options: HeadingAnchorsOptions = {}) {
  const enabled = options.enabled ?? true;
  if (!enabled) {
    return () => {};
  }

  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = node.properties?.id;
      if (typeof id !== "string" || id.length === 0) return;

      const label = toString(node).trim();
      if (!label) return;

      node.children.push({
        type: "element",
        tagName: "a",
        properties: {
          href: `#${id}`,
          className: ["heading-anchor"],
          ariaLabel: `Link to section: ${label}`,
        },
        children: [{ type: "text", value: "#" }],
      });
    });
  };
}
