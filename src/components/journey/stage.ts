import { clamp, lightAt, litAt, type Clock, type Leg } from "../../journey/clock";
import { withAlpha } from "../../lib/theme";
import type { Moment } from "./motion";
import { GOLD, NIGHT, beam, disc, dust, glow, ripple, write, type Pen, type Point } from "./pen";
import { along, cameraAt, upTo, type Camera, type Shape, type Shot, type World } from "./world";

/** One part of a journey: a small machine with a name. */
export interface Stop {
  id: string;
  name: string;
  color: string;
  /** Where its name goes, seen from its middle. */
  nameAt: Record<Shape, [x: number, y: number]>;
  draw(moment: Moment): void;
}

/** Everything the stage needs to play one journey. */
export interface Show {
  clock: Clock;
  worlds: Record<Shape, World>;
  stops: Stop[];
  /** The colour of each line once a light has used it. */
  edges: Record<string, string>;
  /** The legs that light a line. */
  lighting: Leg[];
  lights: Array<{ legs: Leg[]; color: string; /** The part it rests at before its first leg. */ before?: (t: number) => string | null }>;
  shots: Shot[];
  /** The last chapter: all parts are in view, and every line is busy. */
  end: string;
  /** For chapters that belong to another show. */
  since?: (id: string, t: number) => number;
  /** Many small lights on a line: how many (0 to 1), and their colour. */
  traffic?: (edge: string, t: number) => { share: number; color: string } | null;
}

/** The part of the canvas that no words cover, in CSS pixels. */
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Frame {
  show: Show;
  t: number;
  width: number;
  height: number;
  free: Area;
  camera: Camera;
  /** Where the camera was a moment ago: fast flights stretch the stars. */
  before: Camera;
}

const shapeOf = (free: Area): Shape => (free.w > free.h ? "wide" : "tall");
const rest = (n: number, by: number) => ((n % by) + by) % by;

function drawSpace(g: Pen, { t, width, height, free, camera, before }: Frame, color: string) {
  g.fillStyle = NIGHT;
  g.fillRect(0, 0, width, height);
  const size = Math.max(free.w, free.h);
  glow(g, free.x + free.w / 2, free.y + free.h / 2, size * 0.85, color, 0.2);
  glow(g, free.x + free.w * 0.1, free.y + free.h * 1.05, size * 0.6, "#3b5bff", 0.13);
  dust(g, width, height, camera, before, t);
}

/** A light with a tail. The tail is where it was a moment ago, so it grows with its speed. */
function drawLight(g: Pen, where: (t: number) => Point | null, t: number, color: string, big: number) {
  const now = where(t);
  if (!now) return;
  const tail: Point[] = [now];
  for (let k = 1; k <= 26; k++) {
    const p = where(t - k * 0.016);
    if (!p) break;
    tail.push(p);
  }
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "butt";
  for (let i = tail.length - 1; i > 0; i--) {
    const p = 1 - i / tail.length;
    g.beginPath();
    g.moveTo(tail[i].x, tail[i].y);
    g.lineTo(tail[i - 1].x, tail[i - 1].y);
    g.strokeStyle = withAlpha(color, 0.7 * p * p);
    g.lineWidth = (2 + 15 * p) * big;
    g.stroke();
  }
  g.restore();
  glow(g, now.x, now.y, (92 + 8 * Math.sin(t * 5)) * big, color, 0.85);
  disc(g, now.x, now.y, 12 * big, color);
  disc(g, now.x, now.y, 7 * big, "#fffaf0");
}

/** Parts that fly past disappear into the dark before they reach the words, which are left of the free part or below it. */
function shadeWords(g: Pen, { show: { clock, end }, t, width, height, free }: Frame) {
  // At the end all parts are in view, right up to the edge of the free part.
  const back = 90 * clamp((t - clock.startOf(end)) / 2);
  const fade = (x1: number, y1: number, x2: number, y2: number) => {
    const shade = g.createLinearGradient(x1, y1, x2, y2);
    shade.addColorStop(0, withAlpha(NIGHT, 0.97));
    shade.addColorStop(1, withAlpha(NIGHT, 0));
    g.fillStyle = shade;
    g.fillRect(0, 0, width, height);
  };
  if (free.x > 200) fade(free.x - 20 - back, 0, free.x + 100 - back, 0);
  const below = free.y + free.h;
  if (height - below > 200) fade(0, below + 16, 0, below - 70 + back * 0.6);
}

/** Many small lights, spread out unevenly, so they look like people and not like a chain. */
function drawTraffic(g: Pen, line: readonly Point[], t: number, share: number, color: string) {
  const many = Math.round(16 * share);
  for (let k = 0; k < many; k++) {
    const { x, y } = along(line, rest(t * 0.42 + k / many + 0.9 * Math.sin(k * 12.9) / many, 1));
    glow(g, x, y, 26, color, 0.8);
    disc(g, x, y, 5, "#fff6e0");
  }
}

/** Names never get smaller than 13 pixels on the screen. */
const nameSize = (zoom: number) => Math.max(21, 13 / zoom);
const setNameFont = (g: Pen, size: number) => {
  g.font = `600 ${size}px Inter, system-ui, sans-serif`;
};

/** From very far away the names would cover each other. Then the picture is only a map, without any names. */
function namesFit(g: Pen, stops: Stop[], zoom: number): boolean {
  setNameFont(g, nameSize(zoom));
  return Math.max(...stops.map(({ name }) => g.measureText(name).width)) < 610;
}

function drawName(g: Pen, { name, color, nameAt }: Stop, shape: Shape, zoom: number) {
  const size = nameSize(zoom);
  const [x, home] = nameAt[shape];
  const y = home - (size - 21) * 0.5; // a bigger name needs more room above its machine
  setNameFont(g, size);
  const width = g.measureText(name).width + size;
  // A line may come from above, so the name covers it.
  g.beginPath();
  g.roundRect(x - width / 2, y - size * 0.75, width, size * 1.5, size * 0.75);
  g.fillStyle = withAlpha(NIGHT, 0.8);
  g.fill();
  write(g, name, x, y, size, color);
}

export function drawFrame(g: Pen, frame: Frame) {
  const { show, t, free, camera } = frame;
  const { clock, stops, edges } = show;
  const shape = shapeOf(free);
  const world = show.worlds[shape];
  const zoom = Math.exp(-camera.far);
  const farFrom = ({ id }: Stop) => Math.hypot(world.at[id].x - camera.x, world.at[id].y - camera.y);
  drawSpace(g, frame, stops.reduce((a, b) => (farFrom(a) < farFrom(b) ? a : b)).color);

  g.save();
  g.translate(free.x + free.w / 2, free.y + free.h / 2);
  g.scale(zoom, zoom);
  g.translate(-camera.x, -camera.y);
  g.lineJoin = "round";
  const crowd = clamp((t - clock.startOf(show.end)) / 2.5);

  for (const [edge, color] of Object.entries(edges)) {
    const line = world.lines[edge];
    beam(g, line, "#5f7bb5", 2, 0.28);
    const lit = litAt(edge, show.lighting, clock, t);
    if (lit > 0) beam(g, upTo(line, lit), color, 3, 0.9);
    const traffic = show.traffic?.(edge, t);
    if (traffic) {
      drawTraffic(g, line, t, traffic.share, traffic.color);
      continue;
    }
    // Small lights keep every lit line alive; at the end, everybody orders.
    for (let k = 0; k < 5; k++) {
      const p = rest(t * 0.16 + k / 5 + edge.length * 0.13, 1);
      if (p > lit) continue;
      const { x, y } = along(line, p);
      glow(g, x, y, 14 + 26 * crowd, crowd > 0 ? GOLD : color, 0.5 + 0.5 * crowd);
      if (crowd > 0) disc(g, x, y, 6 * crowd, "#fff3d6");
    }
  }

  const [halfW, halfH] = [frame.width / zoom / 2 + free.w / zoom, frame.height / zoom / 2 + free.h / zoom];
  const moment: Moment = { g, t, since: (id) => (show.since ? show.since(id, t) : t - clock.startOf(id)) };
  const named = namesFit(g, stops, zoom);
  for (const stop of stops) {
    const { x, y } = world.at[stop.id];
    if (Math.abs(x - camera.x) > halfW + 320 || Math.abs(y - camera.y) > halfH + 320) continue;
    g.save();
    g.translate(x, y);
    g.save();
    stop.draw(moment);
    g.restore();
    if (named) drawName(g, stop, shape, zoom);
    g.restore();
  }

  for (const { legs, color, before } of show.lights) {
    const where = (when: number) => {
      const resting = before?.(when);
      if (resting) return world.at[resting];
      const spot = lightAt(legs, clock, when);
      return spot && along(world.lines[spot.edge], spot.at);
    };
    // From far away the light would be too small to follow.
    drawLight(g, where, t, color, Math.max(1, 0.4 / zoom));
    for (const leg of legs) {
      if (leg.stays && leg.part) continue;
      const { x, y } = along(world.lines[leg.edge], leg.part?.[1] ?? 1);
      ripple(g, x, y, 130, color, t - clock.startOf(leg.in) - leg.to);
    }
  }
  g.restore();
  shadeWords(g, frame);
}

export interface Stage {
  play: (on: boolean) => void;
  /** How fast time runs, and a moment it may not pass yet: for a voice that needs longer than the picture. */
  pace: (speed: number, notPast: number) => void;
  /** Goes to a moment. The camera flies there, unless `still`. */
  seek: (t: number, still?: boolean) => void;
  setShow: (show: Show) => void;
  destroy: () => void;
}

/** Runs the journey on a canvas. It draws only while something moves. */
export function createStage(canvas: HTMLCanvasElement, area: HTMLElement, first: Show, onTime: (t: number) => void, onEnd: () => void): Stage {
  const g = canvas.getContext("2d", { alpha: false });
  if (!g) throw new Error("This browser can't draw on a canvas");
  let show = first;
  let t = 0;
  let playing = false;
  let speed = 1;
  let notPast = Infinity;
  let raf = 0;
  let last = 0;
  let size = { width: 1, height: 1, free: { x: 0, y: 0, w: 1, h: 1 } };
  /** After a jump: how far the camera still is from where it should be. It melts away. */
  const drift: Camera = { x: 0, y: 0, far: 0 };

  const look = (when: number): Camera => cameraAt(show.clock, show.shots, show.worlds[shapeOf(size.free)], when, size.free);
  const drifting = () => Math.abs(drift.x) + Math.abs(drift.y) > 0.5 || Math.abs(drift.far) > 0.002;

  function draw(stretch: number) {
    const camera = look(t);
    const before = look(Math.max(0, t - stretch));
    const far = 1 - Math.exp(-stretch * 4.5);
    drawFrame(g!, {
      show,
      t,
      ...size,
      camera: { x: camera.x + drift.x, y: camera.y + drift.y, far: camera.far + drift.far },
      before: { x: before.x + drift.x * (1 + far), y: before.y + drift.y * (1 + far), far: before.far },
    });
  }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (playing) {
      t = Math.min(show.clock.total, Math.max(t, Math.min(notPast, t + dt * speed)));
      if (t === show.clock.total) {
        playing = false;
        onEnd();
      }
      onTime(t);
    }
    const melt = Math.exp(-dt * 4.5);
    drift.x *= melt;
    drift.y *= melt;
    drift.far *= melt;
    if (!drifting()) drift.x = drift.y = drift.far = 0;
    draw(playing || drifting() ? 0.03 : 0);
    if (playing || drifting()) wake();
  }
  const wake = () => {
    raf ||= requestAnimationFrame(frame);
  };
  const start = () => {
    if (!raf) last = 0;
    wake();
  };

  function resize() {
    const all = canvas.getBoundingClientRect();
    const box = area.getBoundingClientRect();
    if (!all.width || !box.width || !box.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    size = { width: all.width, height: all.height, free: { x: box.x - all.x, y: box.y - all.y, w: box.width, h: box.height } };
    canvas.width = Math.round(all.width * dpr);
    canvas.height = Math.round(all.height * dpr);
    g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0); // at once, or the canvas is blank for one frame
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  watcher.observe(area);
  void document.fonts?.ready.then(start);

  return {
    play(on) {
      playing = on;
      start();
    },
    pace(nextSpeed, moment) {
      speed = nextSpeed;
      notPast = moment;
    },
    seek(next, still = false) {
      const was = look(t);
      t = clamp(next, 0, show.clock.total);
      const now = look(t);
      if (still) drift.x = drift.y = drift.far = 0;
      else {
        drift.x += was.x - now.x;
        drift.y += was.y - now.y;
        drift.far += was.far - now.far;
      }
      onTime(t);
      start();
    },
    setShow(next) {
      show = next;
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = -1; // nothing may wake it again
      watcher.disconnect();
    },
  };
}

/** The last picture of a journey, moving on its own time: for the cards on the home page. */
export function drawPostcard(canvas: HTMLCanvasElement, show: Show, seconds: number) {
  const g = canvas.getContext("2d", { alpha: false });
  const { width, height } = canvas.getBoundingClientRect();
  if (!g || !width) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(width * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const free = { x: 0, y: 0, w: width, h: height };
  const t = show.clock.startOf(show.end) + 4 + seconds;
  const camera = cameraAt(show.clock, show.shots, show.worlds[shapeOf(free)], t, free);
  drawFrame(g, { show, t, width, height, free, camera, before: camera });
}
