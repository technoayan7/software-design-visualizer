import { LESSONS } from "../patterns/catalog";
import type { Level, PatternId } from "../patterns/types";

export interface Chapter {
  title: string;
  /** When to do it, e.g. "Days 1–4". */
  when?: string;
  why: string;
  lessons: PatternId[];
}

export interface LearningPath {
  id: string;
  name: string;
  time: string;
  /** Who it is for. */
  goal: string;
  /** Level of the interview questions that fit this path. */
  level: Level;
  chapters: Chapter[];
}

/** Learning paths, in the order they are offered. Inside a path, every lesson only needs the ones before it. */
export const PATHS = [
  {
    id: "junior",
    name: "First job or junior interview",
    time: "2 weeks",
    goal: "You can write small programs, and want to explain your code and a simple system.",
    level: "beginner",
    chapters: [
      { title: "Clean classes", when: "Days 1–4", why: "Learn what good code looks like. The patterns after it all build on this.", lessons: ["solid", "strategy", "factory", "observer", "singleton"] },
      { title: "Patterns you meet every day", when: "Days 5–7", why: "You will see these in almost every codebase.", lessons: ["decorator", "adapter", "facade", "builder", "state"] },
      { title: "Design with classes", when: "Days 8–9", why: "Two favourite questions in first interviews. Try each one on paper first.", lessons: ["ticTacToe", "parkingLot"] },
      { title: "How a website works", when: "Days 10–12", why: "From the address bar to the database: how a page reaches you, and how login works.", lessons: ["openWebsite", "apiStyles", "sqlVsNoSql", "dbIndexes", "cacheAside", "loadBalancer", "authTokens"] },
      { title: "Your first system design", when: "Days 13–14", why: "Put the pieces together, out loud.", lessons: ["rateLimiter", "urlShortener"] },
    ],
  },
  {
    id: "mid",
    name: "Mid-level engineer",
    time: "6 weeks",
    goal: "You build features at work, and want to design a whole service on your own.",
    level: "experienced",
    chapters: [
      { title: "Patterns in real code", when: "Week 1", why: "Refresh the ones interviewers ask about most.", lessons: ["solid", "strategy", "observer", "decorator", "proxy", "command", "chain"] },
      { title: "Design with classes", when: "Week 2", why: "The other half of design interviews: a small problem, cut into clean classes.", lessons: ["parkingLot", "ticTacToe", "elevator", "splitwise"] },
      { title: "Many things at once", when: "Week 3", why: "Threads share memory, and that is where the strangest bugs live.", lessons: ["threads", "raceCondition", "deadlock", "threadPool", "asyncTasks"] },
      { title: "From one server to many", when: "Week 4", why: "How a request finds you, what breaks first when traffic grows, and what to add.", lessons: ["openWebsite", "dns", "https", "loadBalancer", "apiGateway", "rateLimiter", "cacheAside", "cdn", "sqlVsNoSql", "dbIndexes", "transactions", "dbReplication"] },
      { title: "Services that depend on each other", when: "Week 5", why: "Networks lose messages. Learn to live with it.", lessons: ["microservices", "apiStyles", "pubSub", "kafkaGroups", "realtime", "idempotency", "retry", "circuitBreaker", "authTokens", "monitoring"] },
      { title: "Design whole systems", when: "Week 6", why: "One case study every day or two. Draw it yourself before you play it.", lessons: ["urlShortener", "searchAutocomplete", "notificationSystem", "newsFeed", "chatSystem"] },
    ],
  },
  {
    id: "staff",
    name: "Senior / staff system design",
    time: "4 weeks",
    goal: "You have shipped services, and need depth: scale, failures and trade-offs.",
    level: "senior",
    chapters: [
      { title: "Data that doesn't fit on one machine", when: "Week 1", why: "Most senior questions end up here.", lessons: ["transactions", "dbReplication", "sharding", "capTheorem", "cqrs", "distributedLock"] },
      { title: "Never lose it, never do it twice", when: "Week 2", why: "Keep several services in agreement while messages get lost or repeated.", lessons: ["kafkaGroups", "idempotency", "outbox", "saga"] },
      { title: "Stay up", when: "Week 3", why: "Plan for the bad day: slow services, bad releases and dead machines.", lessons: ["microservices", "circuitBreaker", "monitoring", "rollingUpdate", "canary", "hpa", "selfHealing"] },
      { title: "Design out loud", when: "Week 4", why: "Lead the talk yourself, and say what you give up with every choice.", lessons: ["urlShortener", "searchAutocomplete", "newsFeed", "chatSystem", "fileStorage", "rideSharing", "paymentSystem", "notificationSystem"] },
    ],
  },
  {
    id: "infra",
    name: "Docker, Kubernetes and the cloud",
    time: "4 weeks",
    goal: "Your code works on your laptop, and you want to put it on the internet and keep it running.",
    level: "experienced",
    chapters: [
      { title: "Pack it", when: "Days 1–3", why: "Put the app and everything it needs into one image, and store it where servers can find it.", lessons: ["containerVsVm", "dockerLayers", "ecr"] },
      { title: "Run it", when: "Days 4–7", why: "Say what you want, and let Kubernetes keep it that way.", lessons: ["k8sBasics", "loadBalancer", "selfHealing", "k8sVolumes"] },
      { title: "Open the door", when: "Week 2", why: "Give it a name, a padlock and one way in, and keep the passwords safe.", lessons: ["dns", "https", "ingress", "vault"] },
      { title: "Write it all down", when: "Week 2", why: "Files instead of clicks, so you can build the same thing twice.", lessons: ["s3", "terraform", "helm"] },
      { title: "Release it", when: "Week 3", why: "Ship every day, and go back in seconds when something breaks.", lessons: ["cicd", "argoCd", "rollingUpdate", "blueGreen", "canary"] },
      { title: "Watch it", when: "Week 4", why: "Know what is happening, and grow with the traffic.", lessons: ["monitoring", "prometheus", "promql", "grafana", "hpa"] },
      { title: "Put it all together", when: "Week 4", why: "One small service, from your code to an address anyone can open.", lessons: ["liveService"] },
    ],
  },
  {
    id: "ai",
    name: "Building with AI",
    time: "5 weeks",
    goal: "You use AI apps, and want to build and run your own, or work as an AI engineer.",
    level: "experienced",
    chapters: [
      { title: "How a model works", when: "Week 1", why: "What it reads, how it answers, and why it sometimes makes things up.", lessons: ["tokens", "llm", "embeddings"] },
      { title: "Talk to it well", when: "Week 1", why: "Ask clearly, get answers your code can use, and choose what the model reads.", lessons: ["prompts", "toolCalling", "contextEngineering"] },
      { title: "Give it your documents", when: "Week 2", why: "Find the right page first, then answer with a source.", lessons: ["vectorDb", "rag", "hybridSearch", "fineTuning"] },
      { title: "Let it do things", when: "Week 3", why: "From one tool to agents that work for hours.", lessons: ["aiAgents", "mcp", "agentMemory", "agentTeams", "agentHarness"] },
      { title: "Make it safe, and prove it", when: "Week 4", why: "Stop tricks, limit the damage, and test every change.", lessons: ["guardrails", "agentSafety", "evals"] },
      { title: "Run it for many people", when: "Week 5", why: "Fast, affordable, and still up when a provider is down.", lessons: ["realtime", "llmGateway", "aiChat"] },
    ],
  },
  {
    id: "all",
    name: "Everything, in order",
    time: "At your own pace",
    goal: `All ${LESSONS.length} lessons, from your first web page to whole systems.`,
    level: "beginner",
    chapters: [
      { title: "How the internet works", why: "Start here: what happens between your browser and a server.", lessons: ["openWebsite", "dns", "https", "apiStyles"] },
      { title: "From one server to many", why: "Spread the traffic, and answer from a copy close by.", lessons: ["loadBalancer", "apiGateway", "rateLimiter", "cacheAside", "cdn"] },
      { title: "Clean classes", why: "The rules of clean code, and four patterns that use them.", lessons: ["solid", "strategy", "factory", "observer", "singleton"] },
      { title: "Making objects", why: "Ways to create things without tying your code to one kind.", lessons: ["builder", "abstractFactory", "prototype"] },
      { title: "Fitting parts together", why: "Wrap, connect and simplify code you already have.", lessons: ["adapter", "decorator", "facade", "proxy", "composite", "bridge", "flyweight"] },
      { title: "Who does what", why: "Share the work between objects, so no class knows everything.", lessons: ["templateMethod", "state", "command", "iterator", "chain", "mediator", "memento", "visitor", "interpreter"] },
      { title: "Design with classes", why: "Use the patterns together, as in a low-level design interview.", lessons: ["ticTacToe", "parkingLot", "splitwise", "elevator"] },
      { title: "Many things at once", why: "Threads, the bugs they bring, and how to do without them.", lessons: ["threads", "raceCondition", "deadlock", "threadPool", "asyncTasks"] },
      { title: "Where data lives", why: "Pick a database, make it fast, then make it big.", lessons: ["sqlVsNoSql", "dbIndexes", "transactions", "dbReplication", "sharding", "capTheorem"] },
      { title: "Services that talk", why: "Split the system, and send messages between the parts.", lessons: ["microservices", "pubSub", "kafkaGroups", "realtime", "idempotency"] },
      { title: "When things go wrong", why: "Slow services, lost messages and half-finished work.", lessons: ["retry", "circuitBreaker", "outbox", "saga", "cqrs", "distributedLock"] },
      { title: "Safe and visible", why: "Know who is asking, and know when it breaks.", lessons: ["authTokens", "monitoring"] },
      { title: "Pack it and run it", why: "From your laptop to many machines.", lessons: ["containerVsVm", "dockerLayers", "ecr", "k8sBasics", "selfHealing", "k8sVolumes", "ingress", "vault"] },
      { title: "Build the cloud and release", why: "Files instead of clicks, and releases nobody notices.", lessons: ["s3", "terraform", "helm", "cicd", "argoCd", "rollingUpdate", "blueGreen", "canary"] },
      { title: "Watch it run", why: "Turn numbers into answers, and answers into calm nights.", lessons: ["prometheus", "promql", "grafana", "hpa", "liveService"] },
      { title: "How AI works", why: "From words to numbers to an answer.", lessons: ["tokens", "llm", "embeddings"] },
      { title: "Build with AI", why: "Clear questions, answers your code can use, and your own documents.", lessons: ["prompts", "toolCalling", "contextEngineering", "vectorDb", "rag", "hybridSearch", "fineTuning"] },
      { title: "AI that does things", why: "Tools, memory, teams, and the code that keeps an agent on the road.", lessons: ["aiAgents", "mcp", "agentMemory", "agentTeams", "agentHarness"] },
      { title: "AI for real users", why: "Safe, tested and affordable.", lessons: ["guardrails", "agentSafety", "evals", "llmGateway"] },
      { title: "Design whole systems", why: "Put all the pieces together, as in an interview.", lessons: ["urlShortener", "searchAutocomplete", "newsFeed", "chatSystem", "notificationSystem", "fileStorage", "rideSharing", "paymentSystem", "aiChat"] },
    ],
  },
] as const satisfies readonly LearningPath[];

export type PathId = (typeof PATHS)[number]["id"];

export const isPathId = (id: unknown): id is PathId => PATHS.some((p) => p.id === id);
export const getPath = (id: PathId): LearningPath => PATHS.find((p) => p.id === id) ?? PATHS[0];
export const lessonsOf = (path: LearningPath): PatternId[] => path.chapters.flatMap((c) => c.lessons);

/** The next lesson to do: the first unfinished one after `after`, or else the first unfinished one of the path. */
export function nextLesson(path: LearningPath, done: ReadonlySet<PatternId>, after?: PatternId): PatternId | null {
  const ids = lessonsOf(path);
  const start = after ? ids.indexOf(after) + 1 : 0;
  return [...ids.slice(start), ...ids.slice(0, start)].find((id) => id !== after && !done.has(id)) ?? null;
}
