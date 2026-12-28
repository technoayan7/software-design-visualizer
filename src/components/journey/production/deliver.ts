import { withAlpha } from "../../../lib/theme";
import { between, during, pop, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, tick, write } from "../pen";
import { SPEED, STORE, WORK, box, card, chip, cross, drum, machines, meter, mono, row, sheet, type Copy, type Scene } from "../kit";

/** The settings file: one number changes. */
export const settings: Scene = ({ g, since }) => {
  const s = since("number");
  const fresh = between(s, 3, 3.6);
  glow(g, 0, 0, 270, STORE, 0.14);
  sheet(g, "live settings, in Git", STORE, 0.2 + 0.5 * during(s, 2.8, 6));
  row(g, -36, "version", s > 3 ? "1.4.2" : "1.4.1", fresh);
  row(g, 24, "copies", "6");
  row(g, 84, "cpu", "500m");
  if (fresh > 0 && s < 5) glow(g, 130, -36, 90, GOLD, 0.6 * during(s, 2.9, 4.8));
};

/** Argo CD holds two pictures next to each other: what Git says, and what runs. */
export const argo: Scene = ({ g, t, since }) => {
  const s = since("sync");
  const [stuck, apply] = [since("stuck"), since("apply")];
  const looking = during(s, 1.6, 3.6);
  const [differs, same] = [between(s, 3.6, 4.1), between(apply, 7, 7.6)];
  const failed = stuck > 6.6;
  const tint = failed ? RED : same > 0.5 ? GREEN : differs > 0.5 ? GOLD : WORK;
  glow(g, 0, -10, 270, tint, 0.18 + 0.2 * looking);
  for (let k = 0; k < 2; k++) {
    const turn = (k ? -1 : 1) * t * (0.05 + 0.25 * looking) + k / 2;
    ring(g, 0, -20, 150, withAlpha(tint, 0.85), 5, turn, turn + 0.3);
  }
  const sides: Array<[number, string, string]> = [[-68, "Git", s > 0 ? "1.4.2" : "1.4.1"], [68, "Running", same > 0.5 ? "1.4.2" : "1.4.1"]];
  for (const [x, name, version] of sides) {
    card(g, x - 60, -76, 120, 112, tint, 0.3 + 0.5 * looking, 18);
    write(g, name, x, -46, 21, SOFT, 500);
    mono(g, version, x, -4, 25, version === "1.4.2" ? GOLD : WHITE, "center");
  }
  disc(g, 0, -20, 24, NIGHT);
  ring(g, 0, -20, 24, tint, 3);
  write(g, same > 0.5 || s < 3.6 ? "=" : "≠", 0, -19, 30, tint, 700);
  if (failed) chip(g, 0, 158, "Stopped", stuck - 6.6, "bad");
  else if (same > 0) chip(g, 0, 158, "The same again", apply - 7);
  else chip(g, 0, 158, "Not the same", s - 3.8, "note");
};

const PLACES = [["Test", "2"], ["Practice", "2"], ["Real shop", "6"]] as const;
/** One template with holes. Each place puts in its own numbers. */
export const helm: Scene = ({ g, t, since }) => {
  const s = since("blanks");
  // Test, practice, and then the real shop, where it stays.
  const turn = s < 1.8 ? -1 : Math.min(2, Math.floor((s - 1.8) / 1.5));
  const inside = turn < 0 ? 0 : between(s - 1.8 - turn * 1.5, 0.1, 0.7);
  glow(g, 0, 0, 270, WORK, 0.16);
  card(g, -190, -150, 380, 190, WORK, 0.2 + 0.3 * during(s, 1.6, 7));
  write(g, "one template", -164, -120, 22, SOFT, 500, "left");
  for (const [i, name] of ["copies:", "version:"].entries()) {
    const y = -70 + i * 60;
    mono(g, name, -160, y, 25, WHITE);
    g.setLineDash(inside > 0.9 ? [] : [7, 7]);
    box(g, 6, y - 23, 156, 46, 10, withAlpha(GOLD, 0.18 * inside), withAlpha(inside > 0.5 ? GOLD : SOFT, 0.8));
    g.setLineDash([]);
    const value = i ? "1.4.2" : turn < 0 ? "" : PLACES[turn][1];
    at(g, 84, y + 70 * (1 - inside), 1, inside, () => mono(g, value, 0, 0, 26, GOLD, "center"));
  }
  PLACES.forEach(([name], i) => {
    const on = i === turn;
    at(g, -128 + i * 128, 100, on ? 1.05 : 1, 1, () => {
      card(g, -60, -28, 120, 56, on ? GOLD : SOFT, on ? 0.7 : 0, 14);
      write(g, name, 0, 1, 22, on ? WHITE : SOFT, 600);
    });
  });
  // The wheel of the ship.
  at(g, 158, -122, 1, 0.9, () => {
    g.rotate(t * 0.5);
    ring(g, 0, 0, 13, WORK, 3);
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      box(g, 10, -1.5, 11, 3, 1, WORK);
    }
  });
};

/** A small program that does one thing and stops. */
export const job: Scene = ({ g, t, since }) => {
  const [s, stuck] = [since("column"), since("stuck")];
  const done = s > 6.4;
  const tries = stuck > 0 ? [2, 3.5, 5] : [];
  const failed = stuck > 6.4;
  const tint = failed ? RED : done ? GREEN : SPEED;
  const work = stuck > 0 ? ((stuck - 2) % 1.5) / 1.2 : between(s, 2, 6.2);
  const busy = s > 1.8 || stuck > 1.8;
  glow(g, 0, -10, 260, tint, 0.16 + 0.24 * during(Math.max(s, stuck), 1.7, 6.4));
  disc(g, 0, -20, 124, NIGHT);
  disc(g, 0, -20, 124, withAlpha(tint, 0.1));
  ring(g, 0, -20, 124, withAlpha(tint, 0.25), 8);
  if (busy) ring(g, 0, -20, 124, tint, 8, 0, failed || done ? 1 : work);
  write(g, "Add a column", 0, -62, 25, WHITE, 600);
  mono(g, "delivery_fee", 0, -24, 23, done ? GREEN : GOLD, "center");
  if (stuck > 0) {
    for (const [i, from] of tries.entries()) {
      ring(g, -46 + i * 46, 32, 15, stuck > from ? RED : DIM, 3);
      cross(g, -46 + i * 46, 32, 20, RED, (stuck - from - 1) / 0.3);
    }
  } else if (done) tick(g, 0, 32, 44, GREEN, (s - 6.4) / 0.4);
  else write(g, busy ? "working…" : "runs once", 0, 30, 22, SOFT, 500);
  if (failed) chip(g, 0, 158, "Failed three times", stuck - 6.4, "bad");
  else chip(g, 0, 158, "Done, and gone", s - 6.8);
  if (!busy) ring(g, 0, -20, 138, withAlpha(tint, 0.3 + 0.1 * wave(t, 2)), 2);
};

/** The table that gets one more column. */
export const table: Scene = ({ g, since }) => {
  const s = since("column");
  const grow = between(s, 5.4, 6.4);
  glow(g, 0, 10, 260, STORE, 0.16 + 0.3 * during(s, 5.3, 7.6));
  for (const y of [126, 70, 14]) drum(g, y, STORE, 0.2 + 0.5 * during(s, 5.3, 7), 150, 56);
  const names = ["id", "dish", "price"];
  const w = 256 / (3 + grow);
  names.forEach((name, i) => {
    const x = -128 + i * w;
    box(g, x + 3, -10, w - 6, 116, 8, withAlpha(NIGHT, 0.75), withAlpha(STORE, 0.6));
    write(g, name, x + w / 2, 14, 20, WHITE, 600);
    for (const k of [0, 1, 2]) box(g, x + 12, 40 + k * 20, (w - 24) * (0.9 - 0.2 * ((i + k) % 3)), 8, 4, withAlpha(SOFT, 0.45));
  });
  if (grow > 0.1) {
    const x = -128 + 3 * w;
    box(g, x + 3, -10, w * Math.min(1, grow) - 6, 116, 8, withAlpha(GOLD, 0.16), GOLD);
    if (grow > 0.8) write(g, "fee", x + (w * grow) / 2, 14, 20, GOLD, 600);
  }
  chip(g, 0, -108, "One more column", s - 6.6);
};

/** Three machines with six copies. Kubernetes changes them one by one. */
export const cluster: Scene = ({ g, t, since }) => {
  const s = since("apply");
  const copies: Copy[] = [];
  let ready = 0;
  for (let i = 0; i < 6; i++) {
    const from = 2.2 + i * 0.85;
    const [machine, place] = [i % 3, Math.floor(i / 3)];
    const fresh = between(s, from, from + 0.5);
    if (fresh > 0.5) ready++;
    // The new one is there before the old one goes.
    copies.push({ machine, place, color: WORK, here: 1 - between(s, from + 0.5, from + 0.85) });
    copies.push({ machine, place: place + 2, color: GOLD, power: 0.4 + 0.5 * during(s, from, from + 1.2), here: fresh });
  }
  glow(g, 0, 0, 290, WORK, 0.15);
  machines(g, t, copies, [1, 1, 1]);
  at(g, 0, 172, pop(1), 1, () => {
    write(g, ready === 6 ? "6 of 6 on 1.4.2" : s > 2 ? `${ready} of 6 on 1.4.2` : "6 copies of 1.4.1", 0, 0, 24, ready === 6 ? GREEN : s > 2 ? GOLD : SOFT, 600);
    if (s > 2) meter(g, -110, 26, 220, ready / 6, ready === 6 ? GREEN : GOLD, 8);
  });
};

