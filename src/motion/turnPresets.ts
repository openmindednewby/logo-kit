import type { MotionBeat } from '../core/types';
import { EASE, EASE_IN_FIRST, TURN_ANGLE } from './defaults';
import { MotionPreset } from './MotionPreset';
import type { PresetContext, PresetFrames } from './presets';

const aboutCentre = (ctx: PresetContext): string => `transform-box:view-box;transform-origin:${ctx.markCentre.x}px ${ctx.markCentre.y}px`;

function fade(beat: MotionBeat): PresetFrames {
  return { keyframes: '0%{opacity:0}100%{opacity:1}', timing: beat.easing ?? EASE_IN_FIRST };
}

function turnIn(beat: MotionBeat, ctx: PresetContext): PresetFrames {
  const angle = beat.angle ?? TURN_ANGLE;
  return { keyframes: `0%{opacity:0;transform:rotate(${-angle}deg)}100%{opacity:1;transform:rotate(0deg)}`, timing: beat.easing ?? EASE, extra: aboutCentre(ctx) };
}

function turnBy(beat: MotionBeat, ctx: PresetContext): PresetFrames {
  const angle = beat.angle ?? TURN_ANGLE;
  return { keyframes: `0%{transform:rotate(0deg)}100%{transform:rotate(${angle}deg)}`, timing: beat.easing ?? EASE, extra: aboutCentre(ctx) };
}

type PresetFn = (beat: MotionBeat, ctx: PresetContext) => PresetFrames;

export const TURN_PRESET_FRAMES: Readonly<Record<string, PresetFn>> = {
  [MotionPreset.Fade]: fade,
  [MotionPreset.TurnIn]: turnIn,
  [MotionPreset.TurnBy]: turnBy,
};
