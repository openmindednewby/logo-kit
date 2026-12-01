const ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const FIRST_LETTER = /<span class="([\w-]+)-l0">/;
const CLOSE = '</span>';

const escapeHtml = (text: string): string => text.replace(/[&<>"]/g, (c) => ESCAPES[c] ?? c);

/** Returns the brand wordmark markup with its letters replaced by text, keeping the wrapper and letter classes. */
export function wordmarkText(html: string, text: string): string {
  const match = FIRST_LETTER.exec(html);
  if (match === null) {
    return html;
  }
  const prefix = match[1] ?? '';
  const spans = [...text].map((c, i) => `<span class="${prefix}-l${i}">${escapeHtml(c)}</span>`).join('');
  return `${html.slice(0, match.index)}${spans}${CLOSE}`;
}
