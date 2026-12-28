import type { TopicContent } from "../courses/types";

/** What stands under the journey: for every part, what you need, the files, and the point people get wrong. */
export interface GuideFile {
  /** Used in the address: `/journeys/production#dockerfile`. */
  id: string;
  name: string;
  /** One sentence: what this file is for. */
  about: string;
  lang: NonNullable<TopicContent["code"]>["lang"];
  text: string;
  /** The words in it that matter, and what they do. */
  notes: Array<[code: string, meaning: string]>;
}

export interface GuidePart {
  needs: Array<[name: string, why: string]>;
  files: GuideFile[];
  mixup: string;
  ask: { q: string; a: string };
}

/** The ideas behind the files: not only what a setting does, but why it is set this way, and what happens when it is wrong. */
export interface Theory {
  name: string;
  what: string;
  compare?: TopicContent["compare"];
  /** Why this, and not the other way. */
  why?: string;
  /** What you see when it is wrong. */
  wrong?: string;
}

/** Everything under one journey. */
export interface JourneyGuide {
  title: string;
  intro: string;
  /** By part. The last part shows all of them together, so it has none. */
  parts: Record<string, GuidePart>;
  theory: Record<string, Theory[]>;
  /** The order to build it in: after every step, something works. */
  steps: { intro: string; list: Array<[step: string, why: string]> };
}

/** The part that a file belongs to. */
export const partOfFile = ({ parts }: JourneyGuide, id: string) => Object.keys(parts).find((part) => parts[part].files.some((f) => f.id === id));
