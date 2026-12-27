import { clamp, ease } from "../../journey/clock";
import type { Pen } from "./pen";

/** One moment of a journey. `since`: seconds since a chapter began, below zero before it. */
export interface Moment<Id extends string = string> {
  g: Pen;
  t: number;
  since(id: Id): number;
}

/** 0 before `from`, 1 after `to`, smooth in between. */
export const between = (s: number, from: number, to: number) => ease((s - from) / (to - from));
/** Rises, stays, and falls again. */
export const during = (s: number, from: number, to: number, soft = 0.4) => Math.min(between(s, from, from + soft), 1 - between(s, to - soft, to));
/** Jumps a little too far and comes back, like something that lands. */
export const pop = (p: number) => {
  const t = clamp(p) - 1;
  return 1 + 2.7 * t ** 3 + 1.7 * t ** 2;
};
export const wave = (t: number, speed: number, shift = 0) => Math.sin(t * speed + shift);
