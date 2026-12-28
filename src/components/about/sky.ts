import { clamp } from "../../journey/clock";
import { DOUBLINGS, STARS, starFor } from "../../lib/charge";
import { withAlpha } from "../../lib/theme";
import { between, pop, wave } from "../journey/motion";
import { DIM, GOLD, NIGHT, SOFT, WHITE, disc, dust, glow, ring, ripple, write, type Pen, type Point } from "../journey/pen";

/** When each thing happens after you let go, in seconds. */
const FLIGHT = { from: 0.18, to: 1.05 };
const RAIN = { from: 1.15, each: 0.7, spread: 0.6 };
const PAPER = { from: 2.3, to: 2.75 };
/** From here on, the page shows the real QR code. */
export const LANDED = PAPER.to;

const RING = 104;
/** The ring is open at the bottom. In turns, from the top. */
const ARC = { from: -5 / 12, to: 5 / 12 };
const STAR_UP = 172;

export interface Sky {
  mode: "idle" | "charging" | "sent";
  /** 0 to 1. */
  charge: number;
  /** Seconds in this mode. */
  since: number;
  golden: boolean;
  /** The amount that a charge stands for, such as "₹256". */
  money: (charge: number) => string;
  /** The dark squares of the QR code, and how many fit in one row. */
  code: { cells: readonly Point[]; size: number };
  /** Seconds since the page opened, and how far the dust has moved. */
  t: number;
  flow: number;
  calm: boolean;
}

/** The middle of the light, and how wide the QR code is on the page. */
export interface Place extends Point {
  code: number;
}

/** Always the same "random" number, 0 to 1, for the same thing. */
const luck = (i: number, salt = 1) => {
  const n = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Dust that falls into the light. */
function infall(g: Pen, c: Point, { flow, charge }: Sky, color: string) {
  g.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const p = (flow * (0.6 + luck(i, 2)) + luck(i)) % 1;
    const far = 40 + 210 * (1 - p) ** 1.4;
    const angle = luck(i, 3) * Math.PI * 2 + p * 1.6;
    const [x, y] = [c.x + Math.cos(angle) * far, c.y + Math.sin(angle) * far];
    const long = 3 + 16 * charge * p;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(angle - 0.35) * long, y + Math.sin(angle - 0.35) * long);
    g.strokeStyle = withAlpha(color, Math.sin(p * Math.PI) * (0.25 + 0.6 * charge));
    g.lineWidth = 1 + 1.2 * luck(i, 4);
    g.stroke();
  }
}

/** The light itself: more rays, wider and warmer with every doubling. */
function core(g: Pen, c: Point, { t, charge }: Sky, color: string, scale = 1) {
  const r = (15 + 27 * charge + wave(t, 2.4) * 1.5 + wave(t, 19) * 1.6 * charge) * scale;
  glow(g, c.x, c.y, r * 6.5, color, 0.42 + 0.3 * charge);
  glow(g, c.x, c.y, r * 3, color, 0.95);
  const rays = 6 + Math.round(charge * 14);
  g.lineCap = "round";
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + t * (0.25 + 0.9 * charge) * (i % 2 ? 1 : -0.6);
    const long = r * (1.35 + (0.35 + 0.6 * charge) * (0.6 + 0.4 * wave(t, 5, i * 2.1)));
    g.beginPath();
    g.moveTo(c.x + Math.cos(angle) * r * 0.8, c.y + Math.sin(angle) * r * 0.8);
    g.lineTo(c.x + Math.cos(angle) * long, c.y + Math.sin(angle) * long);
    g.strokeStyle = withAlpha(color, 0.55);
    g.lineWidth = 2 * scale;
    g.stroke();
  }
  glow(g, c.x, c.y, r * 1.7, "#ffffff", 0.9);
  disc(g, c.x, c.y, r * 0.72, "#fffdf7");
}

/** The ring with a mark for each doubling. */
function gauge(g: Pen, c: Point, { charge, mode, money, t }: Sky, color: string) {
  g.save();
  g.lineCap = "round";
  const turn = (p: number) => ARC.from + (ARC.to - ARC.from) * p;
  ring(g, c.x, c.y, RING, withAlpha(DIM, 0.9), 3, ARC.from, ARC.to);
  if (mode === "charging") {
    ring(g, c.x, c.y, RING, withAlpha(color, 0.18), 13, ARC.from, turn(charge));
    ring(g, c.x, c.y, RING, color, 4, ARC.from, turn(charge));
  }
  STARS.forEach((star, i) => {
    const p = i / DOUBLINGS;
    const angle = (turn(p) - 0.25) * Math.PI * 2;
    const passed = mode === "charging" && charge >= p - 0.002;
    const [x, y] = [c.x + Math.cos(angle) * RING, c.y + Math.sin(angle) * RING];
    // A mark that was just passed opens for a moment.
    const fresh = passed && i > 0 ? clamp(1 - (charge - p) * 14) : 0;
    if (passed) glow(g, x, y, 14 + 16 * fresh, star.color, 0.8);
    disc(g, x, y, (passed ? 5 : 4) + 3 * fresh, passed ? WHITE : withAlpha(star.color, mode === "idle" ? 0.6 + 0.3 * wave(t, 2, i) : 0.7));
    write(g, money(p), c.x + Math.cos(angle) * (RING + 23), c.y + Math.sin(angle) * (RING + 19), 11.5, passed ? WHITE : SOFT, 600);
  });
  g.restore();
}

/** A star with four long points. */
function sparkle(g: Pen, at: Point, size: number, color: string, turn = 0) {
  glow(g, at.x, at.y, size * 3.4, color, 0.75);
  g.save();
  g.translate(at.x, at.y);
  g.rotate(turn);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? size * 0.2 : size * (i % 4 ? 0.72 : 1.15);
    g.lineTo(Math.sin((i / 8) * Math.PI * 2) * r, -Math.cos((i / 8) * Math.PI * 2) * r);
  }
  g.closePath();
  g.fillStyle = "#fffdf7";
  g.fill();
  g.restore();
}

/** The way from your hand up to the sky, `p` from 0 to 1. */
function flightAt(from: Point, to: Point, p: number): Point {
  const bend = Math.sin(p * Math.PI) * 74;
  return { x: from.x + (to.x - from.x) * p + bend, y: from.y + (to.y - from.y) * p };
}

function sent(g: Pen, place: Place, sky: Sky, color: string) {
  const s = sky.calm ? Infinity : sky.since;
  const home: Point = { x: place.x, y: place.y - STAR_UP };
  const size = 11 + 12 * sky.charge;

  if (s < FLIGHT.to) {
    // It pulls itself together, then goes.
    if (s < FLIGHT.from) return core(g, place, sky, color, 1 - 0.55 * between(s, 0, FLIGHT.from));
    const p = between(s, FLIGHT.from, FLIGHT.to);
    for (let i = 16; i >= 0; i--) {
      const at = flightAt(place, home, Math.max(0, p - i * 0.022));
      glow(g, at.x, at.y, (size * 2.4 * (17 - i)) / 17, color, 0.5);
    }
    const head = flightAt(place, home, p);
    glow(g, head.x, head.y, size * 1.7, "#ffffff", 1);
    ripple(g, place.x, place.y, 130, color, s - FLIGHT.from);
    return;
  }

  const landed = s - FLIGHT.to;
  if (landed < 1) {
    ripple(g, home.x, home.y, 90 + 90 * sky.charge, color, landed);
    if (sky.golden) ripple(g, home.x, home.y, 240, GOLD, landed - 0.12);
  }
  if (sky.golden) {
    ring(g, home.x, home.y, size * 2.3, withAlpha(GOLD, 0.8), 1.6);
    disc(g, home.x + Math.cos(sky.t) * size * 2.3, home.y + Math.sin(sky.t) * size * 2.3, 2.4, "#fff3d6");
  }
  sparkle(g, home, size * (sky.golden ? 1.35 : 1) * (sky.calm ? 1 : pop(landed / 0.5)) * (1 + 0.06 * wave(sky.t, 3)), sky.golden ? GOLD : color);

  // The star rains down as the QR code, until the page shows the real one.
  if (s >= LANDED) return;
  const cell = place.code / sky.code.size;
  const [left, top] = [place.x - place.code / 2, place.y - place.code / 2];
  const paper = between(s, PAPER.from, PAPER.to);
  if (paper > 0) {
    g.beginPath();
    g.roundRect(left, top, place.code, place.code, 12);
    g.fillStyle = `rgb(255 255 255 / ${paper})`;
    g.fill();
  }
  sky.code.cells.forEach((at, i) => {
    const p = between(s, RAIN.from + luck(i) * RAIN.spread, RAIN.from + luck(i) * RAIN.spread + RAIN.each);
    if (p <= 0) return;
    const [x, y] = [left + at.x * cell, top + at.y * cell];
    const swing = Math.sin(p * Math.PI) * (luck(i, 5) - 0.5) * 190;
    const [px, py] = [home.x + (x - home.x) * p + swing, home.y + (y - home.y) * p];
    g.fillStyle = withAlpha(i % 5 ? (sky.golden ? GOLD : color) : "#ffffff", 0.35 + 0.6 * p);
    g.fillRect(px, py, cell + 0.3, cell + 0.3);
    if (paper > 0) {
      g.fillStyle = `rgb(0 0 0 / ${paper})`;
      g.fillRect(px, py, cell + 0.3, cell + 0.3);
    }
  });
}

/** One picture of the sky. Everything in it follows from `sky`. */
export function drawSky(g: Pen, w: number, h: number, place: Place | null, sky: Sky) {
  const { color } = starFor(sky.charge);
  const { t, charge, mode } = sky;
  g.fillStyle = NIGHT;
  g.fillRect(0, 0, w, h);
  glow(g, w * 0.05, h * 1.05, Math.max(w, h) * 0.6, "#3b5bff", 0.2);
  if (place) glow(g, place.x, place.y, 420, color, mode === "charging" ? 0.2 + 0.35 * charge : 0.2);
  const camera = { x: t * 5, y: t * 2 };
  dust(g, w, h, camera, camera, t);
  if (!place) return;

  if (mode === "sent") return sent(g, place, sky, color);
  g.save();
  // The last part of the ring is hard to hold.
  const shake = mode === "charging" && !sky.calm ? clamp((charge - 0.55) / 0.45) * 2.6 : 0;
  g.translate(wave(t, 61) * shake, wave(t, 47, 1) * shake);
  infall(g, place, sky, color);
  gauge(g, place, sky, color);
  core(g, place, sky, color);
  g.restore();
  if (mode === "charging") {
    write(g, sky.money(charge), place.x, place.y + 146, 34, WHITE, 700);
    write(g, starFor(charge).name, place.x, place.y + 176, 14.5, color, 600);
  } else {
    write(g, "Press and hold", place.x, place.y + 146, 17, withAlpha(WHITE, 0.78 + 0.2 * wave(t, 2.4)), 600);
  }
}
