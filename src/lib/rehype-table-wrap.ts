import { visit } from "unist-util-visit";
import type { Element, Root } from "hast";

/**
 * Wraps Markdown `<table>` elements in a scrollable container so wide tables
 * never force horizontal page overflow on narrow viewports.
 */
export function rehypeTableWrap() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "table" || !parent || index === undefined) return;
      if (
        parent.type === "element" &&
        Array.isArray(parent.properties?.className) &&
        parent.properties.className.includes("table-scroll")
      ) {
        return;
      }

      const wrapper: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-scroll"] },
        children: [node],
      };

      parent.children[index] = wrapper;
    });
  };
}
