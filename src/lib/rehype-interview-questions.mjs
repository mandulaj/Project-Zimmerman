/**
 * Rehype plugin: a paragraph that is nothing but one italic run,
 *   <p><em>Question?</em></p>
 * gets class="qa-question". Interviews write their questions that way; the article
 * page indents them (only on articles tagged `rozhovor`, so italic paragraphs in an
 * ordinary article stay where they are).
 *
 * An italic first paragraph that does not end in "?" is the intro (as in "Do světa
 * snadno a pomalu"), not a question, and stays flush with the text.
 */
const isWhitespace = (n) => n.type === 'text' && !n.value.trim();
const isElement = (n, tag) => n.type === 'element' && n.tagName === tag;
const textOf = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(textOf).join(''));

export default function rehypeInterviewQuestions() {
  return (tree) => {
    let seenText = false;
    for (const node of tree.children ?? []) {
      if (!isElement(node, 'p')) continue;
      const content = node.children.filter((c) => !isWhitespace(c));
      // A paragraph holding only an image is a photo, not text.
      if (content.length === 1 && isElement(content[0], 'img')) continue;
      const italicOnly = content.length === 1 && isElement(content[0], 'em');
      if (italicOnly && (seenText || textOf(content[0]).trim().endsWith('?'))) {
        const existing = node.properties.className ?? [];
        node.properties.className = [...(Array.isArray(existing) ? existing : [existing]), 'qa-question'];
      }
      seenText = true;
    }
  };
}
