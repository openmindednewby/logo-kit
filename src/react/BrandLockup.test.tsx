import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BrandRuntime } from '../runtime/BrandRuntime';
import { BrandLockup } from './BrandLockup';
import { lockupWordmarkHtml } from './lockupWordmark';

const TEST_ID = 'lockup';
const REVEAL_CSS = '.lkw-l0{animation:a 1s}';
const DELAY_MS = 1850;
const STYLE = { color: 'currentColor', fontPx: 17, fontFamily: "'Body', sans-serif", fontWeight: 500, lineHeight: 1.45 };
const RUNTIME: BrandRuntime = {
  name: 'Brand',
  slug: 'brand',
  light: { intro: '<svg data-x="light-intro"></svg>', still: '<svg data-x="light-still"></svg>' },
  dark: { intro: '<svg data-x="dark-intro"></svg>', still: '<svg data-x="dark-still"></svg>' },
  wordmark: { recipe: 'letter-stagger', html: '<span class="lk-wordmark lkw-g"><span class="lkw-l0">B</span></span>', css: REVEAL_CSS },
  idle: null,
  limits: [],
};

const stubReducedMotion = (reduced: boolean): void => {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
};
const wordHost = (): HTMLElement => screen.getByTestId(TEST_ID).lastElementChild as HTMLElement;
const renderLockup = (): void => {
  render(<BrandLockup label="Brand logo" markSize={40} revealDelayMs={DELAY_MS} runtime={RUNTIME} testID={TEST_ID} text="Brand app" wordmark={STYLE} />);
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('BrandLockup', () => {
  it('before the reveal delay, keeps the wordmark hidden and without its reveal CSS', () => {
    stubReducedMotion(false);

    renderLockup();

    expect([wordHost().style.opacity, wordHost().innerHTML.includes(REVEAL_CSS)]).toEqual(['0', false]);
  });

  it('after the reveal delay, shows the wordmark with its letter reveal', () => {
    stubReducedMotion(false);
    renderLockup();

    act(() => {
      vi.advanceTimersByTime(DELAY_MS);
    });

    expect([wordHost().style.opacity, wordHost().innerHTML.includes(REVEAL_CSS)]).toEqual(['', true]);
  });

  it('under reduced motion, shows the still mark and the wordmark at once without the reveal', () => {
    stubReducedMotion(true);
    renderLockup();

    act(() => {
      vi.advanceTimersByTime(0);
    });

    const markHtml = screen.getByTestId(TEST_ID).firstElementChild?.innerHTML ?? '';
    expect([markHtml.includes('light-still'), wordHost().innerHTML.includes(REVEAL_CSS)]).toEqual([true, false]);
  });
});

describe('lockupWordmarkHtml', () => {
  it('with a font family, forces it over the brand font on every letter', () => {
    const options = { text: 'Ab', still: true };

    const html = lockupWordmarkHtml(RUNTIME, STYLE, options);

    expect(html).toContain(".lk-lockup-word .lk-wordmark *{font-family:'Body', sans-serif!important}");
  });

  it('with no brand wordmark, returns empty markup', () => {
    const runtime = { ...RUNTIME, wordmark: null };

    const html = lockupWordmarkHtml(runtime, STYLE, { still: false });

    expect(html).toBe('');
  });
});
