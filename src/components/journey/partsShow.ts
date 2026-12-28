import { chaptersOf, lanesOf, partClock, sinceIn, type Part, type PartChapter } from "../../journey/parts";
import type { Side } from "../../patterns/types";
import type { Scene } from "./kit";
import { GOLD, GREEN, RED, type Point } from "./pen";
import type { Show, Stop } from "./stage";
import { build, type Route, type Shape, type Shot, type World } from "./world";

/** Every machine of a journey: its name, its colour, and how it is drawn. */
export type Machines = Record<string, [name: string, color: string, draw: Scene]>;
/** Many small lights on the lines of a part. `since` counts from the start of a chapter. */
export type Traffic = (part: string, line: string, since: (id: string) => number) => ReturnType<NonNullable<Show["traffic"]>>;

const STEP = { x: 620, y: 590 };
const ROOM: [number, number] = [500, 480];
/** Names stand above their machines, and below them hang short results. */
const NAME_Y = -192;
const TONE = { main: GOLD, good: GREEN, bad: RED };

/** The same grid on its side: left becomes up, right becomes down. */
const TURNED: Record<Side, Side> = { l: "t", r: "b", t: "l", b: "r" };

function worldOf({ spots, edges }: Part, shape: Shape): World {
  const tall = shape === "tall";
  const at = Object.fromEntries(Object.entries(spots).map(([id, [a, b]]): [string, Point] => [id, tall ? { x: b * STEP.x, y: a * STEP.y } : { x: a * STEP.x, y: b * STEP.y }]));
  const right = Math.max(...Object.values(at).map((p) => p.x));
  const bottom = Math.max(...Object.values(at).map((p) => p.y));
  const routes = Object.fromEntries(Object.entries(edges).map(([id, [from, out, to, into]]): [string, Route] => [id, tall ? [from, TURNED[out], to, TURNED[into]] : [from, out, to, into]]));
  return build(at, { x: right / 2, y: bottom / 2 - 20, w: right + ROOM[0], h: bottom + ROOM[1] + 40 }, routes);
}

/** The camera goes where the story is, and rises when that is far away. */
function shotsOf(chapters: PartChapter[], spots: Part["spots"]): Shot[] {
  const shots = chapters.flatMap(({ id, see, then }): Shot[] => [
    { in: id, from: 0, lasts: see === "all" ? 3.2 : 2, see, size: ROOM, up: 6 },
    ...(then ? [{ in: id, from: then.at, lasts: 1.7, see: then.see, size: ROOM, up: 6 }] : []),
  ]);
  return shots.map((shot, i) => {
    const before = shots[i - 1]?.see;
    if (typeof before !== "string" || typeof shot.see !== "string" || !spots[before] || !spots[shot.see]) return shot;
    const [[ax, ay], [bx, by]] = [spots[before], spots[shot.see]];
    return { ...shot, rise: 0.25 * Math.hypot(ax - bx, ay - by) };
  });
}

/** Makes the shows of one journey: one for every part, and one more when it breaks. */
export const showsOf = (parts: readonly Part[], machines: Machines, traffic: Traffic = () => null) => (part: Part, broken: boolean): Show => {
  const chapters = chaptersOf(part, broken);
  const clock = partClock(part, broken);
  const lanes = lanesOf(chapters);
  const since = (id: string, t: number) => sinceIn(parts, part, clock, id, t);
  const isWhole = part === parts.at(-1);
  return {
    clock,
    worlds: { wide: worldOf(part, "wide"), tall: worldOf(part, "tall") },
    stops: Object.keys(part.spots).map((id): Stop => {
      const [full, color, draw] = machines[id];
      // "Load balancer (ALB)": from far away there is only room for the first half.
      const name = isWhole ? full.replace(/ \(.*\)$/, "") : full;
      return { id, name, color, nameAt: { wide: [0, NAME_Y], tall: [0, NAME_Y] }, draw };
    }),
    edges: Object.fromEntries(Object.entries(part.edges).map(([id, [from]]) => [id, machines[from][1]])),
    lighting: lanes.flatMap(({ legs }) => legs.filter((l) => !l.part)),
    lights: lanes.map(({ tone, legs }) => ({ legs, color: TONE[tone] })),
    shots: shotsOf(chapters, part.spots),
    end: chapters.at(-1)!.id,
    since,
    traffic: (line, t) => traffic(part.id, line, (id) => since(id, t)),
  };
};
