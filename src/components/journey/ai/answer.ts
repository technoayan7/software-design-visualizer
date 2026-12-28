import { withAlpha } from "../../../lib/theme";
import { DIM, GOLD, GREEN, RED, SOFT, WHITE, at, disc, glow, write } from "../pen";
import { PEOPLE, SPEED, STORE, THING, WORK, box, card, chip, meter, mix, mono, type Scene } from "../kit";
import { between, during, pop, wave } from "../motion";
import { bubble, dots, phone } from "./talk";

const WORDS = ["Yes,", "you", "can.", "I'm", "sorry", "about", "that!"];

/** Mia's question, and the answer that comes word by word. */
export const chat: Scene = ({ g, t, since }) => {
  const [s, stream, end, wrong] = [since("ask"), since("stream"), since("answerEnd"), since("wrongAnswer")];
  phone(g, wrong > 1.8 ? RED : PEOPLE, 0.3 + 0.4 * during(s, 0.6, 5));
  bubble(g, -118, ["My lamp arrived", "broken. Can I", "get a new one?"], s - 0.9, { mine: true });
  const arrived = [1.8, 3.9, 6].filter((moment) => stream > moment).length;
  const count = end > 0 ? Math.min(WORDS.length, 3 + Math.floor(end * 1.6)) : arrived;
  if (wrong > 1.8) bubble(g, 14, ["Sure! You have", "14 days."], wrong - 1.8, { color: RED });
  else if (count > 0) {
    const words = WORDS.slice(0, count);
    bubble(g, 14, [words.slice(0, 3).join(" "), words.slice(3, 5).join(" "), words.slice(5).join(" ")].filter(Boolean), 1, { color: GREEN });
  } else if (s > 3) dots(g, -110, 46, t);
  chip(g, 0, 182, "Nobody checked it", wrong - 4.2, "bad");
};

const SHEETS = [["The rules", 2.3, STORE], ["The chat so far", 3.6, WORK], ["The question", 4.9, GOLD]] as const;
/** A desk with room for a limited amount of paper. */
export const desk: Scene = ({ g, since }) => {
  const s = since("pack");
  glow(g, 0, 0, 270, STORE, 0.15);
  card(g, -190, -140, 380, 280, STORE, 0.12 + 0.4 * during(s, 1.8, 7));
  SHEETS.forEach(([name, from, color], i) => {
    const land = between(s, from, from + 0.7);
    const y = -92 + i * 66;
    box(g, -160, y - 26, 320, 52, 12, withAlpha(DIM, 0.3));
    at(g, -90 * (1 - land), y - 60 * (1 - land), 1, land, () => {
      card(g, -160, -26, 320, 52, color, 0.3 + 0.6 * during(s, from + 0.4, from + 1.4), 12);
      write(g, name, -136, 1, 24, WHITE, 600, "left");
    });
  });
  const full = between(s, 2.3, 6);
  meter(g, -160, 98, 320, 0.03 + 0.12 * full, STORE);
  write(g, "room on the desk", -160, 122, 20, SOFT, 500, "left");
};

const PIECES = [["My", 887, 52], [" lamp", 21102, 80], [" arrived", 14735, 102], [" broken", 11102, 96]] as const;
/** A sentence is cut, and every piece gets its number. */
export const cutter: Scene = ({ g, since }) => {
  const s = since("cut");
  const apart = between(s, 2.4, 3.4);
  glow(g, 0, 0, 270, SPEED, 0.12);
  card(g, -200, -120, 400, 240, SPEED, 0.12 + 0.4 * during(s, 1.7, 7));
  const gap = mix(0, 10, apart);
  let x = -(330 + gap * 3) / 2;
  PIECES.forEach(([word, id, w], i) => {
    const down = between(s, 4 + i * 0.5, 4.6 + i * 0.5);
    const mid = x + w / 2;
    box(g, x, -68, w, 54, mix(4, 14, apart), withAlpha(GOLD, 0.12 + 0.2 * apart), withAlpha(GOLD, 0.25 + 0.7 * apart));
    write(g, word.trim(), mid, -40, 23, WHITE, 600);
    if (down > 0) at(g, mid, mix(-40, 48, down), 1, down, () => {
      box(g, -w / 2, -24, w, 48, 10, withAlpha(SPEED, 0.14));
      mono(g, String(id), 0, 1, 21, SPEED, "center");
    });
    // The knife between two pieces.
    const cut = during(s, 2 + i * 0.2, 2.8 + i * 0.2, 0.3);
    if (i && cut > 0) box(g, x - gap / 2 - 2, -98, 4, 110, 2, withAlpha(WHITE, cut));
    x += w + gap;
  });
  chip(g, 0, 166, "The model sees numbers", s - 6.6, "note");
};

const READ = ["lamp", "arrived", "broken", "new", "one"];
const LINKS = [0.95, 0.2, 0.45, 0.55];
/** Every word looks back at the others. The strongest look wins. */
export const model: Scene = ({ g, t, since }) => {
  const [s, stream] = [since("read"), since("stream")];
  const on = s > 1.8;
  glow(g, 0, 0, 280, WORK, 0.16 + 0.12 * (on ? 0.5 + 0.5 * wave(t, 2) : 0));
  card(g, -200, -145, 400, 285, WORK, 0.15 + 0.5 * Math.max(during(s, 1.7, 8), stream > 0 && stream < 9 ? 0.6 : 0), 26);
  // Layers of small lights: the inner numbers of the model.
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 13; i++) {
      const lit = on ? Math.max(0, wave(t, 3.2, i * 0.7 - k * 1.3)) : 0;
      disc(g, -168 + i * 28, -114 + k * 22, 3 + 2.4 * lit, withAlpha(WORK, 0.25 + 0.75 * lit));
    }
  const place = (i: number) => -152 + i * 76;
  LINKS.forEach((strong, i) => {
    const p = between(s, 2.6 + i * 0.35, 3.3 + i * 0.35);
    if (p <= 0) return;
    const [a, b] = [place(4), place(i)];
    g.beginPath();
    g.moveTo(a, 66);
    g.quadraticCurveTo((a + b) / 2, 66 - 34 * (4 - i) * p, a + (b - a) * p, 66);
    g.strokeStyle = withAlpha(i === 0 && s > 5 ? GOLD : SOFT, 0.25 + 0.75 * strong);
    g.lineWidth = 1.5 + 6 * strong;
    g.stroke();
  });
  READ.forEach((word, i) => {
    const mine = i === 4 || (i === 0 && s > 5);
    box(g, place(i) - 36, 68, 72, 42, 10, withAlpha(mine ? GOLD : WORK, 0.2), mine ? GOLD : withAlpha(WORK, 0.6));
    write(g, word, place(i), 90, 20, WHITE, 600);
  });
  chip(g, 0, 172, "“one” means the lamp", s - 5.6);
};

const NEXT = [
  [["Yes", 71], ["Of", 14], ["Sorry", 9], ["No", 6]],
  [["you", 64], ["we", 21], ["of", 10], ["it", 5]],
  [["can", 82], ["may", 9], ["have", 6], ["get", 3]],
] as const;
const GUESS = [["14 days", 46], ["30 days", 31], ["60 days", 14], ["7 days", 9]] as const;
/** What could come next, and how likely it is. One is picked. */
export const dice: Scene = ({ g, since }) => {
  const [pick, stream, madeUp] = [since("pick"), since("stream"), since("madeUp")];
  const bad = madeUp > 1.8;
  const round = stream > 4.2 ? 2 : stream > 2.1 ? 1 : 0;
  const s = madeUp > 0 ? madeUp : stream > 4.2 ? stream - 2.6 : stream > 2.1 ? stream - 0.5 : pick;
  const rows = bad ? GUESS : NEXT[round];
  const chosen = s > (stream > 0 && !bad ? 1.8 : 4.4);
  const tint = bad ? RED : GREEN;
  glow(g, 0, 0, 270, THING, 0.14);
  card(g, -190, -140, 380, 276, bad && chosen ? RED : THING, 0.15 + 0.4 * during(s, 1.6, 7));
  write(g, "What comes next?", -164, -108, 22, SOFT, 500, "left");
  rows.forEach(([word, chance], i) => {
    const p = between(s, stream > 0 && !bad ? 1.6 : 2 + i * 0.35, stream > 0 && !bad ? 1.9 : 2.7 + i * 0.35);
    const y = -58 + i * 50;
    const won = chosen && i === 0;
    if (won) box(g, -178, y - 23, 356, 46, 12, withAlpha(tint, 0.2), tint);
    if (p <= 0) return;
    write(g, word, -160, y, 24, won ? WHITE : SOFT, won ? 700 : 500, "left");
    box(g, -44, y - 9, 140, 18, 9, withAlpha(DIM, 0.6));
    box(g, -44, y - 9, Math.max(18, 1.6 * chance * p), 18, 9, won ? tint : THING);
    write(g, `${Math.round(chance * p)}%`, 164, y, 22, won ? WHITE : SOFT, 600, "right");
  });
  chip(g, 0, 172, bad ? "Sounds good, isn't true" : "Likely, not certain", (bad ? madeUp : pick) - 5.4, bad ? "bad" : "note", stream > 0 && !bad ? 0 : 1);
  if (chosen && !bad && stream < 0) glow(g, 0, -58, 150 * pop((s - 4.4) / 0.5), tint, 0.2);
};
