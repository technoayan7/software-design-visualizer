import { PARTS } from "../../../journey/production";
import { laptop, pack, registry, repo, tests } from "./build";
import { bank, exit, hook, names, pay, queue, readers } from "./connect";
import { argo, cluster, helm, job, settings, table } from "./deliver";
import { copies, limits, repair, scaler, size, wall } from "./grow";
import { DOOR, PEOPLE, SPEED, STORE, THING, WORK } from "../kit";
import { showsOf, type Machines, type Traffic } from "../partsShow";
import { GOLD, RED } from "../pen";
import { fresh, judge, newShare, old, people, split } from "./release";
import { balancer, cache, db, dns, edge, files, gateway, ingress, phone, service } from "./request";
import { app, badge, brain, config, secret, vault } from "./start";
import { board, logs, metrics, oncall, traces } from "./watch";

const MACHINES: Machines = {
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

const traffic: Traffic = (part, line, at) => {
  // The flood reaches the gateway and stops there.
  if (part === "request" && at("flood") > 0.6 && at("floodEnd") < 0 && ["phone-edge", "edge-balancer", "balancer-gateway"].includes(line)) return { share: 1, color: RED };
  if (part === "release" && at("quarter") > 0) {
    const share = newShare(at);
    if (line === "people-split") return { share: 0.9, color: GOLD };
    if (line === "split-old") return { share: 0.9 * (1 - share), color: "#60a5fa" };
    if (line === "split-fresh") return { share: 0.9 * share, color: at("bug") > 0 ? RED : GOLD };
  }
  if (part === "grow" && line === "crowd-copies" && at("busy") > 1.6) return { share: 1, color: GOLD };
  return null;
};

export const productionShow = showsOf(PARTS, MACHINES, traffic);

/** The whole way at once: for the card on the home page. */
export const wholeShow = () => productionShow(PARTS.at(-1)!, false);
