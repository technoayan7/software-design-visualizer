import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import type { Moment } from "../motion";
import { between, during, wave } from "../motion";
import { GOLD, GREEN, NIGHT, RED, SOFT, WHITE, disc, glow, ring, write } from "../pen";
import { DOOR, PEOPLE, STORE, WORK, card, chip, person, pod, type Scene } from "../kit";

/** How much of the traffic the new version gets, 0 to 1. */
export function newShare(since: Moment["since"]): number {
  const up = 0.25 * between(since("quarter"), 0.8, 2) + 0.25 * between(since("half"), 1.8, 3) + 0.5 * between(since("everyone"), 0.8, 2.4);
  return up * (1 - between(since("undo"), 1.7, 2.2));
}

/** People with a phone in their hand. More of them on a busy night. */
export const people: Scene = ({ g, t, since }) => {
  const busy = between(since("busy"), 0.2, 2);
  const many = 12 + Math.round(13 * busy);
  glow(g, 0, 0, 260, PEOPLE, 0.16 + 0.2 * busy);
  for (let k = 0; k < many; k++) {
    // Rows of five, each a little to the side, and new people come in from the edge.
    const [column, line] = [k % 5, Math.floor(k / 5)];
    const x = (column - 2) * 72 + (line % 2 ? 16 : -16);
    const y = -54 - 58 * busy + line * 58;
    person(g, x, y + 2.5 * wave(t, 2, k), 23, k % 4 === 1 ? "#8ee3ff" : PEOPLE, clamp((12 + 13 * busy - k)));
    if ((t * 0.5 + k * 0.37) % 1 < 0.3) glow(g, x + 14, y, 16, GOLD, 0.7);
  }
};

/** One pipe in, two pipes out. The needle says how much goes where. */
export const split: Scene = ({ g, since }) => {
  const share = newShare(since);
  const undo = since("undo") > 1.7;
  glow(g, 0, 0, 260, DOOR, 0.18);
  disc(g, 0, -6, 138, NIGHT);
  disc(g, 0, -6, 138, withAlpha(DOOR, 0.1));
  ring(g, 0, -6, 130, withAlpha(WORK, 0.85), 14, 0, 1);
  ring(g, 0, -6, 130, GOLD, 14, 0.25, 0.25 + share);
  write(g, `${Math.round(share * 100)}%`, 0, -26, 62, undo ? GREEN : share > 0 ? GOLD : SOFT, 700);
  write(g, "to the new version", 0, 26, 22, SOFT, 500);
  write(g, undo ? "all back" : share === 0 ? "nobody yet" : "", 0, 58, 21, undo ? GREEN : SOFT, 500);
};

/** A group of copies of one version. */
function group({ g, t }: Moment, version: string, color: string, here: number[], busy: number, bad = false) {
  glow(g, 0, 0, 260, color, 0.1 + 0.2 * busy);
  card(g, -190, -112, 380, 224, color, 0.15 + 0.4 * busy, 26);
  here.forEach((p, i) => {
    const [x, y] = [-116 + (i % 3) * 116, -46 + Math.floor(i / 3) * 84];
    ring(g, x, y, 30, withAlpha(SOFT, 0.18), 2);
    if (p > 0) pod(g, x, y, 38, bad && i < 2 && (t * 2.2 + i * 0.5) % 1 < 0.5 ? RED : color, { power: 0.25 + 0.6 * busy, alpha: p, scale: 0.6 + 0.4 * p, t });
  });
  write(g, version, 0, 142, 24, color, 600);
}

export const old: Scene = (m) => {
  const everyone = m.since("everyone");
  const share = 1 - newShare(m.since);
  const here = Array.from({ length: 6 }, (_, i) => 1 - between(everyone, 3 + i * 0.6, 3.5 + i * 0.6));
  group(m, here[5] < 0.1 ? "1.4.1: finished" : "1.4.1", WORK, here, share);
};

export const fresh: Scene = (m) => {
  const [beside, half, everyone, undo] = (["beside", "half", "everyone", "undo"] as const).map(m.since);
  const share = newShare(m.since);
  const bug = m.since("bug") > 0 && undo < 1.7;
  // It gets as many copies as its part of the traffic needs.
  const here = Array.from({ length: 6 }, (_, i) => {
    const start = i < 2 ? between(beside, 3 + i * 0.7, 3.7 + i * 0.7) : i < 3 ? between(half, 0.6, 1.2) : between(everyone, 0.4 + (i - 3) * 0.3, 1 + (i - 3) * 0.3);
    return start * (1 - between(undo, 4 + i * 0.5, 4.5 + i * 0.5));
  });
  group(m, bug ? "1.4.2: errors" : "1.4.2", bug ? RED : GOLD, here, share * 0.9 + 0.1, bug);
};

/** The error lines of both versions, and a limit that nobody may cross. */
export const judge: Scene = ({ g, since }) => {
  const bug = since("bug");
  const s = Math.max(since("watch"), bug);
  const over = bug > 4;
  const shown = between(s, 1.8, 5);
  glow(g, 0, 0, 270, over ? RED : STORE, 0.15);
  card(g, -190, -140, 380, 270, over ? RED : STORE, 0.2 + 0.4 * during(s, 1.6, 7));
  write(g, "errors", -164, -108, 22, SOFT, 500, "left");
  const [left, bottom] = [-160, 96];
  const limit = -10;
  g.setLineDash([10, 9]);
  g.strokeStyle = withAlpha(RED, 0.8);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(left, limit);
  g.lineTo(160, limit);
  g.stroke();
  g.setLineDash([]);
  write(g, "limit 1%", left, limit - 20, 20, RED, 600, "left");
  const line = (height: (p: number) => number, color: string) => {
    if (shown <= 0) return;
    g.beginPath();
    for (let k = 0; k <= 60 * shown; k++) g.lineTo(left + (k / 60) * 320, bottom - height(k / 60));
    g.strokeStyle = color;
    g.lineWidth = 5;
    g.stroke();
    const y = bottom - height(shown);
    glow(g, left + shown * 320, y, 34, color, 0.9);
  };
  line((p) => 28 + 7 * Math.sin(p * 21), WORK);
  line((p) => (bug > 0 ? 34 + 150 * clamp((p - 0.3) * 1.6) ** 1.4 + 5 * Math.sin(p * 30) : 38 + 8 * Math.sin(p * 17 + 2)), bug > 0 && shown > 0.55 ? RED : GOLD);
  if (bug > 0) chip(g, 0, 170, "Over the limit: stop", bug - 5, "bad");
  else chip(g, 0, 170, "Same as before: go on", s - 5.2);
  if (s < 0) write(g, "waiting for numbers", 0, 40, 22, SOFT, 500);
  if (shown >= 1 && !over) write(g, "both are low", 0, 28, 22, WHITE, 500);
};
