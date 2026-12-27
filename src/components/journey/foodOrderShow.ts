import { BORN, NEWS_LEGS, ON_THE_WAY, ORDER, REPLY, STOPS, clockOf, type EdgeId } from "../../journey/foodOrder";
import { COLOR, NAME, NAME_AT, SCENES } from "./foodOrderScenes";
import { GOLD, GREEN } from "./pen";
import type { Show } from "./stage";
import { build, type Shape, type Shot, type World } from "./world";

/** The same seven parts, laid out for a wide and for a tall screen. */
const WORLDS: Record<Shape, World> = {
  wide: build(
    { phone: { x: 0, y: 0 }, gate: { x: 620, y: 0 }, service: { x: 1240, y: 0 }, db: { x: 1860, y: 0 }, live: { x: 620, y: 680 }, queue: { x: 1240, y: 680 }, kitchen: { x: 1860, y: 680 } },
    { x: 930, y: 360, w: 2300, h: 1330 },
    {
      "phone-gate": ["phone", "r", "gate", "l"],
      "gate-service": ["gate", "r", "service", "l"],
      "service-db": ["service", "r", "db", "l"],
      "service-queue": ["service", "b", "queue", "t"],
      "queue-kitchen": ["queue", "r", "kitchen", "l"],
      "kitchen-live": ["kitchen", "b", "live", "b", [{ x: 1240, y: 985, dx: -1, dy: 0 }]],
      "live-phone": ["live", "l", "phone", "b"],
    },
  ),
  tall: build(
    { phone: { x: 0, y: 0 }, gate: { x: 620, y: 0 }, service: { x: 620, y: 620 }, db: { x: 0, y: 620 }, queue: { x: 0, y: 1240 }, kitchen: { x: 620, y: 1240 }, live: { x: 310, y: 1820 } },
    { x: 270, y: 880, w: 1380, h: 2420 },
    {
      "phone-gate": ["phone", "r", "gate", "l"],
      "gate-service": ["gate", "b", "service", "t"],
      "service-db": ["service", "l", "db", "r"],
      "service-queue": ["service", "b", "queue", "t"],
      "queue-kitchen": ["queue", "r", "kitchen", "l"],
      "kitchen-live": ["kitchen", "b", "live", "r"],
      "live-phone": ["live", "l", "phone", "l", [{ x: -330, y: 1240, dx: 0, dy: -1 }, { x: -330, y: 420, dx: 0, dy: -1 }]],
    },
  ),
};

const EDGES: Record<EdgeId, string> = {
  "phone-gate": COLOR.phone,
  "gate-service": COLOR.gate,
  "service-db": COLOR.service,
  "service-queue": COLOR.service,
  "queue-kitchen": COLOR.queue,
  "kitchen-live": COLOR.kitchen,
  "live-phone": COLOR.live,
};

const CLOSE: [number, number] = [540, 560];
/** The phone's name is far above its middle. */
const PHONE = { see: "phone", size: [400, 560] as [number, number], up: 22 };
const SHOTS: Shot[] = [
  { in: "tap", from: 0, lasts: 3, ...PHONE },
  { in: "gate", from: 0, lasts: 2, see: "gate", size: CLOSE, rise: 0.25 },
  { in: "service", from: 0, lasts: 2, see: "service", size: CLOSE, rise: 0.25 },
  { in: "save", from: 0, lasts: 1.8, see: "db", size: CLOSE, rise: 0.25 },
  { in: "note", from: 0, lasts: 2.9, see: "queue", size: [600, 520], rise: 0.45 },
  { in: "answer", from: 0, lasts: 3, ...PHONE, rise: 0.9 },
  { in: "dark", from: 0, lasts: 2.4, see: "kitchen", size: CLOSE, rise: 0.9 },
  { in: "dark", from: 4, lasts: 1.6, see: "queue", size: [600, 520], rise: 0.2 },
  { in: "cook", from: 0, lasts: 2, see: "queue", size: [600, 520], rise: 0.7 },
  { in: "cook", from: 2.1, lasts: 1.6, see: "kitchen", size: CLOSE, rise: 0.2 },
  { in: "news", from: NEWS_LEGS[0].from, lasts: 2, see: "live", size: CLOSE, rise: 0.5 },
  { in: "news", from: NEWS_LEGS[1].from, lasts: 2, ...PHONE, rise: 0.5 },
  { in: "end", from: 0, lasts: 3.4, see: "all", size: [0, 0] },
];

export function foodOrderShow(off: boolean): Show {
  const clock = clockOf(off);
  return {
    clock,
    worlds: WORLDS,
    stops: STOPS.map((id) => ({ id, name: NAME[id], color: COLOR[id], nameAt: { wide: NAME_AT.wide[id], tall: NAME_AT.tall[id] }, draw: SCENES[id] })),
    edges: EDGES,
    lighting: ON_THE_WAY,
    lights: [
      // The pizza becomes the light, before it leaves the phone.
      { legs: ORDER, color: GOLD, before: (t) => (t >= BORN && t < clock.startOf("gate") ? "phone" : null) },
      { legs: REPLY, color: GREEN },
      { legs: NEWS_LEGS, color: GOLD },
    ],
    shots: SHOTS,
    end: "end",
  };
}
