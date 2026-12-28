import { describe, expect, it } from "vitest";
import { DOUBLINGS, STARS, amountAt, chargeAfter, chargeOf, letGo, starFor } from "./charge";

const marks = STARS.map((_, i) => i / DOUBLINGS);

describe("charging a star", () => {
  it("doubles from mark to mark", () => {
    expect(marks.map((m) => amountAt(m, "INR"))).toEqual([32, 64, 128, 256, 512, 1024]);
    expect(marks.map((m) => amountAt(m, "USD"))).toEqual([2, 4, 8, 16, 32, 64]);
    expect(marks.map((m) => starFor(m).name)).toEqual(STARS.map((s) => s.name));
  });

  it("rises to the last mark, and falls again when it is held too long", () => {
    const seconds = [0, 2.3, 5.75, 9.2, 11.5];
    expect(seconds.map((s) => amountAt(chargeAfter(s), "INR"))).toEqual([32, 128, 1024, 128, 32]);
  });

  it("gives a golden star on a mark, and close to it, but not in between or at the start", () => {
    expect(letGo(0.6)).toEqual({ charge: 0.6, golden: true });
    expect(letGo(0.61)).toEqual({ charge: 0.6, golden: true });
    expect(letGo(0.7)).toEqual({ charge: 0.7, golden: false });
    expect(letGo(0.005).golden).toBe(false);
  });

  it("finds the ring for any typed amount", () => {
    expect(chargeOf(256, "INR")).toBeCloseTo(0.6);
    expect(chargeOf(1, "INR")).toBe(0);
    expect(chargeOf(50_000, "INR")).toBe(1);
  });
});
