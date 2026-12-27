import { ease, type Clock } from "../../journey/clock";
import { curve, pointOn } from "../../patterns/route";
import type { Side, Waypoint } from "../../patterns/types";
import type { Point } from "./pen";

export type Shape = "wide" | "tall";
export interface World {
  /** The middle of each part. */
  at: Record<string, Point>;
  /** Room for all parts together. */
  all: Point & { w: number; h: number };
  /** The way along each line; 60 pieces are enough to look round. */
  lines: Record<string, Point[]>;
}

const PIECES = 60;
export type Route = [from: string, out: Side, to: string, into: Side, via?: Waypoint[]];

export function build(at: World["at"], all: World["all"], routes: Record<string, Route>): World {
  const lines = Object.fromEntries(
    Object.entries(routes).map(([id, [from, out, to, into, via]]) => {
      const way = curve(at[from], out, at[to], into, via);
      return [id, Array.from({ length: PIECES + 1 }, (_, i) => pointOn(way, i / PIECES))];
    }),
  );
  return { at, all, lines };
}

/** The point `p` (0 to 1) along a line. */
export function along(line: readonly Point[], p: number): Point {
  const spot = Math.min(Math.max(p, 0), 1) * (line.length - 1);
  const i = Math.min(Math.floor(spot), line.length - 2);
  const rest = spot - i;
  return { x: line[i].x + (line[i + 1].x - line[i].x) * rest, y: line[i].y + (line[i + 1].y - line[i].y) * rest };
}

/** The first part of a line, up to `p`. */
export const upTo = (line: readonly Point[], p: number) => (p >= 1 ? line : [...line.slice(0, Math.ceil(p * (line.length - 1))), along(line, p)]);

/** What the camera looks at: the middle, and how much of the world must fit. */
export interface Camera extends Point {
  /** World units that fit across the free part of the screen, as a natural logarithm: equal steps look equally fast. */
  far: number;
}

/** From a moment of a chapter on, the camera flies to one part, to a few of them, or far enough to see all. */
export interface Shot {
  in: string;
  from: number;
  lasts: number;
  see: "all" | string | string[];
  /** The room that one part needs. */
  size: [number, number];
  /** Looks this far above the middle. */
  up?: number;
  /** Rises on the way, to show where it is going. */
  rise?: number;
}

function boxOf({ at, all }: World, { see, size: [w, h], up = 0 }: Shot) {
  if (see === "all") return all;
  const spots = [see].flat().map((stop) => at[stop]);
  const [xs, ys] = [spots.map((p) => p.x), spots.map((p) => p.y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: (left + right) / 2, y: (top + bottom) / 2 - up, w: right - left + w, h: bottom - top + h };
}

/** Where the camera is at a moment. `free`: the part of the screen that no words cover. */
export function cameraAt(clock: Clock, shots: readonly Shot[], world: World, t: number, free: { w: number; h: number }): Camera {
  const target = (shot: Shot): Camera => {
    const { x, y, w, h } = boxOf(world, shot);
    return { x, y, far: Math.log(Math.max(w / free.w, h / free.h)) };
  };
  const begun = shots.filter((s) => clock.startOf(s.in) + s.from <= t);
  const now = begun.at(-1) ?? shots[0];
  const goal = target(now);
  // It starts above the first part and comes down.
  const from = begun.length > 1 ? target(begun.at(-2)!) : { x: goal.x + 260, y: goal.y + 90, far: goal.far + 0.9 };
  const e = ease((t - clock.startOf(now.in) - now.from) / now.lasts);
  const same = begun.length > 1 && from.x === goal.x && from.y === goal.y;
  const rise = same ? 0 : (now.rise ?? 0) * Math.sin(Math.PI * e);
  return { x: from.x + (goal.x - from.x) * e, y: from.y + (goal.y - from.y) * e, far: from.far + (goal.far - from.far) * e + rise };
}
