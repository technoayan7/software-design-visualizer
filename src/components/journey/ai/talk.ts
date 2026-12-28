import { withAlpha } from "../../../lib/theme";
import { between, pop } from "../motion";
import { SOFT, WHITE, at, disc, glow, write, type Pen } from "../pen";
import { PEOPLE, box, card } from "../kit";

/** A phone with a chat on it. */
export function phone(g: Pen, color = PEOPLE, power = 0.35) {
  glow(g, 0, 0, 260, color, 0.16 + 0.15 * power);
  card(g, -150, -156, 300, 306, color, power, 34);
  box(g, -138, -144, 276, 282, 26, "#0a1222");
  box(g, -26, -136, 52, 7, 4, withAlpha(SOFT, 0.35));
}

/** Words in a bubble: from a person on the right, from the assistant on the left. `s`: seconds since it came. */
export function bubble(g: Pen, y: number, lines: string[], s: number, { mine = false, color = PEOPLE, w = 218 } = {}) {
  if (s <= 0) return;
  const h = 26 + lines.length * 28;
  const x = mine ? 128 - w : -128;
  at(g, x + (mine ? w : 0), y, pop(s / 0.45), Math.min(1, s * 5), () => {
    const left = mine ? -w : 0;
    box(g, left, 0, w, h, 18, withAlpha(color, mine ? 0.32 : 0.18), withAlpha(color, 0.85));
    lines.forEach((line, i) => write(g, line, left + 16, 27 + i * 28, 21, WHITE, 500, "left"));
  });
}

/** Three dots: somebody is writing. */
export function dots(g: Pen, x: number, y: number, t: number, color = SOFT) {
  for (const k of [0, 1, 2]) disc(g, x + k * 20, y - 5 * Math.max(0, Math.sin(t * 6 - k * 0.8)), 6, color);
}

/** The first letters of a text, as if somebody types it between two moments. */
export const typed = (text: string, s: number, from: number, to: number) => text.slice(0, Math.round(text.length * between(s, from, to)));
