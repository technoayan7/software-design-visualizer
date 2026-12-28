import { clockFor, type Chapter as AnyChapter, type Clock, type Leg as AnyLeg } from "./clock";

/** The parts an order goes through. */
export const STOPS = ["phone", "gate", "service", "db", "queue", "kitchen", "live"] as const;
export type Stop = (typeof STOPS)[number];

export type EdgeId = "phone-gate" | "gate-service" | "service-db" | "service-queue" | "queue-kitchen" | "kitchen-live" | "live-phone";
export type ChapterId = "tap" | "gate" | "service" | "save" | "note" | "answer" | "dark" | "cook" | "news" | "end";

type Chapter = AnyChapter<ChapterId>;
type Leg = AnyLeg<EdgeId, ChapterId>;

const START: Chapter[] = [
  { id: "tap", title: "You tap Order", text: "One tap on your phone. But how does the kitchen hear about it? Follow the light.", say: "You tap Order on your phone. Your order turns into a small light. Follow it, and see how it reaches the kitchen.", seconds: 6.5 },
  { id: "gate", title: "The front door checks you", text: "The gateway asks who you are. It lets your order in, and stops anyone who sends far too many.", say: "Your order reaches the front door, called the gateway. It checks who you are, and lets your order in. If someone sends far too many, it stops them.", lesson: "apiGateway", seconds: 8 },
  { id: "service", title: "The free worker gets it", text: "Three copies of the same program take orders. Yours goes to the one with the least work.", say: "Three copies of the same program are ready to take orders. Your order goes to the one with the least work, so nobody waits long.", lesson: "loadBalancer", seconds: 7.5 },
  { id: "save", title: "First, write it down", text: "The order is saved before anything else. If a computer crashes now, your order is still there.", say: "First, the order is written down in the database. So even if a computer crashes now, your order is not lost.", lesson: "transactions", seconds: 7 },
  { id: "note", title: "Leave a note for the kitchen", text: "The order goes into a queue, like a ticket on a rail. Nobody has to stand and wait for the cook.", say: "Next, the order goes into a queue, like a ticket on a kitchen rail. It waits there, so nobody has to stand and wait for the cook.", lesson: "pubSub", seconds: 7.5 },
  { id: "answer", title: "You already have an answer", text: "Your phone says “Order received”, but nobody is cooking yet. That is why it feels so fast.", say: "And now an answer goes back to your phone: order received. Nobody is cooking yet. That is why it feels so fast.", seconds: 7 },
];
const DARK: Chapter = { id: "dark", title: "The kitchen goes dark", text: "The power is out. New orders still come in, and their tickets wait safely in the queue.", say: "But look, the kitchen has no power. New orders still come in, and their tickets wait safely in the queue.", lesson: "pubSub", seconds: 9.5 };
const COOK: Chapter = { id: "cook", title: "The kitchen takes the ticket", text: "The kitchen takes the next ticket when it is ready. On a busy night, tickets just wait in line.", say: "When the kitchen is ready, it takes the next ticket and starts to cook. On a busy night, the other tickets just wait in line.", seconds: 9 };
const NEWS: Chapter = { id: "news", title: "The news finds you", text: "The line to your phone stays open. The kitchen’s news comes to you, so your phone never has to ask.", say: "The line to your phone stays open. So when the kitchen has news, it travels straight back to you. Your phone never has to ask.", lesson: "realtime", seconds: 9 };
const END: Chapter = { id: "end", title: "One tap, seven parts", text: "That was the whole journey. Now switch the kitchen off. Will your order get lost?", say: "That was the whole journey: one tap, seven parts. Now switch the kitchen off, and see if your order gets lost.", seconds: 10 };

/** The journey, in order. `off`: the kitchen has no power when your ticket arrives. */
export const chaptersOf = (off: boolean): Chapter[] =>
  off
    ? [
        ...START,
        DARK,
        { ...COOK, title: "The lights come back", text: "The kitchen takes the tickets one by one, starting with yours. Nobody has to order again.", say: "The lights are back on. The kitchen takes the tickets one by one, starting with yours. Nobody has to order again." },
        NEWS,
        { ...END, title: "Nothing got lost", text: "The kitchen was off, but your order was saved and your ticket waited. That is what a queue is for.", say: "Nothing got lost. The kitchen was off, but your order was saved, and your ticket waited. That is what a queue is for.", lesson: "pubSub" },
      ]
    : [...START, COOK, NEWS, END];

export const clockOf = (off: boolean): Clock<ChapterId> => clockFor(chaptersOf(off));

/** When the pizza on the screen has become a light. */
export const BORN = 4.6;

export const ORDER: Leg[] = [
  { edge: "phone-gate", in: "gate", from: 0, to: 1.9, stays: true },
  { edge: "gate-service", in: "service", from: 0, to: 1.5, part: [0, 0.6], stays: true },
  { edge: "gate-service", in: "service", from: 3.1, to: 3.9, part: [0.6, 1] },
  { edge: "service-db", in: "save", from: 0, to: 1.6 },
  { edge: "service-db", in: "note", from: 0, to: 1.1, part: [1, 0], stays: true },
  { edge: "service-queue", in: "note", from: 1.1, to: 2.7 },
  { edge: "queue-kitchen", in: "cook", from: 2.1, to: 3.6 },
];
export const REPLY: Leg[] = [
  { edge: "gate-service", in: "answer", from: 0.3, to: 1.5, part: [1, 0], stays: true },
  { edge: "phone-gate", in: "answer", from: 1.5, to: 2.8, part: [1, 0] },
];
export const NEWS_LEGS: Leg[] = [
  { edge: "kitchen-live", in: "news", from: 0.2, to: 2 },
  { edge: "live-phone", in: "news", from: 2.9, to: 4.8 },
];
/** The legs that light a line for the first time. */
export const ON_THE_WAY: Leg[] = [...ORDER, ...NEWS_LEGS];
