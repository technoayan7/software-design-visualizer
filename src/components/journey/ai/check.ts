import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { DIM, GOLD, GREEN, RED, SOFT, WHITE, at, disc, glow, tick, write } from "../pen";
import { DOOR, PEOPLE, SPEED, STORE, THING, WORK, box, card, chip, cross, meter, mono, person, spinner, type Scene } from "../kit";
import { between, during, wave } from "../motion";
import { typed } from "./talk";

/** The prompt in an editor. One sentence is new. */
export const change: Scene = ({ g, t, since }) => {
  const s = since("edit");
  const text = typed("Be warm and friendly.", s, 2.2, 4.6);
  glow(g, 0, 0, 260, PEOPLE, 0.15);
  card(g, -196, -130, 392, 256, PEOPLE, 0.2 + 0.4 * during(s, 1, 6));
  mono(g, "prompt.txt", -172, -98, 22, SOFT);
  mono(g, "You are the assistant", -172, -50, 24, WHITE);
  mono(g, "of a small lamp shop.", -172, -14, 24, WHITE);
  if (s > 1.8) box(g, -184, 8, 368, 44, 8, withAlpha(GREEN, 0.18));
  mono(g, text, -172, 31, 24, GREEN);
  if (s > 1.8 && s < 5.4 && (t * 2) % 2 < 1.2) box(g, -170 + text.length * 14.4, 14, 3, 32, 1, WHITE);
  mono(g, "Name the page you used.", -172, 78, 24, WHITE);
  chip(g, 0, 170, "Version 15", s - 5.2, "note");
};

/** Sixty questions, and one more after every mistake. */
export const exam: Scene = ({ g, t, since }) => {
  const [s, grow] = [since("exam"), since("grow")];
  const more = between(grow, 2.4, 3.2);
  glow(g, 0, 0, 270, STORE, 0.14 + 0.2 * during(grow, 1.9, 5));
  card(g, -190, -145, 380, 286, STORE, 0.15 + 0.4 * Math.max(during(s, 1.6, 5), during(grow, 1.8, 6)));
  for (let k = 0; k < 60; k++) {
    const p = between(s, 1.8 + k * 0.03, 2.2 + k * 0.03);
    const [x, y] = [-153 + (k % 10) * 34, -112 + Math.floor(k / 10) * 32];
    box(g, x - 12, y - 11, 24, 22, 6, withAlpha([STORE, WORK, SPEED, DOOR, THING, PEOPLE][Math.floor(k / 10)], 0.12 + 0.5 * p));
  }
  if (more > 0) {
    glow(g, -153, 80, 60, GOLD, (0.5 + 0.2 * wave(t, 4)) * more);
    box(g, -165, 69, 24 * more, 22, 6, GOLD);
    at(g, -128, 80, 1, more, () => write(g, "Which candles do you sell?", 0, 0, 21, GOLD, 600, "left"));
  }
  write(g, more > 0.5 ? "61 questions" : "60 questions", 0, 116, 23, more > 0.5 ? GOLD : WHITE, 600);
  chip(g, 0, 178, "Never again by surprise", grow - 5.4);
};

/** The new version answers all of them, three times. */
export const attempt: Scene = ({ g, t, since }) => {
  const s = since("exam");
  const p = between(s, 6.6, 9.4);
  glow(g, 0, 0, 260, WORK, 0.14 + 0.2 * during(s, 6.4, 10));
  card(g, -180, -120, 360, 236, WORK, 0.15 + 0.4 * during(s, 6.4, 10));
  [0, 1, 2].forEach((k) => {
    const y = -72 + k * 54;
    write(g, `try ${k + 1}`, -154, y, 23, SOFT, 600, "left");
    meter(g, -76, y, 230, clamp(p * 3 - k), p * 3 - k >= 1 ? GREEN : GOLD, 16);
  });
  if (p > 0 && p < 1) spinner(g, -138, 84, 14, t, GOLD);
  else if (p >= 1) tick(g, -138, 84, 28, GREEN, 1);
  write(g, `${Math.round(180 * p)} answers`, -108, 84, 25, WHITE, 700, "left");
};

const VERDICTS = [["names the price", "code", true], ["the link works", "code", true], ["a real answer", "model", true], ["stays with the facts", "model", false]] as const;
/** Two judges: code for what can be counted, a model for the rest. */
export const judge: Scene = ({ g, since }) => {
  const [grade, six] = [since("grade"), since("six")];
  const s = six > 0 ? six - 2.4 : grade;
  glow(g, 0, 0, 270, DOOR, 0.14 + 0.2 * during(s, 1.8, 6));
  card(g, -196, -145, 392, 286, DOOR, 0.15 + 0.4 * during(s, 1.7, 7));
  VERDICTS.forEach(([name, who, fine], i) => {
    const y = -106 + i * 67;
    const p = between(s, 2 + i * 0.9, 2.5 + i * 0.9);
    const tint = p > 0 ? (fine ? GREEN : RED) : SOFT;
    box(g, -176, y - 27, 352, 54, 12, withAlpha(tint, 0.05 + 0.14 * p), withAlpha(tint, 0.25 + 0.6 * p));
    write(g, name, -156, y - 1, 22, p > 0 ? WHITE : SOFT, 600, "left");
    write(g, who, 122, y - 1, 20, who === "code" ? SPEED : WORK, 600, "right");
    if (p > 0) (fine ? tick : cross)(g, 150, y, 26, tint, p);
  });
  if (six < 0) chip(g, 0, 178, "Yes or no, never “7 of 10”", grade - 6, "note");
};

const GROUPS = [["returns", 9, 9, 9], ["orders", 8, 9, 10], ["refunds", 9, 9, 4]] as const;
/** The new version against the old one, group by group. The door opens only when nothing got worse. */
export const bar: Scene = ({ g, since }) => {
  const [well, hurt] = [since("compare"), since("hurt")];
  const s = Math.max(well, hurt);
  const bad = hurt > 0;
  const seen = between(s, 4, 4.6);
  const worse = bad && seen > 0.5;
  const tint = worse ? RED : seen > 0.5 ? GREEN : GOLD;
  glow(g, 0, 0, 270, tint, 0.14 + 0.2 * during(s, 4, 8));
  card(g, -190, -145, 380, 286, tint, 0.15 + 0.4 * during(s, 1.7, 8));
  const total = bad ? 53 : 54;
  write(g, "before", -164, -114, 20, SOFT, 500, "left");
  write(g, "51 of 60", -164, -84, 26, SOFT, 700, "left");
  write(g, "new", 164, -114, 20, SOFT, 500, "right");
  write(g, s > 1.8 ? `${Math.round(total * between(s, 1.8, 2.8))} of 60` : "–", 164, -84, 30, GOLD, 700, "right");
  GROUPS.forEach(([name, before, good, poor], i) => {
    const y = -26 + i * 54;
    const value = (bad ? poor : good) * between(s, 2.6 + i * 0.3, 3.4 + i * 0.3);
    const fell = worse && i === 2;
    if (fell) box(g, -178, y - 24, 356, 48, 10, withAlpha(RED, 0.2), RED);
    write(g, name, -164, y, 22, fell ? WHITE : SOFT, 600, "left");
    meter(g, -56, y - 7, 170, before / 10, withAlpha(SOFT, 0.6), 9);
    meter(g, -56, y + 7, 170, value / 10, fell ? RED : GREEN, 11);
    write(g, String(Math.round(value)), 164, y, 23, fell ? RED : WHITE, 700, "right");
  });
  if (bad) chip(g, 0, 178, "Refunds got worse: stop", hurt - 5, "bad");
  else chip(g, 0, 178, "Nothing got worse: open", well - 5);
};

/** Customers. A few of them talk to the new version first. */
export const live: Scene = ({ g, t, since }) => {
  const [s, follow] = [since("compare") - 7.6, since("follow")];
  const share = s > 0 ? (follow > 0 ? 1 : 0.15) : 0;
  glow(g, 0, 0, 260, PEOPLE, 0.16);
  card(g, -190, -130, 380, 256, PEOPLE, 0.15, 26);
  for (let k = 0; k < 15; k++) {
    const [x, y] = [-136 + (k % 5) * 68, -78 + Math.floor(k / 5) * 70];
    const first = k === 7 || k === 3 || (follow > 0 && k !== 11);
    const color = share && first ? GOLD : k === 11 && follow > 0 ? RED : WORK;
    person(g, x, y + 2 * wave(t, 2, k), 24, color);
    if ((t * 0.5 + k * 0.37) % 1 < 0.35) disc(g, x + 20, y - 24, 5, withAlpha(WHITE, 0.8));
  }
  if (share) chip(g, 0, 160, share < 1 ? "A few get the new one" : "One is unhappy", share < 1 ? s : follow, share < 1 ? "note" : "bad");
};

const SPANS = [["check input", 0, 0.03, DOOR], ["search", 0.03, 0.08, STORE], ["model", 0.12, 0.24, WORK], ["find order", 0.37, 0.06, THING], ["model", 0.44, 0.52, WORK]] as const;
/** One talk as bars: which step came when, how long it took, and what it cost. */
export const trace: Scene = ({ g, since }) => {
  const [follow, six] = [since("follow"), since("six")];
  const s = six > 0 ? six - 0.2 : follow;
  const bad = follow > 5.4 && six < -50;
  glow(g, 0, 0, 270, SPEED, 0.13 + 0.2 * during(s, 1.8, 6));
  card(g, -196, -140, 392, 276, SPEED, 0.15 + 0.4 * during(s, 1.7, 7));
  write(g, "one talk", -172, -108, 22, SOFT, 500, "left");
  if (s > 2) write(g, "6.8 s, €0.011", 172, -108, 23, GOLD, 700, "right");
  SPANS.forEach(([name, from, long, color], i) => {
    const p = between(s, 1.9 + i * 0.5, 2.6 + i * 0.5);
    const y = -62 + i * 42;
    const wrong = bad && i === 1;
    if (wrong) box(g, -184, y - 20, 368, 40, 8, withAlpha(RED, 0.2), RED);
    write(g, name, -172, y, 21, wrong ? WHITE : SOFT, 600, "left");
    box(g, -44, y - 10, 216, 20, 6, withAlpha(DIM, 0.5));
    if (p > 0) box(g, -44 + 216 * from, y - 10, Math.max(7, 216 * long * p), 20, 6, wrong ? RED : color);
  });
  if (bad) chip(g, 0, 172, "The search found nothing", follow - 5.6, "bad");
};
