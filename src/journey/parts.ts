import type { Side } from "../patterns/types";
import { clockFor, type Chapter, type Clock, type Leg } from "./clock";

/**
 * A long journey is told in short parts. Every part is a grid of small machines: `spots` says where each one stands
 * (column, row) on a wide screen. On a tall screen the grid is turned on its side.
 */
export interface PartChapter extends Chapter {
  /** What the camera looks at. */
  see: "all" | string | string[];
  /** Lights that move in this chapter. */
  go?: Move[];
  /** Another look later in the chapter: from this second on. */
  then?: { at: number; see: string | string[] };
  /** The file that belongs to this moment, in the list under the journey. */
  file?: string;
}

/** A light along one line, from one second to another. `back`: from the end to the start. */
interface Move {
  edge: string;
  from: number;
  to: number;
  back?: boolean;
  tone?: "good" | "bad";
  /** Moves with the same number are one light. Two lights at once need two numbers. */
  lane?: number;
  stays?: boolean;
}

export interface Part {
  id: string;
  /** Short, for the list of parts. */
  name: string;
  /** What this part answers. */
  question: string;
  spots: Record<string, [column: number, row: number]>;
  edges: Record<string, [from: string, out: Side, to: string, into: Side]>;
  chapters: PartChapter[];
  /** What the reader can break, and how the story goes on from there. */
  broken?: {
    label: string;
    offer: string;
    /** The first chapter that is different: when it breaks, and when it works. */
    from: { broken: string; well: string };
    chapters: PartChapter[];
  };
}

export const move = (edge: string, from: number, to: number, more: Partial<Move> = {}): Move => ({ edge, from, to, ...more });

/** The chapters of a part. When it is broken, the story is the same up to the first chapter that is different. */
export function chaptersOf({ chapters, broken }: Part, isBroken: boolean): PartChapter[] {
  if (!broken || !isBroken) return chapters;
  return [...chapters.slice(0, chapters.findIndex((c) => c.id === broken.from.well)), ...broken.chapters];
}

export const partClock = (part: Part, broken: boolean): Clock => clockFor(chaptersOf(part, broken));

/** One light: all moves with the same colour and number. */
export interface Lane {
  tone: "main" | "good" | "bad";
  legs: Leg[];
}

export function lanesOf(chapters: PartChapter[]): Lane[] {
  const lanes = new Map<string, Lane>();
  for (const { id, go = [] } of chapters) {
    for (const { edge, from, to, back, tone = "main", lane = 0, stays } of go) {
      const key = `${tone}${lane}`;
      if (!lanes.has(key)) lanes.set(key, { tone, legs: [] });
      lanes.get(key)!.legs.push({ edge, in: id, from, to, stays, ...(back ? { part: [1, 0] as [number, number] } : {}) });
    }
  }
  return [...lanes.values()];
}

/**
 * Seconds since a chapter began. Parts before this one are over, so their machines look finished;
 * chapters that aren't told here haven't happened.
 */
export function sinceIn(parts: readonly Part[], part: Part, clock: Clock, id: string, t: number): number {
  const start = clock.startOf(id);
  if (start < Infinity) return t - start;
  const home = parts.findIndex((p) => p.chapters.some((c) => c.id === id));
  return home >= 0 && home < parts.findIndex((p) => p.id === part.id) ? 100 + t : -100;
}
