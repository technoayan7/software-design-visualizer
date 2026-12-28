import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { between, during, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, tick, write } from "../pen";
import { DOOR, SPEED, WORK, box, card, chip, loadColor, machines, meter, mix, pod, type Copy, type Scene } from "../kit";

/** All copies on all machines. Their colour says how busy they are. */
export const copies: Scene = ({ g, t, since }) => {
  const [busy, rent, lost, heal] = (["busy", "rent", "lost", "heal"] as const).map(since);
  const third = between(rent, 0.6, 1.4);
  const dead = lost > 1.4;
  const calm = between(rent, 4, 5.4);
  const load = mix(mix(0.35, 0.9, between(busy, 1.4, 3.4)), 0.6, calm);
  const after = dead ? mix(load, 0.9, between(lost, 1.6, 3)) : load;
  const now = heal > 0 ? mix(0.9, 0.6, between(heal, 5, 6.4)) : after;
  const all: Copy[] = [];
  const add = (machine: number, place: number, here = 1, color = loadColor(now)) => all.push({ machine, place, here, color, power: 0.35 + 0.4 * now });
  for (let i = 0; i < 6; i++) add(i % 2, Math.floor(i / 2));
  for (let i = 0; i < 3; i++) {
    add(2, i, between(rent, 1.8 + i * 0.6, 2.4 + i * 0.6) * (dead ? 1 - between(lost, 1.4, 1.7) : 1), dead ? RED : undefined);
    add(i % 2, 3 + Math.floor(i / 2), between(heal, 2 + i * 0.8, 2.6 + i * 0.8), heal < 5 ? GOLD : undefined);
  }
  glow(g, 0, 0, 290, loadColor(now), 0.14);
  const flicker = lost > 0.8 && !dead ? (Math.sin(t * 47) > 0 ? 1 : 0.2) : 1;
  machines(g, t, all, [1, 1, dead ? 0 : third * flicker]);
  if (dead) write(g, "off", 136, 0, 26, RED, 700);
  const count = all.filter((c) => (c.here ?? 1) > 0.5).length;
  at(g, 0, 176, 1, 1, () => {
    write(g, `${count} copies, each ${Math.round(now * 100)}% busy`, 0, -4, 24, loadColor(now), 600);
    meter(g, -120, 24, 240, now, loadColor(now), 9);
  });
};

/** A dial with a goal. */
export const scaler: Scene = ({ g, since }) => {
  const s = since("more");
  const load = mix(0.35, 0.9, between(since("busy"), 1.4, 3.4)) - 0.3 * between(since("rent"), 4, 5.4);
  const [from, turn] = [0.62, 0.76];
  const tint = loadColor(load);
  glow(g, 0, -20, 260, SPEED, 0.14 + 0.2 * during(s, 1.6, 6));
  disc(g, 0, -20, 138, NIGHT);
  disc(g, 0, -20, 138, withAlpha(SPEED, 0.07));
  ring(g, 0, -20, 122, DIM, 16, from, from + turn);
  ring(g, 0, -20, 122, tint, 16, from, from + turn * load);
  // The goal.
  const a = (from + turn * 0.6 - 0.25) * Math.PI * 2;
  g.strokeStyle = WHITE;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(Math.cos(a) * 104, Math.sin(a) * 104 - 20);
  g.lineTo(Math.cos(a) * 146, Math.sin(a) * 146 - 20);
  g.stroke();
  write(g, "goal 60%", Math.cos(a) * 146 + 54, Math.sin(a) * 146 - 14, 20, WHITE, 600);
  write(g, `${Math.round(load * 100)}%`, 0, -36, 54, tint, 700);
  write(g, "busy", 0, 6, 22, SOFT, 500);
  const sum = between(s, 2.2, 2.8);
  at(g, 0, 150, 1, sum, () => {
    card(g, -170, -34, 340, 68, SPEED, 0.4, 34);
    write(g, "6 × 90 ÷ 60 =", -34, 1, 26, WHITE, 500);
    if (s > 3.6) write(g, "9 copies", 104, 1, 27, GOLD, 700);
  });
  if (sum <= 0) write(g, "between 6 and 20 copies", 0, 152, 22, SOFT, 500);
};

/** Memory in a tank with a lid. */
export const limits: Scene = ({ g, t, since }) => {
  const s = since("fence");
  // It fills, touches the lid, is stopped, and starts empty again.
  const level = s < 0 ? 0.45 : s < 4.6 ? 0.45 + 0.55 * between(s, 1.6, 4.6) : 0.12 + 0.33 * between(s, 6, 8);
  const burst = during(s, 4.5, 5.8, 0.2);
  const tint = level > 0.9 ? RED : level > 0.7 ? GOLD : WORK;
  glow(g, 0, 0, 260, burst > 0 ? RED : WORK, 0.15 + 0.4 * burst);
  card(g, -110, -140, 220, 270, burst > 0 ? RED : WORK, 0.2 + 0.7 * burst, 24);
  g.save();
  g.beginPath();
  g.roundRect(-100, -130, 200, 250, 18);
  g.clip();
  const top = 120 - 218 * level;
  g.beginPath();
  g.moveTo(-100, 130);
  for (let x = -100; x <= 100; x += 10) g.lineTo(x, top + 5 * Math.sin(x * 0.045 + t * 3));
  g.lineTo(100, 130);
  g.closePath();
  g.fillStyle = withAlpha(tint, 0.55);
  g.fill();
  g.restore();
  for (const [y, name, color] of [[-98, "limit 1 GB", RED], [11, "promised 500 MB", SOFT]] as const) {
    g.setLineDash([9, 8]);
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-110, y);
    g.lineTo(110, y);
    g.stroke();
    g.setLineDash([]);
    write(g, name, 0, y - 18, 21, color === RED ? "#ff9aa8" : WHITE, 600);
  }
  if (s > 4.6) chip(g, 0, 164, "OOMKilled, code 137", s - 4.6, "bad", 1 - between(s, 6.6, 7));
  chip(g, 0, 164, "Started again", s - 7);
};

/** One copy, and brackets that fit it. */
export const size: Scene = ({ g, t, since }) => {
  const s = since("fit");
  const p = between(s, 3.4, 4.8);
  const half = mix(142, 96, p);
  glow(g, 0, -10, 250, WORK, 0.14 + 0.2 * during(s, 1.8, 6));
  pod(g, 0, -12, 74 + 3 * wave(t, 2), WORK, { power: 0.6, t });
  g.strokeStyle = p > 0.9 ? GREEN : GOLD;
  g.lineWidth = 6;
  g.lineCap = "round";
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    g.beginPath();
    g.moveTo(x * half, -12 + y * (half - 34));
    g.lineTo(x * half, -12 + y * half);
    g.lineTo(x * (half - 34), -12 + y * half);
    g.stroke();
  }
  card(g, -130, 122, 260, 80, WORK, 0, 20);
  write(g, p > 0.5 ? "gets 600 MB" : "gets 1 GB", 0, 147, 25, p > 0.5 ? GREEN : GOLD, 600);
  write(g, "really uses 450 MB", 0, 179, 21, SOFT, 500);
};

/** One machine is repaired. Its copies move away one at a time. */
export const repair: Scene = ({ g, t, since }) => {
  const s = since("swap");
  const moved = [0, 1, 2].map((i) => between(s, 2.4 + i * 1.4, 3.4 + i * 1.4));
  const away = moved.some((p) => p > 0 && p < 1);
  const empty = moved[2] >= 1;
  glow(g, 0, 0, 260, WORK, 0.14);
  card(g, -196, -142, 392, 244, WORK, 0, 26);
  for (const x of [-100, 100]) card(g, x - 84, -130, 168, 220, x < 0 && empty ? GOLD : WORK, 0.2 + (x < 0 && empty ? 0.5 : 0), 20);
  write(g, empty ? "in repair" : "to repair", -100, 62, 20, empty ? GOLD : SOFT, 500);
  write(g, "has room", 100, 62, 20, SOFT, 500);
  moved.forEach((p, i) => {
    const y = -92 + i * 50;
    pod(g, mix(-100, 78, p), y - 30 * Math.sin(p * Math.PI), 24, p > 0 && p < 1 ? GOLD : WORK, { t, power: p > 0 && p < 1 ? 0.9 : 0.4 });
    pod(g, 134, y, 24, WORK, { t });
  });
  if (empty) {
    at(g, -100, -36, 1, 1, () => {
      g.rotate(0.4 * wave(t, 4));
      box(g, -7, -20, 14, 66, 7, GOLD);
      ring(g, 0, -30, 18, GOLD, 9, 0.12, 0.88);
    });
  }
  write(g, away ? "5 of 6 are working" : "6 of 6 are working", 0, 130, 25, away ? GOLD : GREEN, 600);
  meter(g, -110, 160, 220, away ? 5 / 6 : 1, away ? GOLD : GREEN, 9);
};

const CALLERS = [["gateway", true], ["Prometheus", true], ["a stranger", false]] as const;
/** A wall with a list at the door. */
export const wall: Scene = ({ g, t, since }) => {
  const s = since("knock");
  glow(g, 0, 0, 260, DOOR, 0.15);
  card(g, -200, -150, 400, 290, DOOR, 0.1, 26);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) box(g, 20 + c * 44 - (r % 2 ? 12 : 0), -138 + r * 46, 40, 40, 6, withAlpha(DOOR, 0.16), withAlpha(DOOR, 0.6));
  pod(g, 156, -4, 36, WORK, { t, power: 0.6 });
  CALLERS.forEach(([name, friend], i) => {
    const y = -86 + i * 88;
    const p = between(s, 1.9 + i * 1.3, 2.9 + i * 1.3);
    const x = friend ? mix(-176, 118, p) : mix(-176, -10, p) - 30 * between(s, 5.6, 6);
    write(g, name, -186, y - 32, 22, WHITE, 500, "left");
    const tint = friend ? GREEN : RED;
    if (friend && p > 0.45) box(g, -2, y - 23, 100, 46, 6, NIGHT, GREEN);
    glow(g, x, y, 40, s > 1.9 + i * 1.3 ? tint : SOFT, 0.7);
    disc(g, x, y, 10, s > 1.9 + i * 1.3 ? tint : SOFT);
    if (friend) tick(g, 48, y, 30, GREEN, clamp((s - 2.6 - i * 1.3) / 0.4));
  });
  chip(g, 0, 172, "Not on the list", s - 5.5, "bad");
};
