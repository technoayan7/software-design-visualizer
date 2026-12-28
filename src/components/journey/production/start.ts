import { withAlpha } from "../../../lib/theme";
import { between, during, pop, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, tick, write } from "../pen";
import { DOOR, SPEED, STORE, THING, WORK, box, card, chip, crate, cross, mono, person, pod, row, sheet, type Scene } from "../kit";

/** What you want, what there is, and a machine for the difference. */
export const brain: Scene = ({ g, t, since }) => {
  const s = since("plan");
  const placed = s > 5;
  glow(g, 0, 0, 280, WORK, 0.15 + 0.2 * during(s, 0.6, 6));
  card(g, -200, -146, 400, 128, STORE, 0.2 + 0.5 * during(s, 0.6, 2.6));
  write(g, "API server", -174, -114, 22, SOFT, 500, "left");
  row(g, -76, "you want", "6", during(s, 1, 2.2), STORE);
  row(g, -40, "running", placed ? "6" : "5", during(s, 1.7, 3), placed ? GREEN : RED);
  card(g, -200, -2, 400, 148, SPEED, 0.2 + 0.5 * during(s, 2.8, 5.4));
  write(g, "Scheduler", -174, 28, 22, SOFT, 500, "left");
  [0.95, 0.4, 0.85].forEach((full, i) => {
    const x = -174 + i * 122;
    const look = during(s, 3 + i * 0.45, 3.6 + i * 0.45, 0.15);
    const mine = i === 1 && s > 4.5;
    box(g, x, 52, 104, 74, 12, withAlpha(mine ? GREEN : SPEED, 0.08 + 0.25 * look), mine ? GREEN : withAlpha(SPEED, 0.3 + 0.7 * look));
    write(g, mine ? "has room" : i === 1 ? "machine" : "full", x + 52, 78, 20, mine ? GREEN : SOFT, 600);
    box(g, x + 14, 100, 76, 10, 5, DIM);
    box(g, x + 14, 100, 76 * (full + (mine ? 0.2 : 0)), 10, 5, full > 0.8 ? RED : GREEN);
  });
  disc(g, 172, -114, 6 + wave(t, 2), GREEN);
};

/** One copy of the app, opened: the package in the middle, what it was given around it, and three questions below. */
export const app: Scene = ({ g, t, since }) => {
  const pull = since("pull");
  const [files, env, wrong, badge, probes] = (["files", "env", "wrong", "badge", "probes"] as const).map(since);
  const [here, given] = [between(pull, 2.5, 3.3), Math.max(env, wrong)];
  const bad = wrong > 4;
  const ready = probes > 5.2;
  const tint = bad ? RED : ready ? GREEN : WORK;
  // In other parts of the journey it is at work.
  const hits = [since("price"), since("ask"), since("event") + 0.6, since("four") - 3.8, since("lines"), since("numbers")];
  const busy = Math.max(0, ...hits.map((s) => during(s, 0.2, 3)));
  pod(g, 0, -4, 156, tint, { power: Math.max(0.15 + 0.2 * here, during(probes, 5, 7.4), busy * 0.7), alpha: 0.35 + 0.65 * here, core: false, t });
  if (here > 0) crate(g, 0, -58 - 60 * (1 - here) + 3 * wave(t, 1.8), 50, bad ? RED : THING, 0.4 + 0.4 * during(pull, 3, 5), here);
  else write(g, pull > 0 ? "downloading…" : "an empty place", 0, -20, 24, SOFT, 500);

  // What it was given, one after another.
  const gifts: Array<[number, number, string, string]> = [[-88, files - 5.8, "settings", STORE], [0, given - 1.8, "password", bad ? RED : DOOR], [88, badge - 7, "badge", GOLD]];
  for (const [x, s, name, color] of gifts) {
    ring(g, x, 34, 19, withAlpha(s > 0 ? color : SOFT, s > 0 ? 0.9 : 0.35), 2.5);
    at(g, x, 34, pop(s / 0.5), s > 0 ? 1 : 0, () => {
      glow(g, 0, 0, 44, color, 0.5);
      if (name === "password" && bad) cross(g, 0, 0, 24, RED);
      else tick(g, 0, 0, 20, color);
    });
    write(g, name, x, 70, 20, s > 0 ? WHITE : SOFT, 500);
  }
  // Started? Ready? Alive?
  const asked = bad ? [wrong - 2.4, wrong - 4] : [probes - 1, probes - 3, probes - 5.4];
  (["Started", "Ready", "Alive"] as const).forEach((name, i) => {
    const s = asked[i] ?? -1;
    const no = bad && i === 1;
    if (Math.max(probes, wrong) < 0) return;
    at(g, -134 + i * 134, 170, pop((s + 0.5) / 0.5), s > -0.5 ? 1 : 0, () => {
      card(g, -62, -25, 124, 50, s < 0 ? SOFT : no ? RED : GREEN, 0.4, 25);
      if (s < 0) write(g, `${name}?`, 0, 1, 22, SOFT, 500);
      else {
        (no ? cross : tick)(g, -40, 0, 20, no ? RED : GREEN, s / 0.3);
        write(g, name, 12, 1, 22, WHITE, 500);
      }
    });
  });
};

/** Settings that may be seen by everybody. */
export const config: Scene = ({ g, since }) => {
  const s = since("files");
  glow(g, 0, 0, 260, STORE, 0.15);
  sheet(g, "ConfigMap: not secret", STORE, 0.2 + 0.5 * during(s, 0.4, 4.4));
  row(g, -36, "currency", "INR", during(s, 1.2, 2.2), STORE);
  row(g, 24, "log.level", "info", during(s, 1.9, 2.9), STORE);
  row(g, 84, "cache.host", "redis", during(s, 2.6, 3.6), STORE);
};

/** A round steel door that opens for a moment. */
export const vault: Scene = ({ g, t, since }) => {
  const s = Math.max(since("vault"), since("three") - 2);
  const open = during(s, 1, 4.6, 0.8);
  glow(g, 0, -4, 260, DOOR, 0.16 + 0.3 * open);
  disc(g, 0, -4, 140, NIGHT);
  disc(g, 0, -4, 140, withAlpha(DOOR, 0.1));
  ring(g, 0, -4, 140, withAlpha(DOOR, 0.8), 9);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    disc(g, Math.cos(a) * 118, Math.sin(a) * 118 - 4, 5, withAlpha(DOOR, 0.5));
  }
  // What is inside.
  at(g, 0, -4, 1, open, () => {
    glow(g, 0, 0, 90, GOLD, 0.7);
    mono(g, "••••••", 0, 0, 30, GOLD, "center");
  });
  at(g, 0, -4, 1, 1 - 0.85 * open, () => {
    g.rotate(open * 2.4 + 0.04 * wave(t, 0.7));
    ring(g, 0, 0, 58, DOOR, 8);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      box(g, 14, -5, 62, 10, 5, DOOR);
    }
    disc(g, 0, 0, 20, DOOR);
  });
  write(g, open > 0.5 ? "open for the helper" : "locked", 0, 170, 23, open > 0.5 ? GOLD : SOFT, 500);
};

/** The copy that Kubernetes keeps. The helper looks for changes again and again. */
export const secret: Scene = ({ g, t, since }) => {
  const s = since("vault") - 5.1;
  const here = between(s, 0, 0.6);
  const wrong = since("wrong") > 1.8;
  const tint = wrong ? RED : DOOR;
  glow(g, 0, 0, 250, tint, 0.14 + 0.3 * during(s, 0, 2));
  card(g, -170, -96, 340, 192, tint, 0.2 + 0.5 * during(s, 0, 2.4));
  write(g, "db-password", 0, -52, 24, WHITE, 600);
  box(g, -132, -16, 264, 62, 14, withAlpha(tint, 0.12), withAlpha(tint, 0.6));
  mono(g, here > 0 ? "•".repeat(Math.ceil(10 * here)) : "empty", 0, 16, here > 0 ? 30 : 23, here > 0 ? GOLD : SOFT, "center");
  // The helper walks around it.
  write(g, here > 0 ? "copied from the vault" : "waiting for the helper", 0, 132, 22, SOFT, 500);
  const a = t * 0.75;
  const [x, y] = [Math.cos(a) * 192, Math.sin(a) * 112];
  glow(g, x, y, 30, DOOR, 0.9);
  disc(g, x, y, 6, WHITE);
};

/** A badge that ends by itself. */
export const badge: Scene = ({ g, t, since }) => {
  const s = since("badge");
  const made = between(s, 2, 2.8);
  glow(g, 0, 0, 260, GOLD, 0.13 + 0.3 * during(s, 1.8, 5));
  box(g, -14, -168, 28, 30, 8, withAlpha(GOLD, 0.4));
  card(g, -120, -146, 240, 262, GOLD, 0.2 + 0.6 * made * (0.6 + 0.2 * wave(t, 2)));
  at(g, 0, -66, 1, 0.3 + 0.7 * made, () => {
    disc(g, 0, 0, 50, withAlpha(GOLD, 0.16));
    person(g, 0, 4, 46, GOLD);
  });
  write(g, made > 0.5 ? "shop app" : "who are you?", 0, 16, 25, made > 0.5 ? WHITE : SOFT, 600);
  write(g, "may read S3 files", 0, 48, 20, SOFT, 500);
  // The time that is left.
  const left = made > 0 ? 1 - ((Math.max(0, s - 2.8) * 0.045) % 1) : 0;
  box(g, -88, 80, 176, 10, 5, DIM);
  if (left > 0) box(g, -88, 80, 176 * left, 10, 5, GOLD);
  if (s < 5) write(g, made > 0.5 ? "ends in 1 hour" : "", 0, 154, 23, GOLD, 500);
  chip(g, 0, 160, "No key to steal", s - 5);
};
