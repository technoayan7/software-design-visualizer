import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { between, during, pop, wave } from "../motion";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, plate, ring, tick, write, type Pen } from "../pen";
import { DOOR, PEOPLE, SPEED, STORE, WORK, box, card, chip, cross, drum, meter, mono, pod, spinner, type Scene } from "../kit";

/** The customer's phone: a button, a wait, and an answer. */
export const phone: Scene = ({ g, t, since }) => {
  const s = Math.max(since("name"), since("four"));
  const back = Math.max(since("back") - 3.3, since("four") - 7.2);
  const [tapped, answered] = [between(s, 0.9, 1.3), between(back, 0, 0.5)];
  plate(g, -100, -168, 200, 346, 32, PEOPLE, 0.3 + 0.7 * Math.max(during(s, 0.8, 2.2), during(back, 0, 1.6)));
  box(g, -91, -159, 182, 328, 25, "#0a1222");
  box(g, -26, -149, 52, 11, 6, "#1b2947");
  at(g, 0, 0, 1, 1 - tapped, () => {
    write(g, "Paneer roll", 0, -60, 24);
    write(g, "₹149", 0, -26, 21, SOFT, 500);
    at(g, 0, 74, 1 - 0.08 * during(s, 0.6, 1.1, 0.16), 1, () => {
      glow(g, 0, 0, 110, GOLD, 0.25 + 0.1 * wave(t, 3));
      box(g, -68, -26, 136, 52, 26, GOLD);
      write(g, "Order", 0, 1, 23, "#1c1304", 700);
    });
  });
  at(g, 0, 0, 1, tapped * (1 - answered), () => {
    spinner(g, 0, -30, 40, t, PEOPLE);
    write(g, "Sending…", 0, 54, 24, WHITE);
  });
  at(g, 0, 0, 1, answered, () => {
    glow(g, 0, -30, 100, GREEN, 0.35);
    ring(g, 0, -30, 44, GREEN, 5, 0, between(back, 0, 0.6));
    tick(g, 0, -30, 40, GREEN, (back - 0.3) / 0.4);
    write(g, "Ordered", 0, 52, 25, WHITE);
    write(g, "120 ms", 0, 88, 22, SOFT, 500);
  });
};

/** A phone book for machines. */
export const dns: Scene = ({ g, since }) => {
  const s = since("name");
  const found = between(s, 4.6, 5.2);
  glow(g, 0, 0, 260, DOOR, 0.15 + 0.2 * during(s, 3.5, 6));
  card(g, -190, -130, 380, 260, DOOR, 0.2 + 0.5 * during(s, 3.5, 6.4));
  ["mail.example.com", "shop.example.com", "docs.example.com"].forEach((name, i) => {
    const mine = i === 1;
    const look = during(s, 3.6 + i * 0.35, 4.2 + i * 0.35, 0.15);
    const y = -84 + i * 62 + (i === 2 ? 44 * found : 0);
    if (look > 0 || (mine && found > 0)) box(g, -176, y - 24, 352, 48 + (mine ? 46 * found : 0), 12, withAlpha(mine && found > 0 ? GOLD : DOOR, 0.16));
    mono(g, name, -160, y, 24, mine && found > 0.5 ? WHITE : SOFT);
    if (mine) at(g, -160, y + 44, 1, found, () => mono(g, "→ 203.0.113.10", 0, 0, 24, GOLD));
  });
};

/** A shield near the reader, with copies of the pictures. */
export const edge: Scene = ({ g, t, since }) => {
  const s = since("guard");
  glow(g, 0, 0, 260, DOOR, 0.18 + 0.2 * during(s, 1.8, 6));
  g.beginPath();
  g.moveTo(0, -140);
  g.bezierCurveTo(46, -112, 88, -104, 126, -104);
  g.bezierCurveTo(130, 20, 92, 98, 0, 140);
  g.bezierCurveTo(-92, 98, -130, 20, -126, -104);
  g.bezierCurveTo(-88, -104, -46, -112, 0, -140);
  g.closePath();
  g.fillStyle = NIGHT;
  g.fill();
  g.fillStyle = withAlpha(DOOR, 0.14);
  g.fill();
  g.strokeStyle = withAlpha(DOOR, 0.9);
  g.lineWidth = 4;
  g.stroke();
  // Pictures it keeps, and gives away by itself.
  for (let k = 0; k < 6; k++) {
    const go = s - 2.4 - k * 0.28;
    const p = between(go, 0, 1.1);
    const [x, y] = [-52 + (k % 3) * 52, -52 + Math.floor(k / 3) * 52];
    box(g, x - 20, y - 20, 40, 40, 8, withAlpha(STORE, 0.25), STORE);
    disc(g, x - 7, y - 7, 5, GOLD);
    if (go > 0 && p < 1) at(g, x - (x + 200) * p, y - 40 * Math.sin(p * Math.PI), 0.8, 1 - p * 0.6, () => {
      glow(g, 0, 0, 34, STORE, 0.8);
      box(g, -18, -18, 36, 36, 8, STORE);
    });
  }
  write(g, "pictures", 0, 60, 22, WHITE, 500);
  bursts(g, s - 4.4, 5, 138);
  chip(g, 0, 172, "Attack stopped", s - 5.6);
  if (s < 0) disc(g, 0, 100, 4 + wave(t, 2), DOOR);
};

/** Bad visitors break on the outside. */
function bursts(g: Pen, s: number, many: number, r: number, from = 0.12) {
  for (let k = 0; k < many; k++) {
    const go = s - k * 0.24;
    if (go < 0 || go > 1.1) continue;
    const angle = (from + (k % 4) * 0.045) * Math.PI * 2;
    const far = r + 150 * (1 - clamp(go / 0.55));
    const [x, y] = [Math.cos(angle) * far, Math.sin(angle) * far];
    if (go < 0.55) {
      glow(g, x, y, 30, RED, 0.9);
      disc(g, x, y, 6, RED);
    } else {
      ring(g, x, y, 8 + (go - 0.55) * 60, withAlpha(RED, 1.1 - go), 3);
      glow(g, x, y, 60, RED, 1.1 - go);
    }
  }
}

/** One door in front, and three machines behind it. */
export const balancer: Scene = ({ g, t, since }) => {
  const s = Math.max(since("door"), since("four") - 1);
  const open = between(s, 2, 2.7);
  const chosen = between(s, 4.6, 5.1);
  glow(g, 0, 0, 270, DOOR, 0.15);
  card(g, -190, -70, 150, 140, DOOR, 0.3 + 0.5 * during(s, 1.7, 4.4));
  // The lock of HTTPS opens here.
  at(g, -115, 0, 1, 1, () => {
    const tint = open > 0.5 ? GREEN : GOLD;
    g.strokeStyle = tint;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(open * 14, -16 - 6 * open, 17, Math.PI, Math.PI * (2 - 0.12 * open));
    g.moveTo(-17 + open * 14, -16 - 6 * open);
    g.lineTo(-17 + open * 14, -2);
    if (open < 0.1) g.lineTo(-17, -2);
    g.stroke();
    if (open < 0.5) {
      g.beginPath();
      g.moveTo(17, -16);
      g.lineTo(17, -2);
      g.stroke();
    }
    box(g, -27, -4, 54, 40, 8, tint);
    write(g, "HTTPS", 0, 54, 18, SOFT, 600);
  });
  [-96, 0, 96].forEach((y, i) => {
    const sick = i === 0;
    const mine = i === 1;
    const look = during(s, 3.2 + i * 0.4, 3.9 + i * 0.4, 0.15);
    g.strokeStyle = mine && chosen > 0 ? GOLD : withAlpha(DOOR, 0.35);
    g.lineWidth = mine && chosen > 0 ? 5 : 2.5;
    g.beginPath();
    g.moveTo(-40, 0);
    g.bezierCurveTo(0, 0, 0, y, 40, y);
    g.stroke();
    card(g, 40, y - 38, 150, 76, sick ? RED : mine && chosen > 0 ? GOLD : WORK, Math.max(look * 0.6, mine ? chosen * 0.8 : 0), 16);
    disc(g, 66, y, 7, sick ? RED : (t * 2 + i) % 2 < 1.5 ? GREEN : DIM);
    write(g, sick ? "sick" : "healthy", 86, y, 23, sick ? RED : WHITE, 500, "left");
  });
};

/** The gate that knows every customer. */
export const gateway: Scene = ({ g, t, since }) => {
  const [login, flood] = [since("login"), since("flood")];
  const s = Math.max(login, since("four") - 1.7);
  const full = flood > 0;
  const count = full ? Math.min(100, Math.round(87 + 13 * between(flood, 1.6, 3.4))) : s > 3.6 ? 88 : 87;
  const shut = full && flood > 3.4;
  glow(g, 0, 0, 280, shut ? RED : DOOR, 0.18 + 0.2 * during(s, 1.7, 7));
  card(g, -190, -146, 380, 282, shut ? RED : DOOR, 0.25 + 0.4 * during(Math.max(s, flood), 1.6, 7.6));
  const rows: Array<[string, number, string]> = [["You are logged in", 2.4, ""], [`${count} of 100 this minute`, 3.7, ""], ["Request number", 5.2, "a1f3"]];
  rows.forEach(([name, from, value], i) => {
    const y = -98 + i * 88;
    const p = full ? 1 : (s - from) / 0.4;
    const no = i === 1 && shut;
    if (i === 2 && full) return;
    disc(g, -148, y, 22, NIGHT);
    ring(g, -148, y, 21, no ? RED : p > 0 ? GREEN : DIM, 4);
    if (no) cross(g, -148, y, 26, RED);
    else if (i < 2) tick(g, -148, y, 24, GREEN, p);
    else if (p > 0) disc(g, -148, y, 8, GREEN);
    write(g, name, -112, y - (i === 1 ? 12 : 0), 24, p > 0 || full ? WHITE : SOFT, 600, "left");
    if (i === 1) meter(g, -112, y + 18, 270, count / 100, shut ? RED : count > 95 ? GOLD : GREEN);
    if (value && p > 0) at(g, 122, y, pop(p), 1, () => mono(g, value, 0, 0, 26, GOLD, "center"));
  });
  if (shut) {
    at(g, 0, 86, pop((flood - 3.4) / 0.5) * (1 + 0.02 * wave(t, 6)), 1, () => {
      mono(g, "429", -52, 0, 46, RED, "center");
      write(g, "slow down", 54, 2, 25, WHITE, 500);
    });
    bursts(g, (flood - 3.4) % 2.2, 6, 196, 0.42);
  }
};

const PATHS = [["/menu", "Menu"], ["/orders", "Orders"], ["/pay", "Payments"]] as const;
/** A signpost: the path decides the way. */
export const ingress: Scene = ({ g, since }) => {
  const s = since("path");
  const read = between(s, 2.4, 2.9);
  glow(g, 0, 0, 260, DOOR, 0.15);
  box(g, -6, -140, 12, 290, 6, "#2a3a5c");
  PATHS.forEach(([path, name], i) => {
    const mine = i === 1;
    const y = -96 + i * 88;
    const look = during(s, 1.6 + i * 0.3, 2.3 + i * 0.3, 0.15);
    const on = mine ? read : 0;
    at(g, 0, y, 1 + 0.05 * on, 1 - (mine ? 0 : 0.45 * read), () => {
      g.beginPath();
      g.moveTo(-150, -33);
      g.lineTo(190, -33);
      g.lineTo(190, 33);
      g.lineTo(-150, 33);
      g.lineTo(-186, 0);
      g.closePath();
      g.fillStyle = NIGHT;
      g.fill();
      g.fillStyle = withAlpha(on > 0.5 ? GOLD : DOOR, 0.14 + 0.2 * Math.max(on, look));
      g.fill();
      g.strokeStyle = on > 0.5 ? GOLD : withAlpha(DOOR, 0.7);
      g.lineWidth = 2.5;
      g.stroke();
      mono(g, path, 170, 0, 25, on > 0.5 ? GOLD : WHITE, "right");
      write(g, name, -146, 0, 24, on > 0.5 ? WHITE : SOFT, 600, "left");
    });
  });
};

const READY = [["10.0.1.14", true], ["10.0.2.31", true], ["10.0.3.7", false]] as const;
/** One name that doesn't change, and behind it the copies that are ready now. */
export const service: Scene = ({ g, t, since }) => {
  const s = Math.max(since("path") - 5.7, since("four") - 2.4);
  const chosen = between(s, 1.4, 1.9);
  glow(g, 0, 0, 260, WORK, 0.15);
  card(g, -190, -146, 380, 290, WORK, 0.25 + 0.4 * during(s, 0, 3));
  write(g, "orders: ready copies", -164, -114, 22, SOFT, 500, "left");
  READY.forEach(([ip, ready], i) => {
    const y = -56 + i * 72;
    const mine = i === 1 && chosen > 0;
    box(g, -174, y - 29, 348, 58, 14, withAlpha(mine ? GOLD : WORK, mine ? 0.2 : 0.06), mine ? GOLD : withAlpha(WORK, 0.35));
    pod(g, -142, y, 19, ready ? (mine ? GOLD : WORK) : "#5b6780", { t, power: mine ? 0.8 : 0.2 });
    mono(g, ip, -108, y, 24, ready ? WHITE : SOFT);
    write(g, ready ? "ready" : "not yet", 160, y, 22, ready ? GREEN : SOFT, 500, "right");
  });
};

/** Quick memory: a few answers that everybody asks for. */
export const cache: Scene = ({ g, t, since }) => {
  const s = since("price") - 4.2;
  const hit = during(s, 0.1, 2.6);
  glow(g, 0, 0, 260, SPEED, 0.13 + 0.35 * hit);
  card(g, -170, -120, 340, 240, SPEED, 0.2 + 0.6 * hit);
  for (let k = 0; k < 12; k++) {
    const [x, y] = [-114 + (k % 4) * 76, -70 + Math.floor(k / 4) * 62];
    const mine = k === 5;
    const on = mine ? hit : 0;
    box(g, x - 31, y - 24, 62, 48, 10, withAlpha(on > 0 ? SPEED : STORE, 0.12 + 0.5 * on), withAlpha(on > 0.3 ? SPEED : STORE, 0.55));
    if (mine) write(g, "₹149", x, y, 21, on > 0.3 ? WHITE : SOFT, 700);
    else box(g, x - 15, y - 3, 30, 6, 3, withAlpha(STORE, 0.3 + 0.2 * wave(t, 2, k)));
  }
  chip(g, 0, 158, "Found in 1 ms", s - 0.5);
};

/** Where the order is kept for good. */
export const db: Scene = ({ g, since }) => {
  const s = Math.max(since("save") - 1.7, since("four") - 4.5);
  const land = between(s, 0, 0.9);
  const saved = s - 0.9;
  glow(g, 0, 20, 260, STORE, 0.16 + 0.35 * during(saved, -0.2, 1.6));
  for (const [y, name] of [[132, "Order 50"], [78, "Order 51"]] as const) {
    drum(g, y, STORE);
    write(g, name, 0, y - 2, 22, WHITE, 600);
  }
  if (land > 0) at(g, 0, -110 * (1 - land), 1, clamp(land * 3), () => {
    drum(g, 24, GOLD, 0.4 + 0.6 * during(saved, 0, 2));
    write(g, "Order 52", 0, 22, 22, WHITE, 600);
  });
  chip(g, 0, -100, "Saved for good", saved - 0.2);
};

/** S3: files that anybody with the right badge may fetch. */
export const files: Scene = ({ g, since }) => {
  const s = since("save") - 5.6;
  const land = between(s, 0, 0.8);
  glow(g, 0, 0, 260, STORE, 0.14 + 0.3 * during(s, 0, 2));
  const page = (x: number, y: number, tint: string, name?: string) => {
    box(g, x - 36, y - 46, 72, 92, 8, "#12203a", tint, 2.5);
    for (const k of [0, 1, 2]) box(g, x - 22, y - 24 + k * 15, 44 - k * 9, 6, 3, withAlpha(tint, 0.6));
    if (name) write(g, name, x, y + 28, 17, tint, 700);
  };
  page(-78, -36, SOFT);
  page(82, -30, SOFT);
  if (land > 0) at(g, 2, -46 - 90 * (1 - land), 1.05, land, () => {
    glow(g, 0, 0, 80, GOLD, 0.5);
    page(0, 0, GOLD, "PDF");
  });
  // The bucket is in front of them.
  g.beginPath();
  g.moveTo(-150, -4);
  g.lineTo(150, -4);
  g.lineTo(116, 124);
  g.quadraticCurveTo(0, 150, -116, 124);
  g.closePath();
  g.fillStyle = NIGHT;
  g.fill();
  g.fillStyle = withAlpha(STORE, 0.2);
  g.fill();
  g.strokeStyle = STORE;
  g.lineWidth = 3;
  g.stroke();
  write(g, "receipts", 0, 62, 25, WHITE, 600);
};
