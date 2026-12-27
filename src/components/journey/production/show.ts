import { PARTS, chaptersOf, lanesOf, productionClock, sinceIn, type Part, type ProductionChapter } from "../../../journey/production";
import type { Side } from "../../../patterns/types";
import { GOLD, GREEN, RED, type Point } from "../pen";
import type { Show, Stop } from "../stage";
import { build, type Route, type Shape, type Shot, type World } from "../world";
import { laptop, pack, registry, repo, tests } from "./build";
import { bank, exit, hook, names, pay, queue, readers } from "./connect";
import { argo, cluster, helm, job, settings, table } from "./deliver";
import { copies, limits, repair, scaler, size, wall } from "./grow";
import { DOOR, PEOPLE, SPEED, STORE, THING, WORK, type Scene } from "./kit";
import { fresh, judge, newShare, old, people, split } from "./release";
import { balancer, cache, db, dns, edge, files, gateway, ingress, phone, service } from "./request";
import { app, badge, brain, config, secret, vault } from "./start";
import { board, logs, metrics, oncall, traces } from "./watch";

const MACHINES: Record<string, [name: string, color: string, draw: Scene]> = {
  laptop: ["Your laptop", PEOPLE, laptop],
  repo: ["Git", WORK, repo],
  tests: ["Pipeline", WORK, tests],
  pack: ["Docker image", THING, pack],
  registry: ["Registry", THING, registry],
  settings: ["Settings", STORE, settings],
  argo: ["Argo CD", WORK, argo],
  helm: ["Helm", WORK, helm],
  job: ["Database job", SPEED, job],
  table: ["Database", STORE, table],
  cluster: ["Kubernetes", WORK, cluster],
  brain: ["Control plane", WORK, brain],
  app: ["Your app", WORK, app],
  config: ["ConfigMap", STORE, config],
  vault: ["Vault", DOOR, vault],
  secret: ["Secret", DOOR, secret],
  badge: ["Cloud role", GOLD, badge],
  phone: ["Customer", PEOPLE, phone],
  dns: ["DNS", DOOR, dns],
  edge: ["CDN (CloudFront)", DOOR, edge],
  balancer: ["Load balancer (ALB)", DOOR, balancer],
  gateway: ["API gateway (Kong)", DOOR, gateway],
  ingress: ["Ingress", DOOR, ingress],
  service: ["Service", WORK, service],
  cache: ["Cache (Redis)", SPEED, cache],
  db: ["Database", STORE, db],
  files: ["S3", STORE, files],
  names: ["Cluster DNS", DOOR, names],
  pay: ["Other service (Payments)", WORK, pay],
  exit: ["NAT gateway", DOOR, exit],
  bank: ["A bank, outside", THING, bank],
  hook: ["API gateway (Kong)", DOOR, hook],
  queue: ["Kafka", STORE, queue],
  readers: ["Other services", PEOPLE, readers],
  people: ["Customers", PEOPLE, people],
  crowd: ["Customers", PEOPLE, people],
  split: ["Rollout", DOOR, split],
  old: ["Old version", WORK, old],
  fresh: ["New version", GOLD, fresh],
  judge: ["The check", STORE, judge],
  copies: ["Your copies", WORK, copies],
  scaler: ["Autoscaler (HPA)", SPEED, scaler],
  limits: ["Memory limit", WORK, limits],
  size: ["VPA", WORK, size],
  repair: ["Machine repair", WORK, repair],
  wall: ["Network policy", DOOR, wall],
  logs: ["Logs", STORE, logs],
  metrics: ["Metrics (Prometheus)", SPEED, metrics],
  traces: ["Traces", PEOPLE, traces],
  board: ["Dashboard (Grafana)", PEOPLE, board],
  person: ["On call", PEOPLE, oncall],
};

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
function shotsOf(chapters: ProductionChapter[], spots: Part["spots"]): Shot[] {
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

export function productionShow(part: Part, broken: boolean): Show {
  const chapters = chaptersOf(part, broken);
  const clock = productionClock(part, broken);
  const lanes = lanesOf(chapters);
  const since = (id: string, t: number) => sinceIn(part, clock, id, t);
  const traffic: Show["traffic"] = (line, t) => {
    const at = (id: string) => since(id, t);
    // The flood reaches the gateway and stops there.
    if (part.id === "request" && at("flood") > 0.6 && at("floodEnd") < 0 && ["phone-edge", "edge-balancer", "balancer-gateway"].includes(line)) return { share: 1, color: RED };
    if (part.id === "release" && at("quarter") > 0) {
      const share = newShare(at);
      if (line === "people-split") return { share: 0.9, color: GOLD };
      if (line === "split-old") return { share: 0.9 * (1 - share), color: "#60a5fa" };
      if (line === "split-fresh") return { share: 0.9 * share, color: at("bug") > 0 ? RED : GOLD };
    }
    if (part.id === "grow" && line === "crowd-copies" && at("busy") > 1.6) return { share: 1, color: GOLD };
    return null;
  };
  return {
    clock,
    worlds: { wide: worldOf(part, "wide"), tall: worldOf(part, "tall") },
    stops: Object.keys(part.spots).map((id): Stop => {
      const [full, color, draw] = MACHINES[id];
      // "Load balancer (ALB)": from far away there is only room for the first half.
      const name = part.id === "whole" ? full.replace(/ \(.*\)$/, "") : full;
      return { id, name, color, nameAt: { wide: [0, NAME_Y], tall: [0, NAME_Y] }, draw };
    }),
    edges: Object.fromEntries(Object.entries(part.edges).map(([id, [from]]) => [id, MACHINES[from][1]])),
    lighting: lanes.flatMap(({ legs }) => legs.filter((l) => !l.part)),
    lights: lanes.map(({ tone, legs }) => ({ legs, color: TONE[tone] })),
    shots: shotsOf(chapters, part.spots),
    end: chapters.at(-1)!.id,
    since,
    traffic,
  };
}

/** The whole way at once: for the card on the home page. */
export const wholeShow = () => productionShow(PARTS.at(-1)!, false);
