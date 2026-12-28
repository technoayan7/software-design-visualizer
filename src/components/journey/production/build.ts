import { withAlpha } from "../../../lib/theme";
import { between, during, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, tick, write } from "../pen";
import { PEOPLE, STORE, THING, WORK, box, card, chip, crate, cross, mono, spinner, type Scene } from "../kit";

/** An editor on a laptop. One line of code gets a new number. */
export const laptop: Scene = ({ g, t, since }) => {
  const s = since("code");
  glow(g, 0, 0, 260, PEOPLE, 0.16);
  g.beginPath();
  g.moveTo(-160, 92);
  g.lineTo(160, 92);
  g.lineTo(196, 128);
  g.lineTo(-196, 128);
  g.closePath();
  g.fillStyle = "#16233f";
  g.fill();
  g.strokeStyle = withAlpha(PEOPLE, 0.6);
  g.lineWidth = 2;
  g.stroke();
  card(g, -160, -132, 320, 224, PEOPLE, 0.35, 16);
  const code: Array<[number, number, string]> = [[0, 120, "#a78bfa"], [24, 170, SOFT], [24, 0, ""], [24, 130, SOFT], [0, 40, "#a78bfa"]];
  code.forEach(([x, w, color], i) => {
    if (w) box(g, -136 + x, -104 + i * 38, w, 11, 5.5, withAlpha(color, 0.55));
  });
  // The line that changes: the old number goes, the new one is typed.
  const gone = between(s, 2.2, 2.9);
  const typed = Math.floor(3 * between(s, 3, 3.9));
  const y = -24;
  if (gone > 0) box(g, -150, y - 21, 300, 42, 8, withAlpha(GREEN, 0.14 * gone));
  mono(g, "delivery = ", -124, y, 25, WHITE);
  mono(g, gone < 1 ? "₹40".slice(0, Math.ceil(3 * (1 - gone))) : "₹20".slice(0, typed), 44, y, 25, gone < 1 ? GOLD : GREEN);
  if (s < 5 && (t * 2) % 2 < 1.2) box(g, 46 + 16 * (gone < 1 ? 3 * (1 - gone) : typed), y - 16, 3, 32, 1, WHITE);
  chip(g, 0, 168, "Works on my laptop", s - 4.6);
};

/** Versions on a line. A new one grows on a side road, is read, and joins the main road. */
export const repo: Scene = ({ g, t, since }) => {
  const s = since("push");
  const [come, joined] = [between(s, 1.9, 2.6), between(s, 4.8, 5.9)];
  glow(g, 0, 0, 260, WORK, 0.15);
  card(g, -190, -130, 380, 260, WORK, 0.15 + 0.4 * during(s, 1.8, 6));
  g.lineCap = "round";
  g.lineWidth = 5;
  g.strokeStyle = withAlpha(WORK, 0.8);
  g.beginPath();
  g.moveTo(-150, 50);
  g.lineTo(-20 + 170 * joined, 50);
  g.stroke();
  if (come > 0) {
    g.strokeStyle = GOLD;
    g.beginPath();
    g.moveTo(-60, 50);
    g.bezierCurveTo(-30, 50, -40, -30, 0, -30);
    g.stroke();
    if (joined > 0) {
      g.globalAlpha = joined;
      g.beginPath();
      g.moveTo(0, -30);
      g.bezierCurveTo(60, -30, 40, 50, 90, 50);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  for (const x of [-140, -100, -60, -20]) disc(g, x, 50, 11, WORK);
  if (come > 0) {
    glow(g, 0, -30, 60, GOLD, 0.7 * come);
    disc(g, 0, -30, 15 * come, GOLD);
  }
  if (joined > 0.6) {
    glow(g, 90, 50, 70, GREEN, 0.5 + 0.1 * wave(t, 3));
    disc(g, 90, 50, 15, GREEN);
  }
  write(g, "main", -140, 92, 22, SOFT, 500);
  if (come > 0) at(g, 0, 0, 1, come, () => write(g, "your change", 0, -72, 23, GOLD, 600));
  chip(g, 0, 172, "A teammate said yes", s - 3.6);
};

const TESTS = [["Build the code", 1.8, 3], ["Run 214 tests", 3, 5], ["Look for bad habits", 5, 6]] as const;

/** The pipeline: one job after another. */
export const tests: Scene = ({ g, t, since }) => {
  const red = since("red");
  const s = Math.max(since("test"), red);
  const failed = red > 4.4;
  glow(g, 0, 0, 270, failed ? RED : WORK, 0.18);
  card(g, -190, -150, 380, 270, failed ? RED : WORK, 0.2 + 0.4 * during(s, 1.7, 6.6));
  TESTS.forEach(([name, from, to], i) => {
    const y = -98 + i * 84;
    const done = s > to && !(red > 0 && i > 0);
    const bad = i === 1 && failed;
    const waiting = s < from || (red > 0 && i === 2);
    if (i) {
      g.strokeStyle = done || bad ? withAlpha(WORK, 0.7) : DIM;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-146, y - 58);
      g.lineTo(-146, y - 26);
      g.stroke();
    }
    disc(g, -146, y, 24, NIGHT);
    ring(g, -146, y, 22, done ? GREEN : bad ? RED : DIM, 4);
    if (done) tick(g, -146, y, 26, GREEN, (s - to) / 0.4);
    else if (bad) cross(g, -146, y, 28, RED, (red - 4.4) / 0.4);
    else if (!waiting) spinner(g, -146, y, 22, t, GOLD);
    write(g, name, -106, y - (i === 1 ? 12 : 0), 24, waiting ? SOFT : WHITE, 600, "left");
    if (i === 1) {
      const ran = Math.floor(214 * Math.min(red > 0 ? 0.42 : 1, between(s, from, red > 0 ? 6.2 : to)));
      write(g, bad ? "1 failed" : ran > 0 ? `${ran} passed` : "waiting", -106, y + 18, 20, bad ? RED : ran > 0 ? GREEN : SOFT, 500, "left");
    }
  });
  if (red > 0) chip(g, 0, 160, "Stopped here", red - 5.4, "bad");
  else chip(g, 0, 160, "All green", s - 6.3);
};

const LAYERS = [["Linux and Java", 2, WORK], ["Libraries", 3.1, STORE], ["Your code", 4.2, GOLD]] as const;

/** Layers fall on each other and become one box. */
export const pack: Scene = ({ g, t, since }) => {
  const s = since("image");
  const one = between(s, 5.5, 6.5);
  glow(g, 0, 0, 270, THING, 0.14 + 0.3 * during(s, 5.6, 7.6));
  if (s < 0) {
    g.setLineDash([12, 12]);
    crate(g, 0, 0, 100, "#5b6780", 0, 0.45);
    g.setLineDash([]);
  }
  LAYERS.forEach(([name, from, color], i) => {
    const land = between(s, from, from + 0.8);
    at(g, 0, 74 - i * 62 - 130 * (1 - land), 1, land * (1 - one), () => {
      card(g, -150, -26, 300, 52, color, 0.4 + 0.6 * during(s, from + 0.5, from + 1.4), 12);
      write(g, name, 0, 1, 24, WHITE, 600);
    });
  });
  if (one > 0) crate(g, 0, -14 + 4 * wave(t, 1.6), 112, THING, 0.4 + 0.4 * during(s, 5.8, 7.8), one, 0.7 + 0.3 * one);
  if (one > 0) at(g, 0, 148, 1, one, () => mono(g, "shop:1.4.2", 0, 0, 27, WHITE, "center"));
};

const SHELF = ["1.3.8", "1.3.9", "1.4.0", "1.4.1"];
/** Packages on a shelf, each with its own number. */
export const registry: Scene = ({ g, t, since }) => {
  const s = since("shelf");
  const land = between(s, 1.9, 2.7);
  const beam = during(s, 3, 5.2);
  glow(g, 0, 0, 270, THING, 0.14);
  card(g, -190, -140, 380, 276, THING, 0.15 + 0.3 * during(s, 1.8, 6));
  for (const y of [0, 126]) box(g, -172, y - 8, 344, 4, 2, withAlpha(THING, 0.5));
  const slot = (i: number): [number, number] => [-116 + (i % 3) * 116, -72 + Math.floor(i / 3) * 126];
  SHELF.forEach((name, i) => {
    const [x, y] = slot(i);
    crate(g, x, y - 8, 30, WORK, 0);
    mono(g, name, x, y + 42, 21, SOFT, "center");
  });
  if (land > 0) {
    const [x, y] = slot(4);
    crate(g, x, y - 8 - 60 * (1 - land) + 2 * wave(t, 2), 36, GOLD, 0.5 + 0.3 * wave(t, 3), land);
    at(g, x, y + 42, 1, land, () => mono(g, "1.4.2", 0, 0, 23, GOLD, "center"));
    // Looks through it for known holes.
    if (beam > 0) box(g, x - 48 + 48 * (1 + wave(s, 4)) - 2, y - 52, 4, 78, 2, withAlpha(WHITE, 0.9 * beam));
  }
  chip(g, 0, 178, "No known holes", s - 5.2);
};

