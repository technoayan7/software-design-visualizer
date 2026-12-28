import { PARTS } from "../../../journey/ai";
import { DOOR, PEOPLE, SPEED, STORE, THING, WORK } from "../kit";
import { showsOf, type Machines, type Traffic } from "../partsShow";
import { GOLD } from "../pen";
import { people } from "../production/release";
import { boss, brain, door, harness, notes, parcel, stock, wish } from "./act";
import { chat, cutter, desk, dice, model } from "./answer";
import { attempt, bar, change, exam, judge, live, trace } from "./check";
import { asked, cited, finder, knife, pages, points, reader, shelf } from "./lookUp";
import { agent, entry, exit, keys, mia, outside, sandbox } from "./protect";
import { backup, book, gateway, large, saved, small } from "./serve";

const MACHINES: Machines = {
  chat: ["Mia", PEOPLE, chat],
  desk: ["The context", STORE, desk],
  cutter: ["Tokens", SPEED, cutter],
  model: ["The model", WORK, model],
  dice: ["The next word", THING, dice],
  pages: ["The shop's pages", THING, pages],
  knife: ["Pieces", WORK, knife],
  points: ["Embeddings", STORE, points],
  shelf: ["Vector database", STORE, shelf],
  asked: ["Mia", PEOPLE, asked],
  finder: ["The search", GOLD, finder],
  reader: ["The reranker", SPEED, reader],
  cited: ["The answer", PEOPLE, cited],
  wish: ["Mia", PEOPLE, wish],
  harness: ["The harness", GOLD, harness],
  brain: ["The model", WORK, brain],
  door: ["The check", DOOR, door],
  stock: ["The shop's system", STORE, stock],
  notes: ["Saved steps", STORE, notes],
  boss: ["A person", PEOPLE, boss],
  parcel: ["A new lamp", THING, parcel],
  outside: ["From outside", PEOPLE, outside],
  entry: ["Entry check", DOOR, entry],
  agent: ["The assistant", GOLD, agent],
  box: ["Sandbox", WORK, sandbox],
  keys: ["Small keys", DOOR, keys],
  exit: ["Exit check", DOOR, exit],
  mia: ["Mia", PEOPLE, mia],
  crowd: ["Customers", PEOPLE, people],
  gateway: ["The gateway", DOOR, gateway],
  small: ["Small model", WORK, small],
  saved: ["Saved answers", SPEED, saved],
  book: ["The bill", STORE, book],
  large: ["Large model", WORK, large],
  backup: ["Another company", THING, backup],
  change: ["The new prompt", PEOPLE, change],
  exam: ["The questions", STORE, exam],
  attempt: ["The test run", WORK, attempt],
  judge: ["The judge", DOOR, judge],
  bar: ["Old against new", GOLD, bar],
  live: ["Real customers", PEOPLE, live],
  trace: ["The trace", SPEED, trace],
};

const traffic: Traffic = (part, line, at) => (part === "serve" && line === "crowd-gateway" && at("door") > 1.9 ? { share: 0.8, color: GOLD } : null);

export const aiShow = showsOf(PARTS, MACHINES, traffic);

/** The whole way at once: for the cards. */
export const wholeAiShow = () => aiShow(PARTS.at(-1)!, false);
