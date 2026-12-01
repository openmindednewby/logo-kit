import { describe, expect, it } from 'vitest';

import { wordmarkText } from './wordmarkText';

const HTML = '<span class="lk-wordmark lkw-g" style="font-family:Serif"><span class="lkw-l0">A</span><span class="lkw-l1">b</span></span>';

describe('wordmarkText', () => {
  it('with new text, rebuilds one classed letter span per character inside the same wrapper', () => {
    const text = 'X<y';

    const html = wordmarkText(HTML, text);

    expect(html).toBe(
      '<span class="lk-wordmark lkw-g" style="font-family:Serif"><span class="lkw-l0">X</span><span class="lkw-l1">&lt;</span><span class="lkw-l2">y</span></span>',
    );
  });

  it('with markup that has no letter spans, returns it unchanged', () => {
    const plain = '<span>Name</span>';

    const html = wordmarkText(plain, 'Other');

    expect(html).toBe(plain);
  });
});
