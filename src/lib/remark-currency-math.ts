import { visit } from "unist-util-visit";
import type { Parent, Root, Text } from "mdast";

interface InlineMathLike {
  type: "inlineMath";
  value: string;
}

const CURRENCY_INNER_RE = /^\d[\d,.]*(?:\s|$)/;
const NEXT_DIGIT_RE = /^\d/;

/**
 * Protects natural English currency pairs such as `$50 and $100` from being
 * misparsed as inline LaTeX math by `remark-math`.
 */
export function remarkCurrencyMath() {
  return (tree: Root) => {
    visit(tree, "inlineMath" as unknown as "text", (rawNode, index, parent) => {
      if (!parent || index === undefined) return;
      const node = rawNode as unknown as InlineMathLike;
      const siblings = (parent as Parent).children;
      const next = siblings[index + 1];

      if (
        CURRENCY_INNER_RE.test(node.value) &&
        next &&
        next.type === "text" &&
        NEXT_DIGIT_RE.test((next as Text).value)
      ) {
        const textNode: Text = {
          type: "text",
          value: `$${node.value}$`,
        };
        siblings[index] = textNode;
      }
    });
  };
}
