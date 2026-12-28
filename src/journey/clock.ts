import type { PatternId } from "../patterns/types";

/** One short part of a journey: a few words, and the time it takes. */
export interface Chapter<Id extends string = string> {
  id: Id;
  title: string;
  text: string;
  /** What the voice says. Written for listening: it follows the light, and has no code or signs in it. */
  say?: string;
  /** Where to learn the idea behind it. */
  lesson?: PatternId;
  seconds: number;
}

/** One journey on a clock. Everything on screen follows from the time alone, so you can drag through it both ways. */
export interface Clock<Id extends string = string> {
  chapters: Chapter<Id>[];
  total: number;
  /** When a chapter begins. Never, if this journey doesn't have it. */
  startOf(id: Id): number;
  /** The chapter that is on at this time. */
  indexAt(t: number): number;
}

export function clockFor<Id extends string>(chapters: Chapter<Id>[]): Clock<Id> {
  let total = 0;
  const starts = chapters.map((c) => (total += c.seconds) - c.seconds);
  return {
    chapters,
    total,
    startOf: (id) => starts[chapters.findIndex((c) => c.id === id)] ?? Infinity,
    indexAt: (t) => Math.max(0, starts.findLastIndex((s) => s <= t)),
  };
}

/** A light on its way along one line, between two moments of a chapter. */
export interface Leg<Edge extends string = string, Id extends string = string> {
  edge: Edge;
  in: Id;
  from: number;
  to: number;
  /** Which part of the line, 0 to 1. Backwards when the first number is larger. */
  part?: [number, number];
  /** It waits where it arrives, until the next leg. */
  stays?: boolean;
}

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
/** Slow, fast, slow. */
export const ease = (p: number) => {
  const t = clamp(p);
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
};

/** Where on which line the light is, or `null` when there is no light to see. */
export function lightAt<Edge extends string>(legs: readonly Leg<Edge>[], clock: Clock, t: number): { edge: Edge; at: number } | null {
  const leg = legs.findLast((l) => clock.startOf(l.in) + l.from <= t);
  if (!leg) return null;
  const p = (t - clock.startOf(leg.in) - leg.from) / (leg.to - leg.from);
  if (p >= 1 && !leg.stays) return null;
  const [a, b] = leg.part ?? [0, 1];
  return { edge: leg.edge, at: a + (b - a) * ease(p) };
}

/** How much of a line these legs have lit so far, 0 to 1. */
export function litAt(edge: string, legs: readonly Leg[], clock: Clock, t: number): number {
  const parts = legs.filter((l) => l.edge === edge && clock.startOf(l.in) + l.from <= t);
  return Math.max(0, ...parts.map((l) => {
    const [a, b] = l.part ?? [0, 1];
    return a > b ? 1 : a + (b - a) * ease((t - clock.startOf(l.in) - l.from) / (l.to - l.from));
  }));
}
