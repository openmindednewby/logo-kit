import { describe, expect, it } from 'vitest';

import { Mode } from '../core/Mode';
import { markSvg } from '../core/svg';
import { primitiveMark } from '../generate/generate';
import { generatorPalette } from '../palette/variants';
import { INTRO_CAP_MS, MICRO_CAP_MS } from './defaults';
import { IntroRecipe } from './IntroRecipe';
import { MicroRecipe } from './MicroRecipe';
import { MotionPreset } from './MotionPreset';
import { microSvg } from './motionSvg';
import { presetFrames } from './presets';
import { introRecipe, microRecipe } from './recipes';
import { totalMs, validateMotion } from './timeline';

const LAYERS = ['hub', 'a1', 'a2', 'a3'];
const ctx = { roles: { base: ['hub'], parts: ['a1', 'a2', 'a3'] }, size: 64 };
const centre = { layer: null, markCentre: { x: 32, y: 32 }, markSize: 64 };

describe('light-then-turn intro', () => {
  it('with a hub and three parts, fades the hub on base 200 ms then turns the parts in a third about the centre on slow 300 ms at 120 ms', () => {
    const beats = introRecipe(IntroRecipe.LightThenTurn, ctx);

    expect(beats?.map((b) => [b.preset, b.layers, b.durationMs, b.delayMs ?? 0, b.angle, b.easing])).toEqual([
      [MotionPreset.Fade, ['hub'], 200, 0, undefined, 'cubic-bezier(0,0,0,1)'],
      [MotionPreset.TurnIn, ['a1', 'a2', 'a3'], 300, 120, 120, 'cubic-bezier(0.2,0,0,1)'],
    ]);
  });

  it('with three parts, ends at 420 ms, inside the 1200 ms intro cap', () => {
    const ms = totalMs(introRecipe(IntroRecipe.LightThenTurn, ctx) ?? [], LAYERS);

    expect([ms, ms <= INTRO_CAP_MS]).toEqual([420, true]);
  });

  it('with symmetry 4 set on three parts, turns a quarter', () => {
    const beats = introRecipe(IntroRecipe.LightThenTurn, { ...ctx, symmetry: 4 });

    expect(beats?.[1]?.angle).toBe(90);
  });
});

describe('symmetry-turn micro', () => {
  it('with three parts, turns them a third on slow 300 ms, inside the 300 ms micro cap', () => {
    const micro = microRecipe(MicroRecipe.SymmetryTurn, ctx) ?? [];

    const report = validateMotion({ intro: [], micro }, LAYERS);

    expect([micro.map((b) => [b.preset, b.layers, b.angle]), report.errors, report.microMs <= MICRO_CAP_MS]).toEqual([[[MotionPreset.TurnBy, ['a1', 'a2', 'a3'], 120]], [], true]);
  });

  it('with a six-part mark, turns a sixth', () => {
    const parts = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

    const beats = microRecipe(MicroRecipe.SymmetryTurn, { roles: { base: [], parts }, size: 64 });

    expect(beats?.[0]?.angle).toBe(60);
  });

  it('on a mark, writes hover-only rules and keeps the reduced-motion still', () => {
    const cube = primitiveMark('cube');
    const names = cube.layers.map((l) => l.name);

    const svg = microSvg(cube, generatorPalette('flier'), Mode.Light, [{ preset: MotionPreset.TurnBy, layers: names, durationMs: 300, angle: 120 }], { label: 'x' });

    expect([svg.includes('svg:hover .lkm0'), svg.includes('rotate(120deg)'), svg.includes('@media (prefers-reduced-motion:reduce){*{animation:none!important}}')]).toEqual([true, true, true]);
  });
});

describe('turn presets', () => {
  it('with turn-in at 90 deg, starts hidden and turned back, ends on the still, about the mark centre', () => {
    const frames = presetFrames({ preset: MotionPreset.TurnIn, durationMs: 300, angle: 90 }, centre);

    expect([frames.keyframes, frames.extra]).toEqual(['0%{opacity:0;transform:rotate(-90deg)}100%{opacity:1;transform:rotate(0deg)}', 'transform-box:view-box;transform-origin:32px 32px']);
  });

  it('with fade and no easing, lights opacity only on the decelerate token', () => {
    const frames = presetFrames({ preset: MotionPreset.Fade, durationMs: 200 }, centre);

    expect([frames.keyframes, frames.timing, frames.extra]).toEqual(['0%{opacity:0}100%{opacity:1}', 'cubic-bezier(0,0,0,1)', undefined]);
  });

  it('with turn-by and no angle, turns a third', () => {
    const frames = presetFrames({ preset: MotionPreset.TurnBy, durationMs: 300 }, centre);

    expect(frames.keyframes).toBe('0%{transform:rotate(0deg)}100%{transform:rotate(120deg)}');
  });

  it('with a mark still, the static svg has no turn rule', () => {
    const svg = markSvg(primitiveMark('cube'), generatorPalette('flier'), Mode.Light, { label: 'still' });

    expect(svg.includes('rotate(')).toBe(false);
  });
});
