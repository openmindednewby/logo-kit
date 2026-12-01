import { useEffect, useRef } from 'react';
import type { ReactElement, RefObject } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Mode } from '../core/Mode';
import type { BrandRuntime } from '../runtime/BrandRuntime';
import { mountBrand } from '../runtime/mountBrand';
import { MARK_STYLE } from '../runtime/mountWordmark';
import { lockupWordmarkHtml } from './lockupWordmark';
import type { LockupWordmarkStyle } from './lockupWordmark';

export interface BrandLockupProps {
  runtime: BrandRuntime;
  markSize: number;
  label: string;
  hint?: string;
  text?: string;
  mode?: Mode;
  wordmark: LockupWordmarkStyle;
  revealDelayMs?: number;
  gap?: number;
  testID?: string;
}

interface MediaGlobals {
  matchMedia?: (query: string) => { matches: boolean };
}

const WEB = 'web';
const HIDDEN = '0';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const NO_DELAY = 0;

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row' },
});

const isElement = (node: unknown): node is HTMLElement => typeof HTMLElement !== 'undefined' && node instanceof HTMLElement;
const reducedMotion = (): boolean => (globalThis as MediaGlobals).matchMedia?.(REDUCED_QUERY).matches === true;

function useLockupMotion(markRef: RefObject<unknown>, wordRef: RefObject<unknown>, props: BrandLockupProps): void {
  const { runtime, mode, text, revealDelayMs } = props;
  const { color, fontPx, fontFamily, fontWeight, lineHeight } = props.wordmark;
  useEffect(() => {
    const mark = markRef.current;
    const word = wordRef.current;
    if (!isElement(mark) || !isElement(word)) {
      return undefined;
    }
    const still = reducedMotion();
    const style = { color, fontPx, fontFamily, fontWeight, lineHeight };
    const unmount = mountBrand(mark, runtime, { mode: mode ?? Mode.Light, showName: false });
    mark.insertAdjacentHTML('afterbegin', MARK_STYLE);
    word.innerHTML = lockupWordmarkHtml(runtime, style, { text, still: true });
    word.style.opacity = still ? '' : HIDDEN;
    const timer = setTimeout(
      () => {
        word.innerHTML = lockupWordmarkHtml(runtime, style, { text, still });
        word.style.opacity = '';
      },
      still ? NO_DELAY : (revealDelayMs ?? NO_DELAY),
    );
    return (): void => {
      clearTimeout(timer);
      unmount();
      word.innerHTML = '';
    };
  }, [markRef, wordRef, runtime, mode, text, revealDelayMs, color, fontPx, fontFamily, fontWeight, lineHeight]);
}

/** The brand mark with its intro and idle beside the letter-revealed wordmark; the name as text on native. */
export const BrandLockup = (props: BrandLockupProps): ReactElement => {
  const markRef = useRef<unknown>(null);
  const wordRef = useRef<unknown>(null);
  useLockupMotion(markRef, wordRef, props);
  const isWeb = Platform.OS === WEB;
  const mark = { height: props.markSize, width: props.markSize };
  const word = { color: props.wordmark.color, fontSize: props.wordmark.fontPx };
  return (
    <View
      accessibilityHint={props.hint}
      accessibilityLabel={props.label}
      accessibilityRole="image"
      style={[styles.row, { gap: props.gap }]}
      testID={props.testID}
    >
      <View ref={markRef} aria-hidden style={mark} />
      {isWeb ? <View ref={wordRef} aria-hidden /> : <Text style={word}>{props.text ?? props.runtime.name}</Text>}
    </View>
  );
};
