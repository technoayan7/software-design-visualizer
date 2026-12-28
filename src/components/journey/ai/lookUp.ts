import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { DIM, GOLD, GREEN, RED, SOFT, WHITE, at, disc, glow, ring, write } from "../pen";
import { PEOPLE, SPEED, STORE, THING, WORK, box, card, chip, cross, drum, mix, mono, type Scene } from "../kit";
import { between, during, pop, wave } from "../motion";
import { bubble, phone } from "./talk";

/** A pile of pages under the moon. */
export const pages: Scene = ({ g, t, since }) => {
  const s = since("prepare");
  glow(g, 0, 0, 260, THING, 0.13);
  for (const k of [4, 3, 2, 1, 0]) {
    const [x, y] = [-50 + k * 14, 20 - k * 13];
    card(g, x - 92, y - 112, 184, 224, THING, k ? 0.05 : 0.3 + 0.4 * during(s, 0.4, 3), 12);
  }
  write(g, "Returns", -126, -60, 24, WHITE, 700, "left");
  for (const k of [0, 1, 2, 3, 4]) box(g, -126, -30 + k * 24, k % 3 === 2 ? 90 : 146, 9, 4, withAlpha(SOFT, 0.4));
  // The moon: this happens at night, before anybody asks.
  disc(g, 148, -106, 30, "#ffe9b0");
  disc(g, 160, -114, 26, "#0a1020");
  glow(g, 148, -106, 70, SPEED, 0.3 + 0.08 * wave(t, 1.5));
  chip(g, 0, 170, "300 pages", s - 0.8, "note");
};

const PARTS = [["Broken on arrival", GOLD], ["Used lamps", WORK], ["Gifts", STORE]] as const;
/** One page becomes pieces, and every piece keeps the heading. */
export const knife: Scene = ({ g, since }) => {
  const s = since("prepare");
  const apart = between(s, 3, 4);
  const named = between(s, 4.6, 5.4);
  glow(g, 0, 0, 260, WORK, 0.14);
  if (s < 1.9) {
    box(g, -140, -130, 280, 260, 16, withAlpha(DIM, 0.25), withAlpha(SOFT, 0.3));
    write(g, "waiting for a page", 0, 0, 22, SOFT, 500);
    return;
  }
  PARTS.forEach(([name, color], i) => {
    const y = (i - 1) * mix(80, 98, apart);
    card(g, -168, y - 40, 336, 80, color, 0.2 + 0.5 * during(s, 3 + i * 0.3, 6), mix(4, 14, apart));
    write(g, name, -148, y + mix(-18, 14, named), 23, WHITE, 600, "left");
    if (named > 0) at(g, -148, y - 17, 1, named, () => write(g, "Returns >", 0, 0, 20, color, 600, "left"));
    else box(g, -148, y + 8, 250, 9, 4, withAlpha(SOFT, 0.4));
    if (i) {
      const cut = during(s, 2.4 + i * 0.25, 3.4 + i * 0.25, 0.3);
      box(g, -190, y - 40 - 9 * apart - 2, 380 * cut, 4, 2, withAlpha(WHITE, cut));
    }
  });
  chip(g, 0, 176, "The heading stays", s - 6, "good");
};

/** Places on the map of meanings. Neighbours mean similar things. */
const SPOTS = [[-104, -64, 0], [-74, -92, 0], [-128, -100, 0], [-60, -52, 0], [92, -78, 1], [126, -50, 1], [70, -40, 1], [112, -100, 1], [-20, 72, 2], [26, 92, 2], [52, 60, 2], [-52, 98, 2]] as const;
const GROUPS = [["broken", -96, -122, GOLD], ["shipping", 98, -122, WORK], ["bulbs", 2, 36, STORE]] as const;
export const points: Scene = ({ g, t, since }) => {
  const s = since("place");
  glow(g, 0, 0, 270, STORE, 0.14);
  card(g, -190, -145, 380, 280, STORE, 0.12 + 0.4 * during(s, 1.8, 7));
  for (const k of [-1, 0, 1]) {
    box(g, k * 95, -138, 1.5, 266, 0, withAlpha(SOFT, 0.1));
    box(g, -184, k * 70, 368, 1.5, 0, withAlpha(SOFT, 0.1));
  }
  SPOTS.forEach(([x, y, group], i) => {
    const p = between(s, 1.9 + i * 0.25, 2.7 + i * 0.25);
    if (p <= 0) return;
    const color = GROUPS[group][3];
    const [px, py] = [mix(-190, x, p), mix(0, y, p)];
    glow(g, px, py, 26, color, 0.7 + 0.2 * wave(t, 2, i));
    disc(g, px, py, 7, color);
  });
  GROUPS.forEach(([name, x, y, color], i) => at(g, x, y, 1, between(s, 5.2 + i * 0.4, 5.8 + i * 0.4), () => write(g, name, 0, 0, 22, color, 600)));
  chip(g, 0, 170, "Close means similar", s - 6.6);
};

const LABELS = ["date", "language", "who may read"];
/** The vector database: all the places, and a few facts next to each. */
export const shelf: Scene = ({ g, t, since }) => {
  const [s, search, two] = [since("keep"), since("search"), since("two")];
  const asked = Math.max(during(search, 6.4, 9.5), during(two, 1.8, 4));
  const here = s > 1.8;
  glow(g, 0, 0, 270, asked > 0 ? GOLD : STORE, 0.14 + 0.25 * asked);
  at(g, 0, -10, 1, 1, () => {
    for (const k of [0, 1, 2]) drum(g, 104 - k * 60, STORE, 0.15 + 0.5 * Math.max(during(s, 1.8 + k * 0.3, 4), asked), 150, 54);
  });
  if (here)
    for (let k = 0; k < 14; k++) {
      const [x, y] = [-112 + ((k * 67) % 226), -84 + ((k * 41) % 34)];
      const hit = k % 5 === 1 ? asked : 0;
      glow(g, x, y, 16 + 16 * hit, hit > 0 ? GOLD : STORE, 0.5 + 0.2 * wave(t, 2, k));
      disc(g, x, y, 4 + 3 * hit, hit > 0 ? GOLD : STORE);
    }
  LABELS.forEach((name, i) => at(g, 0, -15 + i * 60, 1, between(s, 3.6 + i * 0.6, 4.2 + i * 0.6), () => write(g, name, 0, 0, 22, WHITE, 600)));
  chip(g, 0, 172, "20 pieces found", search - 7.2);
};

export const asked: Scene = ({ g, since }) => {
  const s = since("search");
  phone(g, PEOPLE, 0.2 + 0.4 * during(s, 0, 3));
  bubble(g, -110, ["My lamp arrived", "broken. Can I", "get a new one?"], s - 0.2, { mine: true });
};

const FOUND = [["by meaning", ["broken lamp", "damaged"], WORK], ["by word", ["lamp", "broken"], THING]] as const;
/** The question is written again, and then two searches look at the same time. */
export const finder: Scene = ({ g, t, since }) => {
  const s = since("search");
  const clear = between(s, 2.4, 3.4);
  glow(g, 0, 0, 270, GOLD, 0.12 + 0.15 * during(s, 1.9, 8));
  card(g, -196, -140, 392, 280, GOLD, 0.12 + 0.4 * during(s, 1.8, 8));
  if (s < 1.9) write(g, "waiting for a question", 0, 0, 22, SOFT, 500);
  else {
    at(g, -172, -108, 1, 1 - 0.55 * clear, () => write(g, "“… get a new one?”", 0, 0, 22, SOFT, 500, "left"));
    at(g, -172, -72, 1, clear, () => write(g, "exchange a broken lamp", 0, 0, 25, GOLD, 700, "left"));
  }
  FOUND.forEach(([name, words, color], i) => {
    const p = between(s, 3.8 + i * 0.3, 4.5 + i * 0.3);
    if (p <= 0) return;
    const y = 4 + i * 74;
    at(g, 0, y, 1, p, () => {
      card(g, -172, -30, 344, 60, color, 0.4, 14);
      ring(g, -140 + 5 * wave(t, 4, i), -4, 12, color, 4);
      write(g, name, -112, 0, 23, WHITE, 600, "left");
      write(g, words[Math.floor(t + i) % 2], 156, 0, 20, color, 500, "right");
    });
  });
};

const KEPT = [["60 days, free", "p. 12"], ["photo is enough", "p. 9"], ["how to send it", "p. 31"]];
/** Twenty pieces, read one by one. Three stay. */
export const reader: Scene = ({ g, t, since }) => {
  const stale = since("stale");
  const s = Math.max(since("careful"), stale);
  const chosen = between(s, 4.6, 5.6);
  const bad = stale > 5.4;
  glow(g, 0, 0, 270, bad ? RED : SPEED, 0.13);
  card(g, -190, -140, 380, 276, bad ? RED : SPEED, 0.12 + 0.4 * during(s, 1.7, 7.5));
  if (chosen < 1) at(g, 0, 0, 1, 1 - chosen, () => {
    const now = Math.floor(clamp((s - 2) / 2.6) * 20);
    for (let k = 0; k < 20; k++) {
      const [x, y] = [-164 + (k % 5) * 67, -112 + Math.floor(k / 5) * 60];
      const reading = s > 2 && k === now;
      box(g, x, y, 58, 48, 8, withAlpha(reading ? GOLD : SOFT, reading ? 0.4 : s > 1.8 ? 0.14 : 0.05), withAlpha(reading ? GOLD : SOFT, reading ? 1 : 0.3));
      if (s > 1.8) for (const l of [0, 1, 2]) box(g, x + 8, y + 11 + l * 10, l === 2 ? 24 : 42, 5, 2, withAlpha(SOFT, 0.5));
    }
  });
  const rows = stale > 0 ? [["14 days only", "p. 88"], ...KEPT.slice(0, 2)] : KEPT;
  rows.forEach(([text, page], i) => at(g, 0, -86 + i * 82, 1, between(s, 4.8 + i * 0.35, 5.5 + i * 0.35), () => {
    const old = stale > 0 && i === 0;
    card(g, -168, -33, 336, 66, old ? RED : i ? WORK : GREEN, i ? 0.25 : 0.7 + 0.2 * wave(t, 3), 14);
    write(g, text, -148, 0, 23, WHITE, 600, "left");
    write(g, page, 148, 0, 21, old ? RED : SOFT, 600, "right");
  }));
  if (stale > 0) chip(g, 0, 172, "From last year", stale - 6.2, "bad");
  else chip(g, 0, 172, "3 of 20 stay", s - 6.2);
};

/** The answer, with the page it comes from. */
export const cited: Scene = ({ g, since }) => {
  const wrong = since("staleAnswer");
  const s = Math.max(since("cite"), wrong);
  const bad = wrong > 1.8;
  const color = bad ? RED : GREEN;
  phone(g, s > 1.8 ? color : PEOPLE, 0.25 + 0.5 * during(s, 1.8, 6));
  bubble(g, -118, ["Can I get", "a new one?"], 1, { mine: true, w: 160 });
  bubble(g, -22, bad ? ["No, sorry. You", "had only 14 days."] : ["Yes! You have", "60 days."], s - 1.9, { color });
  at(g, -128, 86, pop((s - 3.6) / 0.5), clamp((s - 3.6) * 4), () => {
    box(g, 0, -22, 150, 44, 22, withAlpha(color, 0.25), color);
    mono(g, bad ? "page 88" : "page 12", 75, 1, 22, WHITE, "center");
  });
  if (bad && s > 5) cross(g, 60, 86, 34, RED, (s - 5) / 0.5);
  chip(g, 0, 182, bad ? "The page was too old" : "Mia can check it", s - 5, bad ? "bad" : "good");
};
