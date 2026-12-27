import type { Side } from "../patterns/types";
import { clockFor, type Chapter, type Clock, type Leg } from "./clock";

/**
 * How real software runs, from a code change to a customer's answer. Nine short journeys through one made-up shop.
 * Every part is a grid of small machines: `spots` says where each one stands (column, row) on a wide screen.
 * On a tall screen the grid is turned on its side.
 */
export interface ProductionChapter extends Chapter {
  /** What the camera looks at. */
  see: "all" | string | string[];
  /** Lights that move in this chapter. */
  go?: Move[];
  /** Another look later in the chapter: from this second on. */
  then?: { at: number; see: string | string[] };
  /** The file that belongs to this moment, in the list under the journey. */
  file?: string;
}

/** A light along one line, from one second to another. `back`: from the end to the start. */
interface Move {
  edge: string;
  from: number;
  to: number;
  back?: boolean;
  tone?: "good" | "bad";
  /** Moves with the same number are one light. Two lights at once need two numbers. */
  lane?: number;
  stays?: boolean;
}

export interface Part {
  id: string;
  /** Short, for the list of parts. */
  name: string;
  /** What this part answers. */
  question: string;
  spots: Record<string, [column: number, row: number]>;
  edges: Record<string, [from: string, out: Side, to: string, into: Side]>;
  chapters: ProductionChapter[];
  /** What the reader can break, and how the story goes on from there. */
  broken?: {
    label: string;
    offer: string;
    /** The first chapter that is different: when it breaks, and when it works. */
    from: { broken: string; well: string };
    chapters: ProductionChapter[];
  };
}

const move = (edge: string, from: number, to: number, more: Partial<Move> = {}): Move => ({ edge, from, to, ...more });

const BUILD: Part = {
  id: "build",
  name: "Build",
  question: "How does code become something that can run anywhere?",
  spots: { laptop: [0, 0], repo: [1, 0], tests: [2, 0], pack: [2, 1], registry: [1, 1] },
  edges: { "laptop-repo": ["laptop", "r", "repo", "l"], "repo-tests": ["repo", "r", "tests", "l"], "tests-pack": ["tests", "b", "pack", "t"], "pack-registry": ["pack", "l", "registry", "r"] },
  chapters: [
    { id: "code", title: "You change one line", text: "Delivery gets cheaper in your shop app. It works on your laptop. How does it reach a real customer?", see: "laptop", seconds: 8 },
    { id: "push", title: "You send it to Git", text: "Git keeps every version of the code. A teammate reads your change before it goes in.", see: "repo", go: [move("laptop-repo", 0, 1.9)], seconds: 8 },
    { id: "test", title: "Machines test it", text: "The pipeline wakes up. It builds the code and runs every test, in the same way every time.", see: "tests", go: [move("repo-tests", 0, 1.9)], lesson: "cicd", file: "pipeline", seconds: 8.5 },
    { id: "image", title: "It becomes one package", text: "A Docker image holds your program and everything it needs. It runs the same on any machine.", see: "pack", go: [move("tests-pack", 0, 1.8)], lesson: "dockerLayers", file: "dockerfile", seconds: 9 },
    { id: "shelf", title: "The package gets a number", text: "It is checked for known holes, then stored in the registry as 1.4.2. That number never means anything else.", see: "registry", go: [move("pack-registry", 0, 1.9)], lesson: "ecr", seconds: 9 },
    { id: "buildEnd", title: "Ready on the shelf", text: "No customer uses it yet. It only waits in the registry. Now see what happens when a test fails.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A test fails",
    offer: "Make a test fail",
    from: { broken: "red", well: "test" },
    chapters: [
      { id: "red", title: "One test is red", text: "The pipeline stops at once. No package is made, so the broken code can't go any further.", see: "tests", go: [move("repo-tests", 0, 1.9)], lesson: "cicd", file: "pipeline", seconds: 9 },
      { id: "redEnd", title: "No customer saw it", text: "The mistake cost you five minutes, not a bad night. Fix it, send it again, and the pipeline starts over.", see: "all", seconds: 9 },
    ],
  },
};

const DELIVER: Part = {
  id: "deliver",
  name: "Deliver",
  question: "How does the new version get to the live machines?",
  spots: { settings: [0, 0], argo: [1, 0], helm: [2, 0], cluster: [0, 1], job: [1, 1], table: [2, 1] },
  edges: { "settings-argo": ["settings", "r", "argo", "l"], "argo-helm": ["argo", "r", "helm", "l"], "argo-job": ["argo", "b", "job", "t"], "job-table": ["job", "r", "table", "l"], "argo-cluster": ["argo", "b", "cluster", "t"] },
  chapters: [
    { id: "number", title: "One number changes", text: "The settings of your app are in Git too. The pipeline writes the new version there: 1.4.1 becomes 1.4.2.", see: "settings", file: "values", seconds: 8.5 },
    { id: "sync", title: "Argo CD sees it", text: "Argo CD compares Git with what is really running. Now they are different, so it starts to work.", see: "argo", go: [move("settings-argo", 0, 1.9)], lesson: "argoCd", file: "argo", seconds: 8 },
    { id: "blanks", title: "Helm fills in the blanks", text: "One template is used for testing and for the real shop. Only the numbers are different: 2 copies here, 6 there.", see: "helm", go: [move("argo-helm", 0, 1.8), move("argo-helm", 7.2, 8.7, { back: true })], lesson: "helm", file: "template", seconds: 9 },
    { id: "column", title: "The database goes first", text: "A small job adds the new column and then stops. Only after that may the new program start.", see: "job", go: [move("argo-job", 0, 1.8), move("job-table", 4, 5.4)], then: { at: 4, see: "table" }, file: "migration", seconds: 9 },
    { id: "apply", title: "Kubernetes does the rest", text: "You only said what you want: six copies of 1.4.2. Kubernetes finds room, and swaps the copies one by one.", see: "cluster", go: [move("argo-cluster", 0, 2)], lesson: "k8sBasics", seconds: 10 },
    { id: "deliverEnd", title: "Git is the boss", text: "Nobody typed a command on a live machine. Want to go back? Change it back in Git. Now let the job fail.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "The job fails",
    offer: "Make the job fail",
    from: { broken: "stuck", well: "column" },
    chapters: [
      { id: "stuck", title: "The database job fails", text: "It tries three times and gives up. Argo CD stops here, so the new program never starts.", see: "job", go: [move("argo-job", 0, 1.8)], file: "migration", seconds: 9.5 },
      { id: "stuckEnd", title: "Customers noticed nothing", text: "The old copies still run, and the old database still fits them. That is why the job goes first.", see: "all", seconds: 9 },
    ],
  },
};

const START: Part = {
  id: "start",
  name: "Start",
  question: "What does a new copy need before it may work?",
  spots: { brain: [1, 0], registry: [0, 1], app: [1, 1], badge: [2, 1], config: [0, 2], secret: [1, 2], vault: [2, 2] },
  edges: { "brain-app": ["brain", "b", "app", "t"], "registry-app": ["registry", "r", "app", "l"], "config-app": ["config", "r", "app", "l"], "vault-secret": ["vault", "l", "secret", "r"], "secret-app": ["secret", "t", "app", "b"], "app-badge": ["app", "r", "badge", "l"] },
  chapters: [
    { id: "plan", title: "Who decides all this?", text: "The API server writes down what you want. The scheduler picks a machine with room. The kubelet there starts the copy.", see: "brain", go: [move("brain-app", 6, 7.6)], lesson: "k8sBasics", seconds: 9 },
    { id: "pull", title: "The machine gets the package", text: "It downloads the image from the registry and starts one copy, called a pod. Next time it already has the image.", see: "app", go: [move("registry-app", 0.4, 2.6)], lesson: "dockerLayers", seconds: 8.5 },
    { id: "files", title: "Settings come as files", text: "The same image runs everywhere. Its settings are kept outside, in a ConfigMap, and arrive as a small folder.", see: "config", go: [move("config-app", 4, 5.8)], then: { at: 4, see: "app" }, file: "configmap", seconds: 9 },
    { id: "vault", title: "Passwords live in a vault", text: "They are never in Git and never in the image. A helper called External Secrets copies them into Kubernetes.", see: "vault", go: [move("vault-secret", 3.4, 5.1)], then: { at: 3.4, see: "secret" }, lesson: "vault", file: "secret", seconds: 9 },
    { id: "env", title: "The app reads them once", text: "The password becomes an environment variable. If it changes later, the app must restart to see it.", see: "app", go: [move("secret-app", 0, 1.8)], file: "pod", seconds: 8 },
    { id: "badge", title: "A badge, not a key", text: "The app also needs S3. It gets a cloud role: a badge that ends after an hour. There is no key to steal.", see: "badge", go: [move("app-badge", 0, 1.8), move("app-badge", 5.4, 7, { back: true, tone: "good" })], file: "role", seconds: 8.5 },
    { id: "probes", title: "Three small questions", text: "Have you started? Can you take work? Are you alive? Customers only come after a yes to the second one.", see: "app", lesson: "selfHealing", file: "pod", seconds: 10 },
    { id: "startEnd", title: "Ready for customers", text: "Package, settings, passwords, badge, three questions: the same steps every time. Now give it a wrong password.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "Wrong password",
    offer: "Give a wrong password",
    from: { broken: "wrong", well: "env" },
    chapters: [
      { id: "wrong", title: "A wrong password", text: "The app starts, but the database says no. So it answers “I can't take work yet”.", see: "app", go: [move("secret-app", 0, 1.8, { tone: "bad", lane: 2 })], lesson: "selfHealing", file: "pod", seconds: 9 },
      { id: "wrongEnd", title: "It hurt nobody", text: "No customer is sent to a copy that isn't ready. The old copies go on working while you fix the password.", see: "all", seconds: 9 },
    ],
  },
};

const REQUEST: Part = {
  id: "request",
  name: "Request",
  question: "What happens when a customer taps a button?",
  spots: { phone: [0, 0], edge: [1, 0], balancer: [2, 0], gateway: [3, 0], ingress: [3, 1], service: [2, 1], app: [1, 1], dns: [0, 1], cache: [0, 2], db: [1, 2], files: [2, 2] },
  edges: {
    "phone-dns": ["phone", "b", "dns", "t"],
    "phone-edge": ["phone", "r", "edge", "l"],
    "edge-balancer": ["edge", "r", "balancer", "l"],
    "balancer-gateway": ["balancer", "r", "gateway", "l"],
    "gateway-ingress": ["gateway", "b", "ingress", "t"],
    "ingress-service": ["ingress", "l", "service", "r"],
    "service-app": ["service", "l", "app", "r"],
    "app-cache": ["app", "b", "cache", "t"],
    "app-db": ["app", "b", "db", "t"],
    "app-files": ["app", "b", "files", "t"],
  },
  chapters: [
    { id: "name", title: "First, find the address", text: "Your phone only knows the name shop.example.com. DNS turns the name into a number that machines can find.", see: "phone", go: [move("phone-dns", 2, 3.6), move("phone-dns", 6.2, 7.6, { back: true, tone: "good" })], then: { at: 2, see: "dns" }, lesson: "dns", seconds: 9 },
    { id: "guard", title: "A guard close to you", text: "The first stop is a computer near you. It gives you pictures from its own copy, and stops known attacks.", see: "edge", go: [move("phone-edge", 0, 1.9)], lesson: "cdn", seconds: 8.5 },
    { id: "door", title: "One door, many machines", text: "The load balancer is the public door. It opens the locked HTTPS message and picks a healthy machine.", see: "balancer", go: [move("edge-balancer", 0, 1.8)], lesson: "loadBalancer", seconds: 8.5 },
    { id: "login", title: "Who are you?", text: "The API gateway checks your login and counts your requests. Then it writes who you are on the request, and a number to find it later.", see: "gateway", go: [move("balancer-gateway", 0, 1.8)], lesson: "apiGateway", file: "gateway", seconds: 9.5 },
    { id: "path", title: "Into the cluster", text: "Ingress reads the path: /orders goes to the orders Service. That one knows every copy that is ready.", see: "ingress", go: [move("gateway-ingress", 0, 1.8), move("ingress-service", 4.2, 5.7)], then: { at: 4.2, see: "service" }, lesson: "ingress", file: "ingress", seconds: 9.5 },
    { id: "price", title: "A quick look in the cache", text: "Everybody asks for the price, so the app keeps it in memory. One millisecond, and the database can rest.", see: "app", go: [move("service-app", 0, 1.7), move("app-cache", 2.6, 4.2), move("app-cache", 6.4, 7.8, { back: true })], then: { at: 2.6, see: "cache" }, lesson: "cacheAside", seconds: 9 },
    { id: "save", title: "The order is saved", text: "An order must never get lost, so it goes into the database. The receipt becomes a file in S3.", see: "db", go: [move("app-db", 0, 1.7), move("app-files", 4, 5.6)], then: { at: 4, see: "files" }, lesson: "transactions", seconds: 9 },
    {
      id: "back",
      title: "All that in a blink",
      text: "The answer goes back the same way. The whole trip took 120 milliseconds. A blink takes longer.",
      see: "phone",
      go: ["service-app", "ingress-service", "gateway-ingress", "balancer-gateway", "edge-balancer", "phone-edge"].map((edge, i) => move(edge, 0.2 + i * 0.5, 0.7 + i * 0.5, { back: true, tone: "good" })),
      seconds: 9,
    },
    { id: "requestEnd", title: "Eleven parts, one tap", text: "Each part has one small job. Now let somebody send a thousand requests a minute.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A flood",
    offer: "Send a thousand requests",
    from: { broken: "flood", well: "login" },
    chapters: [
      { id: "flood", title: "429: too many requests", text: "The gateway counts for every customer. After 100 in one minute it says “slow down”, and sends them away.", see: "gateway", go: [move("balancer-gateway", 0, 1.8, { tone: "bad", lane: 2 })], lesson: "rateLimiter", file: "gateway", seconds: 9.5 },
      { id: "calm", title: "Your app stays calm", text: "It never sees the flood. All gateways share one counter, so it doesn't help to try another door.", see: "app", lesson: "rateLimiter", seconds: 9 },
      { id: "floodEnd", title: "Stopped at the door", text: "One noisy customer can't take the shop away from the others. That is the gateway's most useful job.", see: "all", seconds: 9 },
    ],
  },
};

const CONNECT: Part = {
  id: "connect",
  name: "Connect",
  question: "How does your app work with other software?",
  spots: { names: [0, 0], app: [0, 1], queue: [1, 2], readers: [2, 2], pay: [1, 1], exit: [2, 1], bank: [3, 1], hook: [2, 0] },
  edges: {
    "app-names": ["app", "t", "names", "b"],
    "app-pay": ["app", "r", "pay", "l"],
    "pay-exit": ["pay", "r", "exit", "l"],
    "exit-bank": ["exit", "r", "bank", "l"],
    "bank-hook": ["bank", "t", "hook", "r"],
    "hook-pay": ["hook", "l", "pay", "t"],
    "app-queue": ["app", "b", "queue", "l"],
    "queue-readers": ["queue", "r", "readers", "l"],
  },
  chapters: [
    { id: "ask", title: "Ask by name", text: "The order needs a payment, and another service does that. Your app only knows its name. The cluster's own DNS knows the address.", see: "app", go: [move("app-names", 1.4, 3), move("app-names", 5.4, 6.8, { back: true, tone: "good" })], then: { at: 1.4, see: "names" }, lesson: "microservices", seconds: 9.5 },
    { id: "call", title: "It stays inside", text: "The call never leaves the cluster. The payments Service gives it to one copy that is ready.", see: "pay", go: [move("app-pay", 0.4, 2.4)], lesson: "k8sBasics", seconds: 8 },
    { id: "bankCall", title: "Out to a bank", text: "The bank is on the internet. The call leaves through a NAT gateway, so the bank always sees the same address.", see: "exit", go: [move("pay-exit", 0, 1.6), move("exit-bank", 3.8, 5.6)], then: { at: 3.8, see: "bank" }, file: "egress", seconds: 9 },
    { id: "patience", title: "Never wait for ever", text: "After two seconds, Payments tries once more. It sends the same order number, so nobody pays twice.", see: "pay", go: [move("pay-exit", 1.4, 2.1), move("exit-bank", 2.1, 2.8), move("exit-bank", 3.2, 3.9, { back: true, tone: "good" }), move("pay-exit", 3.9, 4.6, { back: true, tone: "good" })], lesson: "idempotency", file: "clients", seconds: 9 },
    { id: "callback", title: "The bank calls back", text: "Some answers come later, as a call to you: a webhook. The gateway only lets in the bank's address, and Payments checks the signature.", see: "hook", go: [move("bank-hook", 0, 1.8), move("hook-pay", 5.2, 6.8)], then: { at: 5.2, see: "pay" }, file: "webhook", seconds: 10 },
    { id: "event", title: "Tell it once", text: "“Order 52 is paid” goes into Kafka. Your app doesn't call the others, and it doesn't wait for them.", see: "queue", go: [move("app-queue", 0, 1.8)], lesson: "kafkaGroups", file: "topic", seconds: 8.5 },
    { id: "readers", title: "Everybody reads alone", text: "Each service reads at its own speed. Email was off for an hour? It goes on where it stopped.", see: "readers", go: [move("queue-readers", 0, 1.8)], lesson: "pubSub", seconds: 9 },
    { id: "connectEnd", title: "Two ways to talk", text: "Call when you need the answer now. Send an event when others only need to know. Now make the bank slow.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A slow bank",
    offer: "Slow the bank down",
    from: { broken: "hang", well: "patience" },
    chapters: [
      { id: "hang", title: "The bank doesn't answer", text: "Two tries, two seconds each, then Payments stops waiting. Without a limit, every copy would soon be stuck.", see: "pay", go: [move("pay-exit", 0.8, 1.7, { tone: "bad", lane: 2 }), move("exit-bank", 1.7, 2.6, { tone: "bad", lane: 2 })], lesson: "retry", file: "clients", seconds: 9.5 },
      { id: "fuse", title: "The fuse goes out", text: "Five calls in a row failed, so Payments stops asking for a while. This is called a circuit breaker.", see: "pay", lesson: "circuitBreaker", file: "clients", seconds: 8.5 },
      { id: "open", title: "The shop stays open", text: "The order is kept in Kafka as “not paid yet”. When the bank is back, it is tried again.", see: "queue", go: [move("app-queue", 0, 1.8)], lesson: "kafkaGroups", seconds: 8.5 },
      { id: "slowEnd", title: "Slow is worse than dead", text: "A dead service says no at once. A slow one makes everybody wait, so every call needs a time limit.", see: "all", seconds: 9 },
    ],
  },
};

const RELEASE: Part = {
  id: "release",
  name: "Release",
  question: "How do you change a running app without breaking it?",
  spots: { people: [0, 0], split: [1, 0], old: [2, 0], judge: [1, 1], fresh: [2, 1] },
  edges: { "people-split": ["people", "r", "split", "l"], "split-old": ["split", "r", "old", "l"], "split-fresh": ["split", "r", "fresh", "l"], "fresh-judge": ["fresh", "b", "judge", "b"], "judge-split": ["judge", "t", "split", "b"] },
  chapters: [
    { id: "beside", title: "Two versions, side by side", text: "The old version goes on working. Next to it, the first copies of the new one start, with no customers yet.", see: ["split", "old", "fresh"], file: "rollout", seconds: 8.5 },
    { id: "quarter", title: "One in four gets the new one", text: "This is a canary release. If the new version is bad, three out of four customers never notice.", see: ["split", "old", "fresh"], lesson: "canary", file: "rollout", seconds: 9 },
    { id: "watch", title: "A robot looks at the numbers", text: "For a few minutes it asks: how many errors? How slow? One bad answer is enough to stop.", see: "judge", go: [move("fresh-judge", 0, 1.9)], lesson: "promql", file: "analysis", seconds: 9 },
    { id: "half", title: "Good. Now half of them", text: "No extra errors, so half of the customers get the new version. Then it waits, and looks again.", see: ["split", "old", "fresh"], go: [move("judge-split", 0, 1.7)], seconds: 8.5 },
    { id: "everyone", title: "Now everybody", text: "At 100%, the old copies stop one by one. Each one first finishes the work it has.", see: ["split", "old", "fresh"], lesson: "rollingUpdate", seconds: 8.5 },
    { id: "releaseEnd", title: "Small steps are safe", text: "A release is not one big jump. It is a few small steps, with a check after each. Now ship a bug.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A bug",
    offer: "Ship a bug",
    from: { broken: "bug", well: "watch" },
    chapters: [
      { id: "bug", title: "The error line goes up", text: "One in ten requests to the new version fails. The limit is one in a hundred, so the robot says stop.", see: "judge", go: [move("fresh-judge", 0, 1.9, { tone: "bad", lane: 2 })], lesson: "promql", file: "analysis", seconds: 9 },
      { id: "undo", title: "Back in a few seconds", text: "All requests go to the old copies again. They never stopped, so there is nothing to wait for.", see: ["split", "old", "fresh"], go: [move("judge-split", 0, 1.7)], lesson: "canary", seconds: 9 },
      { id: "bugEnd", title: "A bad night that never came", text: "A few customers saw an error for a few minutes. One thing is left: Git still asks for the new version, so change it back.", see: "all", seconds: 9.5 },
    ],
  },
};

const GROW: Part = {
  id: "grow",
  name: "Grow",
  question: "What keeps it running on a busy night?",
  spots: { limits: [0, 0], size: [2, 0], crowd: [0, 1], copies: [1, 1], scaler: [2, 1], wall: [0, 2], repair: [2, 2] },
  edges: { "crowd-copies": ["crowd", "r", "copies", "l"], "copies-scaler": ["copies", "r", "scaler", "l"], "copies-limits": ["copies", "t", "limits", "b"], "copies-size": ["copies", "t", "size", "b"], "copies-wall": ["copies", "b", "wall", "t"], "copies-repair": ["copies", "b", "repair", "t"] },
  chapters: [
    { id: "busy", title: "Everybody is hungry", text: "It is dinner time. Six copies share the work, and each one is 90% busy. Answers get slower.", see: "copies", go: [move("crowd-copies", 0, 2)], seconds: 8.5 },
    { id: "more", title: "More copies", text: "The autoscaler, HPA, wants 60%. It does the sum: six copies at 90% is the same work as nine at 60%.", see: "scaler", go: [move("copies-scaler", 0, 1.7), move("copies-scaler", 5.2, 6.6, { back: true, tone: "good" })], lesson: "hpa", file: "hpa", seconds: 9 },
    { id: "rent", title: "One more machine", text: "The new copies don't fit on two machines. So the cluster rents a third one, and gives it back later.", see: "copies", lesson: "hpa", seconds: 8.5 },
    { id: "fence", title: "Nobody may take it all", text: "Every copy has a memory limit. One that wants more is stopped and started again: “OOMKilled”.", see: "limits", go: [move("copies-limits", 0, 1.8)], lesson: "selfHealing", file: "limits", seconds: 9 },
    { id: "fit", title: "The right size", text: "VPA watches what a copy really uses, and gives it a better size. Not more copies: a bigger or smaller one.", see: "size", go: [move("copies-size", 0, 2)], file: "vpa", seconds: 9 },
    { id: "swap", title: "Repairs without a gap", text: "A machine needs an update. One rule says: only one copy may be away. So they move one at a time.", see: "repair", go: [move("copies-repair", 0, 2)], file: "pdb", seconds: 9.5 },
    { id: "knock", title: "Only friends may knock", text: "A network policy lists who may talk to the app. The gateway may. Everything else is turned away.", see: "wall", go: [move("copies-wall", 0, 2)], file: "network", seconds: 8.5 },
    { id: "growEnd", title: "It looks after itself", text: "Later the crowd goes home, and the extra copies stop slowly. Now lose a whole machine.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A machine dies",
    offer: "Lose a machine",
    from: { broken: "lost", well: "fence" },
    chapters: [
      { id: "lost", title: "A whole machine is gone", text: "Three copies went with it. No more requests are sent there, and the other six carry on.", see: "copies", lesson: "selfHealing", seconds: 9 },
      { id: "heal", title: "Kubernetes counts again", text: "You asked for nine, and it sees six. So it starts three more on the machines that are left.", see: "copies", lesson: "selfHealing", seconds: 9 },
      { id: "lostEnd", title: "Nobody had to wake up", text: "You never say “start this one there”. You say “I want nine”, and Kubernetes keeps it true.", see: "all", seconds: 9 },
    ],
  },
};

const WATCH: Part = {
  id: "watch",
  name: "Watch",
  question: "How do you find out what is wrong?",
  spots: { logs: [0, 0], app: [1, 0], metrics: [2, 0], traces: [0, 1], person: [1, 1], board: [2, 1] },
  edges: { "app-logs": ["app", "l", "logs", "r"], "app-metrics": ["app", "r", "metrics", "l"], "app-traces": ["app", "b", "traces", "t"], "metrics-board": ["metrics", "b", "board", "t"], "board-person": ["board", "l", "person", "r"] },
  chapters: [
    { id: "lines", title: "Logs: what happened", text: "Every copy writes short lines about its work. A helper on each machine collects them in one place to search.", see: "logs", go: [move("app-logs", 0.4, 2.2)], lesson: "monitoring", seconds: 9 },
    { id: "numbers", title: "Metrics: how much", text: "Every 15 seconds, Prometheus asks each copy for its numbers: requests, errors, time, memory.", see: "metrics", go: [move("app-metrics", 0, 1.9)], lesson: "prometheus", file: "scrape", seconds: 8.5 },
    { id: "spans", title: "Traces: where the time went", text: "One request, followed through every part. Look for the longest bar that has nothing inside it.", see: "traces", go: [move("app-traces", 0, 1.9)], lesson: "monitoring", seconds: 9 },
    { id: "screen", title: "One screen for all of it", text: "Grafana or Datadog draws the numbers. Look at four first: traffic, errors, speed, and how full it is.", see: "board", go: [move("metrics-board", 0, 1.8)], lesson: "grafana", seconds: 9 },
    { id: "watchEnd", title: "All is quiet", text: "Good graphs are boring. Now make the database slow, and find out what is wrong yourself.", see: "all", seconds: 9 },
  ],
  broken: {
    label: "A slow database",
    offer: "Make the database slow",
    from: { broken: "climb", well: "numbers" },
    chapters: [
      { id: "climb", title: "The line goes up", text: "Answers now take four seconds. The metric says that something is wrong, and since when: 21:04.", see: "metrics", go: [move("app-metrics", 0, 1.9, { tone: "bad", lane: 2 })], lesson: "promql", file: "alert", seconds: 9 },
      { id: "ring", title: "The phone rings", text: "It stays bad for five minutes, so an alert goes out. The person on call gets a message with a link.", see: "person", go: [move("metrics-board", 0, 1.2, { tone: "bad", lane: 2 }), move("board-person", 1.2, 2.6, { tone: "bad", lane: 2 })], lesson: "grafana", file: "alert", seconds: 9 },
      { id: "where", title: "The trace says where", text: "Almost all of the four seconds is one call to the database. Everything else is fast.", see: "traces", go: [move("app-traces", 0, 1.9, { tone: "bad", lane: 2 })], lesson: "monitoring", seconds: 8.5 },
      { id: "why", title: "The log says why", text: "“Read 2 million rows: no index.” That query is new. It came with today's release.", see: "logs", go: [move("app-logs", 0, 1.9, { tone: "bad", lane: 2 })], lesson: "monitoring", file: "commands", seconds: 9 },
      { id: "foundEnd", title: "Found in five minutes", text: "Metrics say when. Traces say where. Logs say why. And very often, the last release says who changed it.", see: "all", seconds: 9.5 },
    ],
  },
};

const WHOLE: Part = {
  id: "whole",
  name: "All of it",
  question: "How does it all fit together?",
  spots: { laptop: [0, 0], repo: [1, 0], tests: [2, 0], settings: [3, 0], argo: [4, 0], vault: [5, 0], registry: [3, 1], app: [4, 1], board: [5, 1], phone: [0, 2], edge: [1, 2], balancer: [2, 2], gateway: [3, 2], service: [4, 2], db: [5, 2], pay: [6, 0], files: [6, 2] },
  edges: {
    "laptop-repo": ["laptop", "r", "repo", "l"],
    "repo-tests": ["repo", "r", "tests", "l"],
    "tests-registry": ["tests", "b", "registry", "l"],
    "tests-settings": ["tests", "r", "settings", "l"],
    "settings-argo": ["settings", "r", "argo", "l"],
    "argo-app": ["argo", "b", "app", "t"],
    "registry-app": ["registry", "r", "app", "l"],
    "vault-app": ["vault", "b", "app", "t"],
    "phone-edge": ["phone", "r", "edge", "l"],
    "edge-balancer": ["edge", "r", "balancer", "l"],
    "balancer-gateway": ["balancer", "r", "gateway", "l"],
    "gateway-service": ["gateway", "r", "service", "l"],
    "service-app": ["service", "t", "app", "b"],
    "app-db": ["app", "b", "db", "t"],
    "app-board": ["app", "r", "board", "l"],
    "app-pay": ["app", "r", "pay", "l"],
    "app-files": ["app", "r", "files", "l"],
  },
  chapters: [
    { id: "one", title: "Code becomes a package", text: "You push a change. The pipeline tests it, and puts a package with a number in the registry.", see: ["laptop", "registry"], go: [move("laptop-repo", 0.6, 2.2), move("repo-tests", 2.2, 3.8), move("tests-registry", 3.8, 5.6)], file: "pipeline", seconds: 8 },
    { id: "two", title: "Git tells the cluster", text: "The pipeline writes the new number in Git. Argo CD sees it, and tells Kubernetes what you want.", see: ["tests", "app"], go: [move("tests-settings", 0.3, 1.9), move("settings-argo", 1.9, 3.5), move("argo-app", 3.5, 5)], lesson: "argoCd", file: "values", seconds: 8 },
    { id: "three", title: "The app gets what it needs", text: "The package comes from the registry, the passwords come from the vault. Then it says: I am ready.", see: ["registry", "vault"], go: [move("registry-app", 0.3, 2), move("vault-app", 2.6, 4.4)], file: "pod", seconds: 8 },
    {
      id: "four",
      title: "A customer taps",
      text: "CDN, load balancer, gateway, Service, app. It asks another service, the database and S3, and answers in a blink.",
      see: ["phone", "app", "files"],
      go: [
        ...["phone-edge", "edge-balancer", "balancer-gateway", "gateway-service", "service-app", "app-db"].map((edge, i) => move(edge, 0.3 + i * 0.7, 1 + i * 0.7)),
        move("app-pay", 3.8, 4.6, { lane: 2 }),
        move("app-files", 3.8, 4.6, { lane: 3 }),
        ...["app-db", "service-app", "gateway-service", "balancer-gateway", "edge-balancer", "phone-edge"].map((edge, i) => move(edge, 4.8 + i * 0.4, 5.2 + i * 0.4, { back: true, tone: "good" })),
      ],
      seconds: 9,
    },
    { id: "five", title: "And you see all of it", text: "The app tells what it does, all day and all night. When something is wrong, you hear it first.", see: ["app", "board"], go: [move("app-board", 0.3, 2.2)], lesson: "monitoring", seconds: 8 },
    { id: "wholeEnd", title: "That is real software", text: "You know the whole way now. Below are all the files you need, and the theory behind them.", see: "all", seconds: 14 },
  ],
};

export const PARTS: Part[] = [BUILD, DELIVER, START, REQUEST, CONNECT, RELEASE, GROW, WATCH, WHOLE];

/** The chapters of a part. When it is broken, the story is the same up to the first chapter that is different. */
export function chaptersOf({ chapters, broken }: Part, isBroken: boolean): ProductionChapter[] {
  if (!broken || !isBroken) return chapters;
  return [...chapters.slice(0, chapters.findIndex((c) => c.id === broken.from.well)), ...broken.chapters];
}

export const productionClock = (part: Part, broken: boolean): Clock => clockFor(chaptersOf(part, broken));

/** One light: all moves with the same colour and number. */
export interface Lane {
  tone: "main" | "good" | "bad";
  legs: Leg[];
}

export function lanesOf(chapters: ProductionChapter[]): Lane[] {
  const lanes = new Map<string, Lane>();
  for (const { id, go = [] } of chapters) {
    for (const { edge, from, to, back, tone = "main", lane = 0, stays } of go) {
      const key = `${tone}${lane}`;
      if (!lanes.has(key)) lanes.set(key, { tone, legs: [] });
      lanes.get(key)!.legs.push({ edge, in: id, from, to, stays, ...(back ? { part: [1, 0] as [number, number] } : {}) });
    }
  }
  return [...lanes.values()];
}

/**
 * Seconds since a chapter began. Parts before this one are over, so their machines look finished;
 * chapters that aren't told here haven't happened.
 */
export function sinceIn(part: Part, clock: Clock, id: string, t: number): number {
  const start = clock.startOf(id);
  if (start < Infinity) return t - start;
  const home = PARTS.findIndex((p) => p.chapters.some((c) => c.id === id));
  return home >= 0 && home < PARTS.findIndex((p) => p.id === part.id) ? 100 + t : -100;
}
