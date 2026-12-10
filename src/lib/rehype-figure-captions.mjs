/**
 * Rehype plugin: an image that stands alone in its paragraph and has alt text becomes
 *   <figure><img …><figcaption>alt text</figcaption></figure>
 * so article photos show their caption underneath. Images without alt text are left alone.
 */
const isWhitespace = (n) => n.type === 'text' && !n.value.trim();

function visit(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type === 'element' && child.tagName === 'p') {
      const content = child.children.filter((c) => !isWhitespace(c));
      const img = content[0];
      const alt = img?.properties?.alt;
      if (content.length === 1 && img.type === 'element' && img.tagName === 'img' && typeof alt === 'string' && alt.trim()) {
        return {
          type: 'element',
          tagName: 'figure',
          properties: {},
          children: [
            img,
            { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: alt.trim() }] },
          ],
        };
      }
    }
    visit(child);
    return child;
  });
}

export default function rehypeFigureCaptions() {
  return (tree) => visit(tree);
}
