import { clamp } from "../journey/clock";

/**
 * Hold a light, and it doubles again and again. Each doubling is one mark on the ring, so the marks are powers of two.
 * Let go exactly on a mark, and the star is golden.
 */
export const STARS = [
  { name: "Spark", color: "#4cc9f0" },
  { name: "Ember", color: "#60a5fa" },
  { name: "Comet", color: "#a78bfa" },
  { name: "Nova", color: "#f472b6" },
  { name: "Supernova", color: "#fb923c" },
  { name: "Galaxy", color: "#fde047" },
] as const;

/** How often it can double. */
export const DOUBLINGS = STARS.length - 1;
const SECONDS_PER_DOUBLING = 1.15;
/** How close to a mark is close enough, in doublings. About a sixth of a second in all. */
const NEAR = 0.07;

/** The first mark in each currency. */
export const CURRENCY = {
  INR: { sign: "₹", first: 32 },
  USD: { sign: "$", first: 2 },
} as const;
export type Currency = keyof typeof CURRENCY;

/** How full the ring is after this many seconds, 0 to 1. Held too long, the light falls again: waiting at the end is no way to win. */
export function chargeAfter(seconds: number): number {
  const way = (seconds / (SECONDS_PER_DOUBLING * DOUBLINGS)) % 2;
  return way <= 1 ? way : 2 - way;
}

export const amountAt = (charge: number, currency: Currency) => Math.round(CURRENCY[currency].first * 2 ** (clamp(charge) * DOUBLINGS));

/** The ring for an amount that was picked or typed. */
export const chargeOf = (amount: number, currency: Currency) => clamp(Math.log2(Math.max(1, amount) / CURRENCY[currency].first) / DOUBLINGS);

export const starFor = (charge: number) => STARS[Math.floor(clamp(charge) * DOUBLINGS + 1e-6)];

/** What you get when you let go: exactly the mark when you were close enough to it. The first mark is where everybody starts, so it doesn't count. */
export function letGo(charge: number): { charge: number; golden: boolean } {
  const mark = Math.round(charge * DOUBLINGS);
  const golden = mark > 0 && Math.abs(charge * DOUBLINGS - mark) <= NEAR;
  return { charge: golden ? mark / DOUBLINGS : charge, golden };
}
