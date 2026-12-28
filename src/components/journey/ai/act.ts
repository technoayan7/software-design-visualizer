import { clamp } from "../../../journey/clock";
import { withAlpha } from "../../../lib/theme";
import { DIM, GOLD, GREEN, NIGHT, RED, SOFT, WHITE, at, disc, glow, plate, ring, tick, write } from "../pen";
import { DOOR, PEOPLE, SPEED, STORE, THING, WORK, box, card, chip, cross, crate, drum, mono, person, spinner, type Scene } from "../kit";
import { between, during, pop, wave } from "../motion";
import { bubble, dots, phone, typed } from "./talk";

/** Mia's phone. In the last part, the whole talk happens on it. */
export const wish: Scene = ({ g, t, since }) => {
  const [s, one, five, end] = [since("goal"), since("one"), since("five"), since("wholeEnd")];
  if (one > 0) {
    const done = Math.max(five - 3.1, end > 0 ? 9 : -1);
    phone(g, done > 0 ? GREEN : PEOPLE, 0.3 + 0.5 * during(five, 3, 7));
    bubble(g, -118, ["My lamp arrived", "broken. Can I", "get a new one?"], one, { mine: true });
    if (done > 0) bubble(g, 14, ["Yes! Your new", "lamp is on", "its way."], done, { color: GREEN });
    else dots(g, -110, 46, t);
    return;
  }
  phone(g, PEOPLE, 0.3 + 0.4 * during(s, 0.4, 4.5));
  bubble(g, -118, ["Yes! You have", "60 days."], 1, { color: GREEN });
  bubble(g, -14, ["Yes, send me", "a new one!"], s - 0.8, { mine: true });
};

const LOOP = [["look", -0.25, STORE], ["think", 0.083, SPEED], ["act", 0.417, WORK]] as const;
/** The loop: look, think, act. The harness counts the rounds and stops when there are too many. */
export const harness: Scene = ({ g, t, since }) => {
  const [goal, tool, run, again, yes, send, giveUp] = ["goal", "tool", "run", "again", "yes", "send", "giveUp"].map(since);
  const whole = since("one") > 0;
  const on = goal > 5.8;
  const stopped = giveUp > 0;
  const waits = !stopped && yes > 0 && send < 0;
  const color = stopped ? RED : waits ? SOFT : GOLD;
  // Which step it is at: thinking while the model writes, acting while a tool runs, then looking at the result.
  const step = tool < 0 ? 0 : run < 0 ? 1 : run < 7.4 && again < 0 ? 2 : again < 0 ? 0 : again < 3.2 ? 1 : yes < 0 ? 0 : 2;
  const now = whole ? Math.floor(t / 1.1) % 3 : step;
  glow(g, 0, -6, 260, color, 0.12 + (on && !waits ? 0.14 + 0.05 * wave(t, 3) : 0));
  disc(g, 0, -6, 142, NIGHT);
  disc(g, 0, -6, 142, withAlpha(color, 0.07));
  ring(g, 0, -6, 112, DIM, 6);
  if (on && !waits && !stopped) ring(g, 0, -6, 112, color, 6, t * 0.45, t * 0.45 + 0.22);
  LOOP.forEach(([name, turn, tint], i) => {
    const a = turn * Math.PI * 2;
    const [x, y] = [Math.cos(a) * 112, Math.sin(a) * 112 - 6];
    const lit = on && !waits && !stopped && i === now;
    disc(g, x, y, 40, NIGHT);
    if (lit) glow(g, x, y, 80, tint, 0.6);
    disc(g, x, y, 38, withAlpha(tint, lit ? 0.45 : 0.14));
    ring(g, x, y, 38, withAlpha(tint, lit ? 1 : 0.55), 3);
    write(g, name, x, y, 22, WHITE, 600);
  });
  const round = again > 0 ? (send > 0 ? 3 : 2) : 1;
  write(g, stopped ? "stopped" : waits ? "waits" : on ? `round ${round}` : "ready", 0, -14, 25, stopped ? RED : WHITE, 700);
  write(g, "of 12", 0, 14, 20, on && !waits && !stopped ? SOFT : "transparent", 500);
};

/** The model writes down which tool it wants. It can't do more than that. */
export const brain: Scene = ({ g, t, since }) => {
  const [s, again] = [since("tool"), since("again")];
  const second = again > 1.5;
  const busy = Math.max(during(s, 1.6, 6), during(again, 1.4, 3));
  glow(g, 0, 0, 270, WORK, 0.15 + 0.2 * busy);
  card(g, -190, -145, 380, 280, WORK, 0.15 + 0.5 * busy, 26);
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 12; i++) {
      const lit = busy > 0.1 ? Math.max(0, wave(t, 4, i * 0.8 - k * 1.4)) : 0;
      disc(g, -160 + i * 29, -114 + k * 22, 3 + 2.4 * lit, withAlpha(WORK, 0.25 + 0.75 * lit));
    }
  card(g, -166, -38, 332, 142, SPEED, s > 1.8 ? 0.5 : 0.05, 16);
  write(g, "I want this tool:", -144, -10, 21, SOFT, 500, "left");
  mono(g, second ? "check_stock" : typed("find_order", s, 2.2, 3.4), -144, 30, 28, GOLD);
  mono(g, second ? "lamp: LX-200" : typed("order: 812", s, 3.4, 4.4), -144, 70, 25, WHITE);
  chip(g, 0, 172, "Only a wish", s - 6.8, "note", second ? 0 : 1);
};

const RULES = [["read an order", "yes", GREEN], ["send a lamp", "ask first", GOLD], ["change prices", "never", RED]] as const;
/** The check between a wish and the deed: plain code, the same every time. */
export const door: Scene = ({ g, since }) => {
  const [run, hang, yes, send, four] = ["run", "hang", "yes", "send", "four"].map(since);
  const reading = Math.max(during(run, 1.5, 4), during(hang, 0.9, 3), during(four, 1.4, 3));
  const asking = Math.max(during(yes, 0, 9.4), during(four, 3.2, 7));
  const sending = during(send, 0, 4);
  const color = asking > sending ? GOLD : DOOR;
  glow(g, 0, 0, 270, color, 0.14 + 0.2 * Math.max(reading, asking, sending));
  card(g, -190, -140, 380, 276, color, 0.15 + 0.5 * Math.max(reading, asking, sending));
  write(g, "Is this allowed?", -164, -106, 23, SOFT, 500, "left");
  RULES.forEach(([name, verdict, tint], i) => {
    const y = -46 + i * 66;
    const lit = i === 0 ? reading : i === 1 ? Math.max(asking, sending) : 0;
    box(g, -172, y - 27, 344, 54, 12, withAlpha(tint, 0.06 + 0.24 * lit), withAlpha(tint, 0.25 + 0.75 * lit));
    write(g, name, -152, y, 23, WHITE, 600, "left");
    write(g, i === 1 && sending > 0.3 ? "Omar: yes" : verdict, 152, y, 21, i === 1 && sending > 0.3 ? GREEN : tint, 700, "right");
  });
};

/** The shop's own system. It knows the order, or it hangs. */
export const stock: Scene = ({ g, t, since }) => {
  const [run, again, hang, four] = [since("run"), since("again"), since("hang"), since("four")];
  const s = Math.max(run, four > 0 ? four + 1.8 : -1);
  const dead = hang > 0;
  const color = dead ? RED : STORE;
  glow(g, 0, 0, 270, color, 0.14 + 0.2 * during(s, 4.6, 7));
  for (const k of [0, 1, 2]) drum(g, 116 - k * 56, dead ? "#5b6780" : STORE, dead ? 0 : 0.15 + 0.5 * during(s, 4.6, 7), 150, 50);
  if (dead) {
    const tries = [2.2, 4.6, 7].filter((moment) => hang > moment).length;
    if (hang > 0.8) spinner(g, 0, 10, 40, t, RED);
    for (const k of [0, 1, 2]) at(g, -64 + k * 64, 92, 1, k < tries ? 1 : 0.25, () => (k < tries ? cross(g, 0, 0, 34, RED, 1) : ring(g, 0, 0, 13, SOFT, 3)));
    chip(g, 0, 176, "3 tries, no answer", hang - 7.4, "bad");
    return;
  }
  const shown = between(s, 4.8, 5.4);
  if (shown > 0) at(g, 0, 18, 0.9 + 0.1 * shown, shown, () => {
    card(g, -160, -66, 320, 132, GOLD, 0.5, 14);
    mono(g, "order 812", -140, -38, 25, GOLD);
    mono(g, "lamp LX-200", -140, 0, 23, WHITE);
    mono(g, again > 3.2 ? "4 in stock" : "9 days ago", -140, 36, 23, again > 3.2 ? GREEN : SOFT);
  });
  chip(g, 0, 176, "The order is real", run - 7, "good", again > 0 ? 0 : 1);
};

const STEPS = ["find the order", "check the stock", "ask Omar", "send the lamp"];
/** Every step is written down, so nothing starts again from zero. */
export const notes: Scene = ({ g, since }) => {
  const [again, yes, send, giveUp] = [since("again"), since("yes"), since("send"), since("giveUp")];
  const gone = giveUp > 0;
  const s = gone ? giveUp + 3.6 : again;
  const color = gone ? GOLD : STORE;
  glow(g, 0, 0, 270, color, 0.13 + 0.15 * during(s, 5.4, 8));
  card(g, -190, -140, 380, 276, color, 0.12 + 0.4 * during(s, 5.4, 8));
  write(g, "Saved steps", -164, -108, 22, SOFT, 500, "left");
  const done = s < 5.6 ? 0 : gone ? 1 : send > 2 ? 4 : yes > 5.6 ? 3 : 2;
  (gone ? ["find the order", "tell Omar"] : STEPS).forEach((name, i) => {
    const y = -62 + i * 50;
    const here = between(s, 5.6 + i * 0.3, 6 + i * 0.3);
    ring(g, -146, y, 14, withAlpha(SOFT, 0.4), 3);
    if (here <= 0) return;
    if (gone && i === 0) cross(g, -146, y, 24, RED, here);
    else if (i < done || (gone && i === 1 && s > 7.5)) tick(g, -146, y, 24, GREEN, here);
    write(g, name, -116, y, 24, i < done || gone ? WHITE : SOFT, 600, "left");
  });
  if (gone) chip(g, 0, 172, "Goes on from here", giveUp - 4.6, "note");
};

/** Omar sees what will really happen, and presses a button. */
export const boss: Scene = ({ g, t, since }) => {
  const [yes, four] = [since("yes"), since("four")];
  const s = Math.max(yes, four > 0 ? four - 2.4 : -1);
  const [asked, pressed] = [s > (yes > 0 ? 1.8 : 2.4), s > (yes > 0 ? 6 : 2.9)];
  glow(g, 0, 0, 260, pressed ? GREEN : PEOPLE, 0.15 + 0.2 * during(s, 1.8, 7));
  card(g, -196, -140, 392, 280, pressed ? GREEN : PEOPLE, 0.15 + 0.4 * during(s, 1.8, 8), 24);
  person(g, -138, -74 + 2 * wave(t, 2), 32, asked ? PEOPLE : "#5b7ba0");
  write(g, "Omar", -138, -6, 22, SOFT, 600);
  if (!asked) {
    write(g, "nothing to decide", 40, -60, 22, SOFT, 500);
    return;
  }
  at(g, 0, 0, 1, clamp((s - 1.8) * 3), () => {
    card(g, -78, -118, 254, 130, GOLD, 0.4, 14);
    write(g, "Send a new lamp?", -60, -90, 23, WHITE, 700, "left");
    mono(g, "order 812, €39", -60, -52, 22, SOFT);
    mono(g, "arrived broken", -60, -18, 22, SOFT);
    const push = during(s, 5.7, 6.4, 0.25);
    at(g, 88, 78, 1 - 0.08 * push, 1, () => {
      box(g, -88, -30, 176, 60, 30, withAlpha(GREEN, pressed ? 0.9 : 0.25), GREEN);
      write(g, "Yes", 0, 1, 27, pressed ? NIGHT : WHITE, 700);
    });
    at(g, -98, 78, 1, 0.8, () => {
      box(g, -80, -30, 160, 60, 30, withAlpha(SOFT, 0.1), withAlpha(SOFT, 0.5));
      write(g, "No", 0, 1, 25, SOFT, 600);
    });
  });
};

/** A lamp in a parcel. The second try changes nothing. */
export const parcel: Scene = ({ g, t, since }) => {
  const s = since("send");
  const here = between(s, 1.8, 2.6);
  const twice = s - 4.6;
  glow(g, 0, 0, 270, THING, 0.12 + 0.3 * during(s, 1.8, 4));
  if (here < 1) {
    g.setLineDash([12, 12]);
    crate(g, 0, -10, 100, "#5b6780", 0, 0.4 * (1 - here));
    g.setLineDash([]);
  }
  crate(g, 0, -10 - 80 * (1 - here) + 3 * wave(t, 1.6), 108, THING, 0.5, here);
  // The lamp on it: a bulb that shines.
  if (here > 0.9) {
    glow(g, 0, -78, 90, SPEED, 0.5 + 0.15 * wave(t, 2.4));
    disc(g, 0, -84, 24, SPEED);
    box(g, -11, -64, 22, 18, 4, SOFT);
  }
  if (twice > 0 && twice < 3.4) {
    const p = clamp(twice / 0.7);
    const back = clamp((twice - 0.9) / 0.9);
    at(g, -190 + 60 * p - 60 * back, 60, 1, 1 - back, () => {
      crate(g, 0, 0, 40, RED, 0.3);
      write(g, "again?", 0, 66, 21, RED, 600);
    });
    if (p >= 1) ring(g, 0, -10, 140, withAlpha(GREEN, 1 - back), 5);
  }
  at(g, 0, 128, pop((s - 2.8) / 0.5), clamp((s - 2.8) * 4), () => {
    plate(g, -110, -22, 220, 44, 12, GOLD, 0.4);
    mono(g, "key 812-4", 0, 1, 23, GOLD, "center");
  });
  chip(g, 0, 182, "One key, one lamp", s - 6.2);
};
