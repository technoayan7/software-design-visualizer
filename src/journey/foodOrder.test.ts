import { describe, expect, it } from "vitest";
import { speakingSeconds } from "../lib/voice";
import { isPatternId } from "../patterns/catalog";
import { lightAt, litAt } from "./clock";
import { NEWS_LEGS, ON_THE_WAY, ORDER, REPLY, chaptersOf, clockOf } from "./foodOrder";

describe.each([false, true])("the food order, kitchen off: %s", (off) => {
  const clock = clockOf(off);

  it("gives every chapter enough time to read, and links to real lessons", () => {
    for (const c of chaptersOf(off)) {
      const words = `${c.title} ${c.text}`.split(" ").length;
      expect(c.seconds, c.id).toBeGreaterThanOrEqual(words / 4);
      if (c.lesson) expect(isPatternId(c.lesson)).toBe(true);
    }
  });

  it("has words for the voice in every chapter, and never slows the picture down too much for them", () => {
    for (const { id, say, seconds } of chaptersOf(off)) {
      expect(say, id).toMatch(/^[A-Za-z ,.:?]+[.?]$/); // no code and no signs: a voice reads those badly
      expect(speakingSeconds(say!), id).toBeLessThanOrEqual(seconds * 1.5);
    }
  });

  it("knows which chapter is on", () => {
    expect(clock.indexAt(0)).toBe(0);
    expect(clock.indexAt(clock.total)).toBe(clock.chapters.length - 1);
    clock.chapters.forEach((c, i) => expect(clock.indexAt(clock.startOf(c.id))).toBe(i));
  });

  it.each([["order", ORDER], ["reply", REPLY], ["news", NEWS_LEGS]])("moves the %s light in time order, inside its chapters", (_, legs) => {
    let last = 0;
    for (const leg of legs) {
      const chapter = clock.chapters.find((c) => c.id === leg.in)!;
      const from = clock.startOf(leg.in) + leg.from;
      expect(from).toBeGreaterThanOrEqual(last);
      expect(leg.to).toBeLessThan(chapter.seconds);
      last = clock.startOf(leg.in) + leg.to;
    }
  });

  it("lights every line by the end, and none at the start", () => {
    for (const { edge } of ON_THE_WAY) {
      expect(litAt(edge, ON_THE_WAY, clock, 0)).toBe(0);
      expect(litAt(edge, ON_THE_WAY, clock, clock.total)).toBe(1);
    }
  });
});

it("only has a dark kitchen when it is switched off", () => {
  expect(clockOf(false).startOf("dark")).toBe(Infinity);
  expect(clockOf(true).startOf("dark")).toBeLessThan(clockOf(true).startOf("cook"));
});

it("keeps the light at the front door while it is checked", () => {
  const clock = clockOf(false);
  expect(lightAt(ORDER, clock, clock.startOf("gate") + 5)).toEqual({ edge: "phone-gate", at: 1 });
  expect(lightAt(ORDER, clock, clock.startOf("save") + 5)).toBeNull();
});
