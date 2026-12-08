// Helpers for a news post's summary. The summary field is optional in Sanity;
// when it is empty, the site and the Studio's "Generate" button build one from
// the start of the article body.

/** Plain text of a Portable Text body (paragraph blocks only). */
export function portableTextToPlain(blocks: unknown): string {
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter((block) => block?._type === 'block')
    .map((block) => (block.children ?? []).map((child: { text?: string }) => child.text ?? '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Shorten text to at most `max` characters. Prefers the last full sentence that fits
 * (if it is reasonably long), otherwise cuts at a word boundary and adds an ellipsis.
 */
export function truncateSummary(text: string, max = 200): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean

  const window = clean.slice(0, max + 1)
  const sentenceEnd = window.lastIndexOf('. ')
  if (sentenceEnd >= 80) return clean.slice(0, sentenceEnd + 1)

  const wordEnd = clean.slice(0, max - 1).lastIndexOf(' ')
  const cut = wordEnd > 0 ? clean.slice(0, wordEnd) : clean.slice(0, max - 1)
  return cut.replace(/[,;:\s]+$/, '') + '…'
}
