import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, write, type Pen } from "../pen";
import { DOOR, SPEED, STORE, THING, WORK, box, card, chip, cross, mono, type Scene } from "../kit";
import { between, during, pop, wave } from "../motion";

const ROUTES = [["saved answer", SPEED], ["small model", GREEN], ["large model", WORK], ["other company", THING]] as const;
/** One door. It knows every way, and which of them is open. */
export const gateway: Scene = ({ g, t, since }) => {
  const [door, ready, easy, share, outage, second] = ["door", "ready", "easy", "share", "outage", "second"].map(since);
  const three = since("three");
  const lit = [during(ready, 0, 8), during(easy, 0, 8), Math.max(during(share, 0, 9), during(outage, 0, 4), during(three, 1.4, 6)), during(second, 0, 8)];
  const down = outage > 3.8;
  const names = ["at once", "easy", down ? "off" : "hard", "spare"];
  glow(g, 0, 0, 270, DOOR, 0.15 + 0.2 * during(door, 1.8, 6));
  card(g, -190, -145, 380, 286, DOOR, 0.15 + 0.5 * Math.max(during(door, 1.8, 7), ...lit) * 0.8);
  const on = door > 1.9;
  write(g, on ? "Who asks? The shop." : "One address for all", -166, -112, 22, on ? GOLD : SOFT, 600, "left");
  ROUTES.forEach(([name, color], i) => {
    const y = -66 + i * 54;
    const p = between(door, 2.4 + i * 0.4, 3 + i * 0.4);
    const off = i === 2 && down;
    const tint = off ? RED : color;
    box(g, -170, y - 23, 340, 46, 12, withAlpha(tint, 0.05 + 0.3 * lit[i]), withAlpha(tint, 0.2 + 0.4 * p + 0.4 * lit[i]));
    if (lit[i] > 0.1) glow(g, -146, y, 34 + 4 * wave(t, 5), tint, 0.8);
    disc(g, -146, y, 7, p > 0 ? tint : DIM);
    write(g, name, -124, y, 22, p > 0 ? WHITE : SOFT, 600, "left");
    write(g, names[i], 154, y, 20, off ? RED : SOFT, 500, "right");
  });
  if (since("one") < 0) chip(g, 0, 174, "One door, one bill", door - 6, "note", ready > 0 ? 0 : 1);
};

/** Text that a model writes: bars that grow, line by line. */
function writing(g: Pen, x: number, y: number, w: number, p: number, color: string) {
  box(g, x, y - 5, w, 10, 5, withAlpha(DIM, 0.6));
  if (p > 0.02) box(g, x, y - 5, Math.max(10, w * clamp(p)), 10, 5, color);
}

export const small: Scene = ({ g, t, since }) => {
  const s = since("easy");
  const on = s > 1.8;
  glow(g, 0, 0, 230, GREEN, 0.12 + 0.2 * during(s, 1.8, 6));
  card(g, -140, -96, 280, 192, GREEN, 0.15 + 0.5 * during(s, 1.7, 7), 24);
  for (let i = 0; i < 24; i++) {
    const lit = on ? Math.max(0, wave(t, 6, (i % 8) * 0.8 - Math.floor(i / 8))) : 0;
    disc(g, -106 + (i % 8) * 30, -64 + Math.floor(i / 8) * 22, 3 + 2.4 * lit, withAlpha(GREEN, 0.25 + 0.75 * lit));
  }
  [0, 1].forEach((k) => writing(g, -110, 20 + k * 26, 220 - k * 60, on ? (s - 2 - k * 0.7) / 0.7 : 0, GREEN));
  if (on) write(g, "0.4 s", 0, 130, 28, GREEN, 700);
  chip(g, 0, 176, "A twentieth of the price", s - 4);
};

const HOURS = [["When are you open?", "9 to 18"], ["What does shipping cost?", "€4"]] as const;
/** Answers that are the same for everybody are kept. */
export const saved: Scene = ({ g, t, since }) => {
  const s = since("ready");
  glow(g, 0, 0, 260, SPEED, 0.13 + 0.2 * during(s, 1.8, 6));
  card(g, -196, -130, 392, 260, SPEED, 0.15 + 0.4 * during(s, 1.8, 7));
  HOURS.forEach(([q, a], i) => {
    const y = -64 + i * 106;
    const hit = i === 0 ? during(s, 2.4, 7.5) : 0;
    box(g, -176, y - 44, 352, 90, 14, withAlpha(SPEED, 0.05 + 0.2 * hit), withAlpha(SPEED, 0.25 + 0.75 * hit));
    write(g, q, -156, y - 18, 22, WHITE, 600, "left");
    write(g, a, -156, y + 18, 24, hit > 0 ? GREEN : SOFT, 700, "left");
    if (hit > 0) glow(g, 130, y + 14, 50, GREEN, 0.5 + 0.1 * wave(t, 4));
  });
  chip(g, 0, 170, "No model needed", s - 3.4);
};

const LEDGER = [["answer", "1,900", "€0.009"], ["search", "600", "€0.001"], ["easy one", "300", "€0.0002"]];
/** What every question cost, and who asked it. */
export const book: Scene = ({ g, since }) => {
  const s = since("price");
  glow(g, 0, 0, 260, STORE, 0.13);
  card(g, -196, -140, 392, 276, STORE, 0.15 + 0.4 * during(s, 1.7, 7));
  write(g, "what", -172, -108, 20, SOFT, 500, "left");
  write(g, "tokens", 40, -108, 20, SOFT, 500, "right");
  write(g, "price", 172, -108, 20, SOFT, 500, "right");
  LEDGER.forEach(([what, tokens, price], i) => {
    const y = -62 + i * 48;
    at(g, 0, y, 1, between(s, 1.9 + i * 0.6, 2.5 + i * 0.6), () => {
      write(g, what, -172, 0, 23, WHITE, 600, "left");
      mono(g, tokens, 40, 0, 22, SOFT, "right");
      mono(g, price, 172, 0, 22, GOLD, "right");
    });
  });
  if (s < 1.9) write(g, "counts every token", 0, 0, 22, SOFT, 500);
  box(g, -172, 78, 344, 2, 1, withAlpha(SOFT, 0.4));
  at(g, 0, 106, 1, between(s, 4.4, 5), () => {
    write(g, "one solved problem", -172, 0, 21, SOFT, 500, "left");
    write(g, "€0.011", 172, 0, 26, GREEN, 700, "right");
  });
};

/** One graphics card, many people. A free seat is taken at once. */
export const large: Scene = ({ g, t, since }) => {
  const [share, outage, three] = [since("share"), since("outage"), since("three")];
  const s = Math.max(share, three > 0 ? three : -1);
  const on = s > 1.8 && outage < 0;
  const dead = outage > 0;
  const color = dead ? "#5b6780" : WORK;
  glow(g, 0, 0, 280, dead ? RED : WORK, 0.13 + 0.25 * (on ? 0.6 + 0.2 * wave(t, 3) : 0));
  card(g, -196, -145, 392, 286, color, on ? 0.6 : 0.1, 24);
  for (let k = 0; k < 7; k++) {
    // Every seat starts at another moment, and needs another time: a real card never waits for the slowest.
    const long = 2.2 + ((k * 7) % 5) * 0.55;
    const run = (t + k * 1.3) / long;
    const [who, p] = [Math.floor(run), on ? run % 1 : 0];
    const y = -112 + k * 37;
    const mine = (who + k) % 6 === 0;
    const tint = mine ? GOLD : ["#4cc9f0", "#60a5fa", "#a78bfa", "#2dd4bf"][(who * 3 + k) % 4];
    disc(g, -168, y - 5, 5, on ? tint : DIM);
    box(g, -176, y + 2, 16, 8, 4, on ? tint : DIM);
    writing(g, -146, y, 316, p, tint);
    if (on && p > 0.9) glow(g, 160, y, 26, GREEN, 0.7);
  }
  if (dead) at(g, 0, 0, 1, between(outage, 1.8, 2.6), () => {
    disc(g, 0, 0, 58, NIGHT);
    ring(g, 0, 0, 56, DIM, 7);
    ring(g, 0, 0, 56, RED, 7, 0, clamp((outage - 1.8) / 2));
    if (outage > 3.8) cross(g, 0, 0, 52, RED, (outage - 3.8) / 0.4);
    else write(g, outage < 2.8 ? "1 s" : "2 s", 0, 1, 30, WHITE, 700);
  });
  if (dead) chip(g, 0, 176, "No answer after 2 s", outage - 4.4, "bad");
  else if (three < 0) chip(g, 0, 176, "Nobody waits for the slowest", share - 5);
};

/** The model of another company, for bad days. */
export const backup: Scene = ({ g, t, since }) => {
  const s = since("second");
  const on = s > 1.8;
  glow(g, 0, 0, 260, THING, 0.1 + (on ? 0.25 : 0));
  card(g, -170, -112, 340, 224, THING, on ? 0.6 : 0.08, 24);
  for (let i = 0; i < 27; i++) {
    const lit = on ? Math.max(0, wave(t, 4, (i % 9) * 0.8 - Math.floor(i / 9))) : 0;
    disc(g, -128 + (i % 9) * 32, -80 + Math.floor(i / 9) * 22, 3 + 2.4 * lit, withAlpha(THING, 0.25 + 0.75 * lit));
  }
  if (!on) write(g, "ready, but not needed", 0, 40, 22, SOFT, 500);
  else [0, 1, 2].forEach((k) => writing(g, -132, 10 + k * 30, 264 - k * 40, (s - 2 - k * 0.8) / 0.8, k === 2 ? GREEN : THING));
  at(g, 0, 0, pop((s - 1.8) / 0.4), 1, () => ring(g, 0, 0, 178, withAlpha(GOLD, during(s, 1.8, 3)), 4));
  chip(g, 0, 170, "Mia gets her answer", s - 4.6);
};
