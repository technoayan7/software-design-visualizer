import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { between, during, pop, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, ring, tick, write } from "../pen";
import { DOOR, PEOPLE, STORE, THING, WORK, box, card, chip, cross, mono, pod, type Scene } from "../kit";

/** The phone book inside the cluster: the name of a Service, and its address. */
export const names: Scene = ({ g, since }) => {
  const s = since("ask");
  const found = between(s, 4.4, 5);
  glow(g, 0, 0, 260, DOOR, 0.15 + 0.2 * during(s, 3.3, 6));
  card(g, -190, -130, 380, 260, DOOR, 0.2 + 0.5 * during(s, 3.3, 6.2));
  ["email", "payments", "kitchen"].forEach((name, i) => {
    const mine = i === 1;
    const look = during(s, 3.4 + i * 0.35, 4 + i * 0.35, 0.15);
    const y = -84 + i * 62 + (i === 2 ? 44 * found : 0);
    if (look > 0 || (mine && found > 0)) box(g, -176, y - 24, 352, 48 + (mine ? 46 * found : 0), 12, withAlpha(mine && found > 0 ? GOLD : DOOR, 0.16));
    mono(g, name, -160, y, 24, mine && found > 0.5 ? WHITE : SOFT);
    if (mine) at(g, -160, y + 44, 1, found, () => mono(g, "→ 172.20.14.8", 0, 0, 24, GOLD));
  });
};

/** Another team's service. It asks the bank, but it never waits for ever. */
export const pay: Scene = ({ g, t, since }) => {
  const [call, patience, back, hang, fuse] = (["call", "patience", "callback", "hang", "fuse"] as const).map(since);
  const open = fuse > 2.6;
  const paid = back > 7;
  const tint = open || during(hang, 5, 99) > 0 ? RED : paid ? GREEN : WORK;
  glow(g, 0, 0, 280, tint, 0.16 + 0.25 * Math.max(during(call, 1.6, 5), during(back, 6.4, 9)));
  card(g, -190, -146, 380, 290, tint, 0.25 + 0.4 * during(call, 1.6, 6));
  const mine = between(call, 2.6, 3.1);
  for (const i of [0, 1, 2]) pod(g, -112 + i * 112, -90, 32, i === 1 && mine > 0 ? GOLD : WORK, { t, power: i === 1 ? 0.2 + 0.7 * mine : 0.2 });

  if (fuse > 0) {
    // The fuse: a bridge that opens.
    const lift = between(fuse, 2, 2.6);
    for (const x of [-120, 60]) box(g, x, 26, 60, 10, 5, open ? RED : GREEN);
    at(g, -62, 31, 1, 1, () => {
      g.rotate(-0.55 * lift);
      box(g, 0, -5, 124, 10, 5, open ? RED : GREEN);
    });
    for (const x of [-60, 60]) disc(g, x, 31, 10, open ? RED : GREEN);
    write(g, open ? "no calls for 30 seconds" : "5 of 5 calls failed", 0, 92, 24, open ? WHITE : RED, 600);
    chip(g, 0, 176, "Says no at once", fuse - 4.4, "note");
    return;
  }
  // The clock: two seconds for every try.
  const tries: Array<[start: number, stop: number]> = hang > 0 ? [[2.6, 4.6], [5.4, 7.4]] : [[-1.6, 0.9], [2.8, 4.6]];
  const s = hang > 0 ? hang : patience;
  if (s > 0) {
    tries.forEach(([from, to], i) => {
      const x = -92 + i * 184;
      const p = clamp((s - from) / 2);
      const answered = hang <= 0 && i === 1 && s > to;
      const late = p >= 1 && !answered;
      const color = answered ? GREEN : late ? RED : GOLD;
      disc(g, x, 26, 44, NIGHT);
      ring(g, x, 26, 42, withAlpha(SOFT, 0.35), 7);
      if (s > from) ring(g, x, 26, 42, color, 7, 0, answered ? 0.9 : p);
      if (answered) tick(g, x, 26, 38, GREEN, (s - to) / 0.4);
      else if (late) cross(g, x, 26, 38, RED, (s - to) / 0.3);
      else write(g, `${(2 - 2 * p).toFixed(1)} s`, x, 27, 23, s > from ? WHITE : SOFT, 600);
      write(g, i === 0 ? "first try" : "order 52 again", x, 100, 21, s > from ? WHITE : SOFT, 500);
    });
    if (hang <= 0) chip(g, 0, 176, paid ? "Paid" : "Nobody pays twice", paid ? back - 7 : patience - 5.4, "good");
    else chip(g, 0, 176, "Stopped waiting", hang - 7.6, "bad");
    return;
  }
  write(g, mine > 0.5 ? "Order 52, ₹149" : "3 copies are ready", 0, 14, 26, mine > 0.5 ? WHITE : SOFT, 600);
  write(g, mine > 0.5 ? "next step: ask the bank" : "a small team owns this", 0, 62, 21, SOFT, 500);
};

/** Many addresses inside, one address outside. */
export const exit: Scene = ({ g, t, since }) => {
  const s = since("bankCall");
  const out = between(s, 2, 2.8);
  glow(g, 0, 0, 260, DOOR, 0.15 + 0.25 * during(s, 1.4, 4.4));
  card(g, -190, -130, 380, 260, DOOR, 0.2 + 0.4 * during(s, 1.4, 4.4));
  write(g, "inside", -112, -96, 21, SOFT, 500);
  write(g, "outside", 104, -96, 21, SOFT, 500);
  [-46, 14, 74].forEach((y, i) => {
    mono(g, ["10.0.1.14", "10.0.2.31", "10.0.3.7"][i], -172, y, 20, i === 1 && s > 1.4 ? GOLD : SOFT);
    g.strokeStyle = withAlpha(i === 1 && s > 1.4 ? GOLD : DOOR, 0.6);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-54, y);
    g.bezierCurveTo(-20, y, -30, 14, 10, 14);
    g.stroke();
  });
  box(g, 10, -24, 166, 76, 16, withAlpha(out > 0 ? GOLD : DOOR, 0.16), out > 0 ? GOLD : DOOR);
  mono(g, "203.0.113.20", 93, 14, 20, out > 0 ? GOLD : WHITE, "center");
  disc(g, 10, 14, 7 + wave(t, 3), out > 0 ? GOLD : DOOR);
  chip(g, 0, 168, "Always the same address", s - 2.8);
};

/** Somebody else's software: you can't see inside, and you can't make it faster. */
export const bank: Scene = ({ g, t, since }) => {
  const [asked, patience, back, hang] = (["bankCall", "patience", "callback", "hang"] as const).map(since);
  const slow = hang > 0 || since("fuse") > 0;
  const tint = slow ? RED : THING;
  glow(g, 0, 0, 260, tint, 0.15 + 0.25 * during(asked, 5.6, 9));
  g.beginPath();
  g.moveTo(-160, -58);
  g.lineTo(0, -140);
  g.lineTo(160, -58);
  g.closePath();
  g.lineJoin = "round";
  g.fillStyle = NIGHT;
  g.fill();
  g.fillStyle = withAlpha(tint, 0.18);
  g.fill();
  g.strokeStyle = tint;
  g.lineWidth = 4;
  g.stroke();
  disc(g, 0, -86, 13, withAlpha(tint, 0.8));
  for (const x of [-122, 98]) box(g, x, -48, 24, 134, 6, NIGHT, tint, 3);
  box(g, -160, 94, 320, 26, 8, NIGHT, tint, 3);
  card(g, -86, -44, 172, 126, tint, 0.2, 14);
  if (slow || (asked > 5.6 && patience < 4.4)) {
    for (const k of [0, 1, 2]) disc(g, -28 + k * 28, 0, 7 + 2.5 * wave(t, slow ? 1 : 4, -k), slow ? RED : GOLD);
    write(g, slow ? "very slow…" : "working…", 0, 46, 22, slow ? RED : WHITE, 500);
  } else if (asked > 0) {
    const done = back > 0;
    if (patience > 4.4) tick(g, 0, -4, 44, done ? GREEN : GOLD, (patience - 4.4) / 0.4);
    write(g, patience > 4.4 ? (done ? "₹149 moved" : "got it, wait") : "open", 0, patience > 4.4 ? 46 : 20, 22, WHITE, 500);
  } else write(g, "open", 0, 20, 22, SOFT, 500);
};

/** The way back in: only callers it knows. */
export const hook: Scene = ({ g, since }) => {
  const s = since("callback");
  glow(g, 0, 0, 260, DOOR, 0.15 + 0.25 * during(s, 1.6, 5));
  card(g, -190, -130, 380, 260, DOOR, 0.2 + 0.5 * during(s, 1.6, 5.2));
  write(g, "/callbacks/bank", 0, -94, 23, SOFT, 500);
  const callers: Array<[string, string, number, boolean]> = [["198.51.100.7", "the bank", 2, true], ["192.0.2.66", "a stranger", 3.4, false]];
  callers.forEach(([ip, who, from, known], i) => {
    const y = -26 + i * 92;
    const seen = between(s, from, from + 0.4);
    const color = known ? GREEN : RED;
    at(g, 0, y, 1, 0.3 + 0.7 * seen, () => {
      box(g, -170, -38, 340, 76, 14, withAlpha(seen > 0 ? color : DOOR, 0.12), withAlpha(seen > 0 ? color : DOOR, 0.5));
      mono(g, ip, -150, -12, 22, WHITE);
      write(g, who, -150, 18, 20, SOFT, 500, "left");
      (known ? tick : cross)(g, 136, 0, 30, color, (s - from - 0.4) / 0.4);
    });
  });
  chip(g, 0, 168, "403: not for you", s - 4.2, "bad");
};

/** Kafka: a list that only grows. What was written stays, also after somebody has read it. */
export const queue: Scene = ({ g, since }) => {
  const [event, kept] = [since("event"), since("open")];
  const s = Math.max(event, kept);
  const land = between(s, 1.8, 2.6);
  glow(g, 0, 0, 270, STORE, 0.14 + 0.3 * during(s, 1.6, 5));
  card(g, -200, -136, 400, 272, STORE, 0.2 + 0.45 * during(s, 1.6, 5.4));
  write(g, "order-events", -174, -102, 22, SOFT, 500, "left");
  [6, 5, 4].forEach((many, lane) => {
    const y = -48 + lane * 64;
    box(g, -178, y - 25, 356, 50, 10, "#0a1222");
    for (let k = 0; k < many; k++) box(g, -170 + k * 49, y - 19, 43, 38, 7, withAlpha(STORE, 0.22), withAlpha(STORE, 0.6));
    if (lane === 1 && land > 0) at(g, -170 + many * 49 + 21 + 90 * (1 - land), y, pop(land), land, () => {
      glow(g, 0, 0, 50, GOLD, 0.7);
      box(g, -21, -19, 43, 38, 7, withAlpha(GOLD, 0.35), GOLD);
      write(g, "52", 0, 1, 20, WHITE, 700);
    });
  });
  if (kept > 0) chip(g, 0, 174, "Order 52: not paid yet", kept - 2.8, "note");
  else chip(g, 0, 174, "Order 52 is paid", event - 2.8);
};

/** Each one reads the same list, and remembers its own place. */
export const readers: Scene = ({ g, since }) => {
  const s = since("readers");
  const rows: Array<[string, string, number, number, number]> = [
    ["Email", PEOPLE, 0.45, 5.4, 7],
    ["Kitchen", THING, 0.86, 1.8, 2.6],
    ["Reports", STORE, 0.7, 2.6, 4.6],
  ];
  glow(g, 0, 0, 270, PEOPLE, 0.14 + 0.2 * during(s, 1.4, 7));
  rows.forEach(([name, color, start, from, to], i) => {
    const y = -92 + i * 92;
    const asleep = i === 0 && s > 0 && s < 5.4;
    const p = start + (1 - start) * between(s, from, to);
    card(g, -190, y - 38, 380, 76, asleep ? RED : color, 0.2 + 0.4 * during(s, from, to), 16);
    write(g, name, -168, y, 24, WHITE, 600, "left");
    box(g, -58, y - 6, 176, 12, 6, DIM);
    box(g, -58, y - 6, 176 * p, 12, 6, asleep ? RED : color);
    if (asleep) write(g, "off", 152, y, 21, RED, 600);
    else if (p >= 1) tick(g, 152, y, 24, GREEN, (s - to) / 0.4);
    else disc(g, 152, y, 6, color);
  });
  chip(g, 0, 174, "Nothing was lost", s - 7.2);
};
