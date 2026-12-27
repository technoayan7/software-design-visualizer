import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import type { Moment as AnyMoment } from "../motion";
import { pop, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, PLATE, RED, SOFT, WHITE, at, disc, glow, plate, ring, tick, write, type Pen } from "../pen";

/** What the machines of the production journey are made of. */
export type Moment = AnyMoment;
export type Scene = (moment: Moment) => void;

/** The kind of part decides the colour, as in every diagram of the site (see `lib/night.ts`). */
export const PEOPLE = "#4cc9f0";
export const DOOR = "#a78bfa";
export const WORK = "#60a5fa";
export const STORE = "#2dd4bf";
export const THING = "#fb923c";
export const SPEED = "#fde047";

export function box(g: Pen, x: number, y: number, w: number, h: number, r: number, fill: string, edge?: string, width = 2) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (!edge) return;
  g.strokeStyle = edge;
  g.lineWidth = width;
  g.stroke();
}

/** A plate that hides the lines behind it. */
export function card(g: Pen, x: number, y: number, w: number, h: number, color: string, power = 0, r = 20) {
  box(g, x, y, w, h, r, NIGHT);
  plate(g, x, y, w, h, r, color, power);
}

export function mono(g: Pen, text: string, x: number, y: number, size: number, color = WHITE, align: CanvasTextAlign = "left") {
  g.font = `500 ${size}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, x, y);
}

export function cross(g: Pen, x: number, y: number, size: number, color: string, p = 1) {
  if (p <= 0) return;
  const r = size * 0.36;
  g.strokeStyle = color;
  g.lineWidth = size * 0.2;
  g.beginPath();
  g.moveTo(x - r, y - r);
  g.lineTo(x - r + 2 * r * clamp(p * 2), y - r + 2 * r * clamp(p * 2));
  if (p > 0.5) {
    g.moveTo(x + r, y - r);
    g.lineTo(x + r - 2 * r * clamp(p * 2 - 1), y - r + 2 * r * clamp(p * 2 - 1));
  }
  g.stroke();
}

/** A short result that pops up: good with a check mark, bad with a cross, or only something to know. `s`: seconds since it came. */
export function chip(g: Pen, x: number, y: number, words: string, s: number, kind: "good" | "bad" | "note" = "good", alpha = 1) {
  if (s <= 0 || alpha <= 0) return;
  const tint = { good: GREEN, bad: RED, note: GOLD }[kind];
  at(g, x, y, pop(s / 0.5), clamp(s * 5) * alpha, () => {
    g.font = "500 23px Inter, system-ui, sans-serif";
    const w = g.measureText(words).width + 74;
    card(g, -w / 2, -25, w, 50, tint, 0.35, 25);
    if (kind === "note") disc(g, -w / 2 + 30, 0, 7, tint);
    else (kind === "good" ? tick : cross)(g, -w / 2 + 30, 0, 22, tint, (s - 0.3) / 0.4);
    write(g, words, 18, 1, 23, WHITE, 500);
  });
}

export function meter(g: Pen, x: number, y: number, w: number, p: number, tint: string, h = 12) {
  box(g, x, y - h / 2, w, h, h / 2, DIM);
  if (p > 0.01) box(g, x, y - h / 2, Math.max(h, w * clamp(p)), h, h / 2, tint);
}

/** Red when it is too much, green when there is room. */
export const loadColor = (p: number) => (p > 0.8 ? RED : p > 0.65 ? GOLD : GREEN);

function hexagon(g: Pen, r: number) {
  g.beginPath();
  for (let k = 0; k < 6; k++) g.lineTo(Math.cos((k / 6 + 1 / 12) * Math.PI * 2) * r, Math.sin((k / 6 + 1 / 12) * Math.PI * 2) * r);
  g.closePath();
}

/** One copy of the app: a pod. `power` lights it. */
export function pod(g: Pen, x: number, y: number, r: number, color: string, { power = 0.4, alpha = 1, scale = 1, t = 0, core = true } = {}) {
  at(g, x, y, scale, alpha, () => {
    glow(g, 0, 0, r * 1.9, color, 0.14 + 0.4 * power);
    g.lineJoin = "round";
    hexagon(g, r);
    g.fillStyle = PLATE;
    g.fill();
    g.fillStyle = withAlpha(color, 0.1 + 0.22 * power);
    g.fill();
    g.strokeStyle = withAlpha(color, 0.55 + 0.45 * power);
    g.lineWidth = Math.max(2, r * 0.07);
    g.stroke();
    if (core) disc(g, 0, 0, r * (0.26 + 0.03 * wave(t, 4, x)), withAlpha(color, 0.9));
  });
}

/** The image: a box made of layers. */
export function crate(g: Pen, x: number, y: number, size: number, color: string, power = 0, alpha = 1, scale = 1) {
  at(g, x, y, scale, alpha, () => {
    glow(g, 0, 0, size * 1.3, color, 0.12 + 0.4 * power);
    const [w, h] = [size * 0.86, size * 0.5];
    const face = (points: number[][], shade: number) => {
      g.beginPath();
      points.forEach(([px, py]) => g.lineTo(px, py));
      g.closePath();
      g.fillStyle = PLATE;
      g.fill();
      g.fillStyle = withAlpha(color, shade + 0.12 * power);
      g.fill();
      g.strokeStyle = withAlpha(color, 0.65 + 0.35 * power);
      g.lineWidth = Math.max(1.6, size * 0.03);
      g.stroke();
    };
    g.lineJoin = "round";
    face([[-w, -h], [0, 0], [0, size], [-w, h]], 0.12);
    face([[w, -h], [0, 0], [0, size], [w, h]], 0.22);
    face([[0, -size], [w, -h], [0, 0], [-w, -h]], 0.36);
    // The layers.
    g.strokeStyle = withAlpha(color, 0.45);
    for (const k of [1 / 3, 2 / 3]) {
      g.beginPath();
      g.moveTo(-w, -h + size * k);
      g.lineTo(0, size * k);
      g.lineTo(w, -h + size * k);
      g.stroke();
    }
  });
}

/** One floor of a database. */
export function drum(g: Pen, y: number, tint: string, power = 0, rx = 140, h = 50) {
  const ry = rx * 0.23;
  g.beginPath();
  g.ellipse(0, y, rx, ry, 0, Math.PI, 0, true);
  g.lineTo(rx, y - h);
  g.ellipse(0, y - h, rx, ry, 0, 0, Math.PI);
  g.closePath();
  const side = g.createLinearGradient(-rx, 0, rx, 0);
  side.addColorStop(0, withAlpha(tint, 0.36));
  side.addColorStop(0.35, withAlpha(tint, 0.12));
  side.addColorStop(1, withAlpha(tint, 0.32));
  g.fillStyle = PLATE;
  g.fill();
  g.fillStyle = side;
  g.fill();
  g.strokeStyle = withAlpha(tint, 0.5 + 0.5 * power);
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.ellipse(0, y - h, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = "#12203a";
  g.fill();
  g.fillStyle = withAlpha(tint, 0.14 + 0.3 * power);
  g.fill();
  g.stroke();
}

/** A sheet of paper with a name on top: a file. */
export function sheet(g: Pen, name: string, color: string, power = 0, h = 270) {
  card(g, -190, -h / 2, 380, h, color, power);
  write(g, name, -164, -h / 2 + 32, 22, SOFT, 500, "left");
  g.fillStyle = withAlpha(color, 0.3);
  g.fillRect(-190, -h / 2 + 58, 380, 2);
}

/** A row of a file: its name, and a value that may just have changed. */
export function row(g: Pen, y: number, name: string, value: string, fresh = 0, tint = GOLD) {
  if (fresh > 0) box(g, -178, y - 23, 356, 46, 10, withAlpha(tint, 0.18 * fresh));
  mono(g, name, -164, y, 24, SOFT);
  mono(g, value, 164, y, 24, fresh > 0.5 ? tint : WHITE, "right");
}

/** Dots that turn while something works. */
export function spinner(g: Pen, x: number, y: number, r: number, t: number, color: string, alpha = 1) {
  if (alpha <= 0) return;
  ring(g, x, y, r, withAlpha(color, 0.2 * alpha), r * 0.24);
  ring(g, x, y, r, withAlpha(color, alpha), r * 0.24, t * 0.9, t * 0.9 + 0.28);
}

/** Someone who uses the app. */
export function person(g: Pen, x: number, y: number, size: number, color: string, alpha = 1) {
  at(g, x, y, size / 20, alpha, () => {
    disc(g, 0, -9, 8, color);
    g.beginPath();
    g.arc(0, 15, 14, Math.PI, 0);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  });
}

/** Three machines with copies on them. */
export interface Copy {
  /** Which machine (0 to 2) and which place on it (0 to 5). */
  machine: number;
  place: number;
  color: string;
  power?: number;
  /** 0: not there, 1: there. */
  here?: number;
}
export function machines(g: Pen, t: number, copies: Copy[], lit: readonly number[]) {
  for (const [i, power] of lit.entries()) {
    const x = (i - 1) * 136;
    box(g, x - 62, -135, 124, 270, 18, NIGHT);
    at(g, x, 0, 1, 0.25 + 0.75 * clamp(power * 3), () => {
      card(g, -62, -135, 124, 270, power > 0 ? WORK : "#5b6780", 0.12 * power, 18);
      for (const k of [0, 1, 2]) disc(g, -38 + k * 15, 112, 4, power > 0 && (t * 2 + k + i) % 3 < 2 ? GREEN : DIM);
    });
  }
  for (const { machine, place, color, power = 0.4, here = 1 } of copies) {
    if (here <= 0) continue;
    pod(g, (machine - 1) * 136 + (place % 2 ? 28 : -28), -100 + Math.floor(place / 2) * 64, 25, color, { power, alpha: clamp(here * 2), scale: pop(here), t });
  }
}

/** Goes from one number to another. */
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
