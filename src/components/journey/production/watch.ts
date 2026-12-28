import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { between, during, pop, wave } from "../motion";
import { DIM, GOLD, GREEN, RED, SOFT, WHITE, at, disc, glow, plate, ring, write, type Pen } from "../pen";
import { PEOPLE, SPEED, STORE, WORK, box, card, chip, mono, person, type Scene } from "../kit";

/** Lines that keep coming. One of them explains everything. */
export const logs: Scene = ({ g, t, since }) => {
  const why = since("why");
  const s = since("lines");
  const on = s > 2;
  const found = between(why, 2, 2.7);
  glow(g, 0, 0, 270, STORE, 0.15);
  card(g, -190, -140, 380, 276, found > 0.5 ? RED : STORE, 0.2 + 0.4 * Math.max(during(s, 2, 7), found));
  g.save();
  g.beginPath();
  g.roundRect(-186, -136, 372, 268, 18);
  g.clip();
  if (on) {
    const run = why > 0 ? 0 : t * 34;
    for (let k = 0; k < 9; k++) {
      const n = Math.floor(run / 34) + k;
      const y = -124 + k * 34 - (run % 34);
      const dim = 1 - 0.75 * found;
      disc(g, -164, y, 5, withAlpha(n % 7 === 3 ? GOLD : GREEN, dim));
      box(g, -148, y - 5, 60, 10, 5, withAlpha(SOFT, 0.3 * dim));
      box(g, -80, y - 5, 90 + ((n * 53) % 150), 10, 5, withAlpha(SOFT, 0.55 * dim));
    }
  } else write(g, "waiting for lines", 0, 0, 23, SOFT, 500);
  g.restore();
  if (found > 0) at(g, 0, 0, 1, found, () => {
    card(g, -184, -62, 368, 124, RED, 0.7, 16);
    mono(g, "21:04 SLOW 3.8 s", -164, -32, 24, RED);
    mono(g, "read 2,000,000 rows", -164, 2, 24, WHITE);
    mono(g, "no index", -164, 36, 24, GOLD);
  });
};

/** A line on graph paper. `height`: 0 to 1 at every place from 0 to 1. */
function graph(g: Pen, x: number, y: number, w: number, h: number, height: (p: number) => number, color: string, width = 4) {
  g.beginPath();
  g.moveTo(x, y);
  for (let k = 0; k <= 50; k++) g.lineTo(x + (k / 50) * w, y - h * height(k / 50));
  g.lineTo(x + w, y);
  g.closePath();
  g.fillStyle = withAlpha(color, 0.14);
  g.fill();
  g.beginPath();
  for (let k = 0; k <= 50; k++) g.lineTo(x + (k / 50) * w, y - h * height(k / 50));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}
const calmLine = (t: number, seed = 0) => (p: number) => 0.32 + 0.07 * Math.sin(p * 11 + t * 1.2 + seed) + 0.04 * Math.sin(p * 27 + t * 2 + seed);

/** Prometheus asks for numbers, again and again. */
export const metrics: Scene = ({ g, t, since }) => {
  const climb = since("climb");
  const s = Math.max(since("numbers"), climb);
  const bad = climb > 4;
  const rise = between(climb, 2, 4.6);
  const calm = calmLine(t);
  const height = (p: number) => calm(p) + rise * 0.6 * clamp((p - 0.45) * 3.2);
  glow(g, 0, 0, 270, bad ? RED : SPEED, 0.15 + 0.15 * rise);
  card(g, -190, -140, 380, 276, bad ? RED : SPEED, 0.2 + 0.4 * during(s, 1.7, 7));
  write(g, "time to answer", -164, -108, 22, SOFT, 500, "left");
  write(g, bad ? "4 s" : "120 ms", 164, -106, 30, bad ? RED : GREEN, 700, "right");
  for (const k of [0, 1, 2]) box(g, -164, -56 + k * 56, 328, 1.5, 0, withAlpha(SOFT, 0.18));
  graph(g, -164, 104, 328, 170, height, bad ? RED : GOLD, 5);
  if (rise > 0.6) at(g, -16, 0, 1, (rise - 0.6) * 2.5, () => {
    box(g, -1.5, -64, 3, 168, 1, withAlpha(WHITE, 0.6));
    mono(g, "21:04", -10, -50, 22, WHITE, "right");
  });
  // The next question goes out when the ring is full.
  if (climb < 0) {
    ring(g, 0, 170, 18, DIM, 5);
    ring(g, 0, 170, 18, SPEED, 5, 0, (t / 3) % 1);
    write(g, "asks every 15 s", 34, 171, 22, SOFT, 500, "left");
  }
};

const SPANS = [["gateway", 0, 1, 0.02], ["orders app", 0.06, 0.92, 0.05], ["cache", 0.1, 0.12, 0.02], ["database", 0.3, 0.34, 0.9], ["S3", 0.7, 0.2, 0.02]] as const;
/** One request as bars: when each part began, and how long it took. */
export const traces: Scene = ({ g, since }) => {
  const where = since("where");
  const s = Math.max(since("spans"), where);
  const slow = where > 0;
  glow(g, 0, 0, 270, PEOPLE, 0.15);
  card(g, -190, -140, 380, 276, slow && where > 5 ? RED : PEOPLE, 0.2 + 0.4 * during(s, 1.7, 7));
  write(g, "one request", -164, -110, 22, SOFT, 500, "left");
  write(g, s > 1.9 ? (slow ? "4 s" : "120 ms") : "", 164, -110, 26, slow ? RED : GREEN, 700, "right");
  SPANS.forEach(([name, from, long], i) => {
    const p = between(s, 1.9 + i * 0.5, 2.8 + i * 0.5);
    const y = -66 + i * 42;
    const [start, width] = slow ? [[0, 1], [0.02, 0.97], [0.03, 0.02], [0.06, 0.91], [0.975, 0.015]][i] : [from, long];
    const mine = i === 3;
    const tint = mine ? (slow ? RED : GOLD) : i < 2 ? WORK : STORE;
    write(g, name, -164, y, 21, mine && s > 4 ? WHITE : SOFT, mine ? 700 : 500, "left");
    box(g, -46, y - 11, 210, 22, 6, withAlpha(DIM, 0.5));
    if (p > 0) box(g, -46 + 210 * start, y - 11, Math.max(5, 210 * width * p), 22, 6, tint);
    if (mine && slow) glow(g, 60, y, 120, RED, 0.35 * during(s, 4, 9));
  });
  if (slow) chip(g, 0, 170, "3.8 s in the database", where - 5, "bad");
  else chip(g, 0, 170, "Slowest step: database", s - 5.2);
};

const TILES = [["traffic", "540 / s", WORK], ["errors", "0.1%", GREEN], ["speed", "120 ms", GOLD], ["how full", "60%", STORE]] as const;
/** Four numbers that are always worth a look. */
export const board: Scene = ({ g, t, since }) => {
  const s = Math.max(since("screen"), since("five"));
  const bad = since("climb") > 4;
  glow(g, 0, 0, 270, bad ? RED : PEOPLE, 0.15);
  card(g, -196, -146, 392, 292, bad ? RED : PEOPLE, 0.25);
  TILES.forEach(([name, value, color], i) => {
    const [x, y] = [-94 + (i % 2) * 188, -72 + Math.floor(i / 2) * 142];
    const look = during(s, 2 + i * 1.1, 3.4 + i * 1.1, 0.3);
    const hot = bad && i === 2;
    const tint = hot ? RED : color;
    card(g, x - 86, y - 64, 172, 128, tint, 0.15 + 0.7 * Math.max(look, hot ? 0.5 + 0.3 * wave(t, 5) : 0), 16);
    write(g, name, x - 70, y - 40, 20, SOFT, 500, "left");
    write(g, hot ? "4 s" : value, x - 70, y - 8, 28, hot ? RED : WHITE, 700, "left");
    graph(g, x - 78, y + 56, 156, 46, hot ? (p) => clamp(0.2 + (p - 0.4) * 1.8, 0.2, 1) : calmLine(t, i * 2), tint, 3);
  });
};

/** The person on call: asleep, or with a phone that shakes. */
export const oncall: Scene = ({ g, t, since }) => {
  const ring1 = since("ring") - 2.6;
  const awake = ring1 > 0;
  const found = since("foundEnd") > 0 || since("why") > 4;
  const shake = during(ring1, 0, 2.4) * wave(t, 40) * 0.06;
  glow(g, 0, 0, 250, awake && !found ? RED : PEOPLE, 0.16 + 0.3 * during(ring1, 0, 3));
  card(g, -196, -140, 392, 300, awake && !found ? RED : PEOPLE, 0.1, 28);
  disc(g, -70, 0, 96, withAlpha(PEOPLE, 0.1));
  person(g, -70, 0, 74, awake ? PEOPLE : "#5b7ba0");
  if (!awake) {
    for (const k of [0, 1, 2]) {
      const p = (t * 0.35 + k / 3) % 1;
      at(g, 0 + p * 26, -70 - p * 56, 0.6 + p * 0.6, Math.sin(p * Math.PI), () => write(g, "z", 0, 0, 34, SOFT, 700));
    }
    write(g, "asleep", -70, 126, 23, SOFT, 500);
  } else write(g, found ? "knows what to do" : "awake", -70, 126, 23, found ? GREEN : WHITE, 600);
  at(g, 104, 6, 1, 1, () => {
    g.rotate(shake);
    plate(g, -58, -104, 116, 208, 22, awake && !found ? RED : PEOPLE, awake ? 0.8 : 0.1);
    box(g, -50, -96, 100, 192, 16, "#0a1222");
    if (awake) at(g, 0, -30, pop(ring1 / 0.5), 1, () => {
      box(g, -44, -44, 88, 104, 12, withAlpha(found ? GREEN : RED, 0.22), found ? GREEN : RED);
      write(g, found ? "Found" : "Slow!", 0, -20, 22, WHITE, 700);
      write(g, "shop", 0, 8, 19, SOFT, 500);
      write(g, "4 s", 0, 36, 24, found ? GREEN : RED, 700);
    });
    else mono(g, "21:03", 0, -30, 24, SOFT, "center");
  });
  if (awake && ring1 < 2.4) ring(g, 104, 6, 110 + ((t * 90) % 60), withAlpha(RED, 0.6 - ((t * 90) % 60) / 100), 3);
};
