import type { BrandRuntime } from '../runtime/BrandRuntime';
import { wordmarkText } from '../runtime/wordmarkText';

export interface LockupWordmarkStyle {
  color: string;
  fontPx: number;
  fontFamily?: string;
  fontWeight?: number;
  lineHeight?: number;
}

export interface LockupWordmarkOptions {
  text?: string;
  still: boolean;
}

export const LOCKUP_WORD_CLASS = 'lk-lockup-word';

const rule = (name: string, value: string | number | undefined): string => (value === undefined ? '' : `${name}:${value};`);

/** Returns the styled wordmark markup for a lockup, with the brand reveal unless still. */
export function lockupWordmarkHtml(runtime: BrandRuntime, style: LockupWordmarkStyle, options: LockupWordmarkOptions): string {
  const wordmark = runtime.wordmark;
  if (wordmark === null) {
    return '';
  }
  const scope = `.${LOCKUP_WORD_CLASS}`;
  const box = `${scope}{display:block;white-space:nowrap;color:${style.color};font-size:${style.fontPx}px;${rule('font-weight', style.fontWeight)}${rule('line-height', style.lineHeight)}}`;
  const font = style.fontFamily === undefined ? '' : `${scope} .lk-wordmark,${scope} .lk-wordmark *{font-family:${style.fontFamily}!important}`;
  const reveal = options.still ? '' : wordmark.css;
  const html = options.text === undefined ? wordmark.html : wordmarkText(wordmark.html, options.text);
  return `<style>${box}${font}${reveal}</style><span class="${LOCKUP_WORD_CLASS}">${html}</span>`;
}
