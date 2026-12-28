import { Scene, readBool, readString } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

const HALLS = [
  ["one", "Town hall", "€300, 120 seats, no kitchen"],
  ["two", "Boat house", "€450, 80 seats, kitchen"],
  ["three", "Old school", "€200, 150 seats, kitchen"],
] as const;

function build(config: PatternConfig): SimStep[] {
  const chain = readString(config, "shape", ["team", "chain"], "team") === "chain";
  const fail = readBool(config, "fail");
  const vague = readBool(config, "vague");
  const s = new Scene();

  s.infra("ben", 0, 0, { caption: "user", title: "Ben", icon: "user", props: [{ key: "needs", value: "a hall, 100 guests" }] });
  s.infra("lead", 0, 0, chain
    ? { caption: "plain code, fixed order", title: "Workflow", icon: "workflow", props: [{ key: "step", value: "—" }] }
    : { caption: "plans and decides", title: "Lead agent", icon: "bot", props: [{ key: "plan", value: "—" }] });
  for (const [id, name] of HALLS) {
    s.infra(id, 0, 0, { caption: chain ? "one model call" : "own clean desk", title: name, icon: chain ? "doc" : "bot", props: [{ key: "found", value: "—" }] });
  }
  s.infra("checker", 0, 0, { caption: "fresh eyes", title: "Checker", icon: "eye", props: [{ key: "mistakes", value: "—" }] });
  s.edge("ben-lead", "ben", "lead", { label: "one big question" });
  for (const [id] of HALLS) s.edge(`lead-${id}`, "lead", id, { label: chain ? "same form" : "a clear task" });
  s.edge("lead-checker", "lead", "checker", { label: "draft" });

  s.mem("task", "compare 3 halls for a school party", "ref");
  s.step({
    title: "One big question",
    narrative: "Ben plans a school party for 100 people: *“Compare the town hall, the boat house and the old school. Price, seats, kitchen. Which one?”*",
    insight: "One agent can do this. But it would read all three websites onto **one desk**, one after the other. That's slow, and it mixes things up.",
    code: "ask",
    active: ["ben", "lead"],
    packet: { edge: "ben-lead", label: "which hall?" },
  });

  if (chain) {
    s.prop("lead", "step", "1 of 4", "accent").mem("the steps", "1 fetch pages, 2 fill a form, 3 compare, 4 check", "new");
    s.step({
      title: "The steps are known, so code leads",
      narrative: "Every comparison goes the same way: fetch the page, fill in a form, compare, check. So **plain code** runs the steps. The model only fills in the forms.",
      insight: "This is a **workflow**. An **agent** decides the way itself. If you can draw the way beforehand, take the workflow: it's cheaper and easier to test.",
      code: "chain",
      active: ["lead"],
    });
  } else {
    s.prop("lead", "plan", "3 parts, 1 check", "accent").mem("parts", "town hall / boat house / old school", "new");
    s.step({
      title: "Split it where it doesn't hurt",
      narrative: "The lead agent makes a plan. The three halls have **nothing to do with each other**, so each can be its own task.",
      insight: "This is the test for a team: could you give the parts to three people who never talk to each other? If not, use one agent.",
      code: "split",
      active: ["lead"],
    });
  }

  if (vague) {
    s.prop("one", "found", "price per hour", "danger").prop("two", "found", "price per day", "danger").prop("three", "found", "its history", "danger");
    s.mem("the task said", "“Look into this hall.”", "error");
    s.step({
      title: "“Look into this hall”",
      narrative: "The tasks were too short. One brings a price per **hour**, one a price per **day**, and the third a page about the history of the building. Nothing can be compared.",
      insight: "The helpers can't see Ben's question, and can't ask back. What isn't in the task, they don't know.",
      code: "vague",
      active: ["one", "two", "three", "lead"],
      packet: { edge: "lead-one", label: "€40 per hour", tone: "danger", reverse: true },
      traffic: [
        { edge: "lead-two", label: "€450 per day", tone: "danger", reverse: true, delay: 0.1 },
        { edge: "lead-three", label: "built in 1902", tone: "danger", reverse: true, delay: 0.2 },
      ],
    });
    for (const [id] of HALLS) s.prop(id, "found", "—");
    s.free("the task said");
  }

  s.mem("each task", "goal: 100 guests in May · find: price per day, seats, kitchen · answer: 3 lines + link", "new");
  s.step({
    title: chain ? "One form for all three" : "Write each task like for a new colleague",
    narrative: `Each ${chain ? "call" : "helper"} gets the same clear task: **the goal** (100 guests, one day in May), **what to find** (price per day, seats, kitchen), **how to answer** (three lines and a link), and **when to stop**.`,
    insight: "Most teams of agents don't fail because of the model. They fail because of a bad task.",
    code: "brief",
    active: ["lead", "one", "two", "three"],
    packet: { edge: "lead-one", label: "task 1" },
    traffic: [
      { edge: "lead-two", label: "task 2", delay: 0.1 },
      { edge: "lead-three", label: "task 3", delay: 0.2 },
    ],
  });

  for (const [id] of HALLS) s.prop(id, "found", "reading …", "accent");
  s.metric("time", "all at once", { tone: "accent" });
  s.step({
    title: "All three at the same time",
    narrative: `The three work **side by side**. ${chain ? "Each call sees one page." : "Each has its own clean desk with one website on it."} The boat house can't be mixed up with the old school.`,
    insight: "This is the real win: less waiting, and a **clean context** for each part. Three helpers aren't smarter than one. They just have less to look at.",
    code: "parallel",
    active: ["one", "two", "three"],
  });

  if (fail) {
    s.prop("two", "found", "website is down", "danger");
    s.step({
      title: "One comes back with nothing",
      narrative: "The boat house website is down. The helper says so, instead of guessing. The lead lets it try **once more**, this time with the town's list of halls.",
      insight: "Decide beforehand: try again, go on without it, or stop? *“I found nothing”* must be an allowed answer, or you'll get an invented one.",
      code: "fail",
      active: ["two", "lead"],
      packet: { edge: "lead-two", label: "website is down", tone: "danger", reverse: true },
      traffic: [{ edge: "lead-two", label: "try the town list", delay: 0.75 }],
    });
  }

  for (const [id, , found] of HALLS) s.prop(id, "found", found.split(",")[0] + ", " + found.split(", ")[1], "success");
  s.mem("came back", "3 × 3 lines, not 3 websites", "new");
  s.step({
    title: "Only the result comes back",
    narrative: "Each one read about **40,000 tokens** and sends back **three lines** with a link. All the reading stays with the helper and is thrown away.",
    insight: "The lead's desk stays clean. That's why it can still think at the end.",
    code: "report",
    active: ["one", "two", "three", "lead"],
    packet: { edge: "lead-one", label: "€300, 120 seats", tone: "success", reverse: true },
    traffic: [
      { edge: "lead-two", label: "€450, 80 seats", tone: "success", reverse: true, delay: 0.15 },
      { edge: "lead-three", label: "€200, 150 seats", tone: "success", reverse: true, delay: 0.3 },
    ],
  });

  s.prop("lead", chain ? "step" : "plan", chain ? "3 of 4" : "write the answer", "accent").mem("draft", "Old school: €200, 150 seats, kitchen", "new");
  s.step({
    title: "One of them puts it together",
    narrative: "The boat house is too small for 100. The town hall has no kitchen. So the draft says: **the old school**, €200 for the day.",
    insight: "Only one writes the result. If three write the same text at once, you get three styles and two opinions.",
    code: "join",
    active: ["lead"],
  });

  s.prop("checker", "mistakes", "1 found", "warning").mem("draft", "Old school: €200 + €50 cleaning, 150 seats, kitchen", "new");
  s.step({
    title: "Somebody else checks",
    narrative: "A checker gets the draft and the three links, but **not** the long way there. It opens the page again and finds a line: *“plus €50 for cleaning”*. The lead corrects it.",
    insight: "Whoever wrote it believes it. A fresh look finds more. It helps most when there's something real to check against.",
    code: "check",
    active: ["checker", "lead"],
    packet: { edge: "lead-checker", label: "draft + links" },
    traffic: [{ edge: "lead-checker", label: "+ €50 cleaning", tone: "warning", reverse: true, delay: 0.7 }],
  });

  s.prop("ben", "needs", "old school, €250", "success");
  s.metric("time", chain ? "2 min" : "4 min, not 9", { tone: "success" }).metric("tokens", chain ? "126,000" : "140,000, not 45,000", { tone: "warning", bar: 0.8 });
  s.step({
    title: "Fast, but not cheap",
    narrative: chain
      ? "Ben has the answer after **2 minutes**. The workflow read 126,000 tokens. It's fast, but it can only do this one kind of question."
      : "Ben has the answer after **4 minutes** instead of 9. But the team read about 140,000 tokens. One agent alone would have needed 45,000 (numbers from this example).",
    insight: "Start with one good agent. Take a team only when the parts are really separate and the answer is worth the extra money.",
    code: "cost",
    active: ["lead", "ben"],
    packet: { edge: "ben-lead", label: "old school, €250", tone: "success", reverse: true },
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("ben", 0, 0, { caption: "user", title: "Ben", icon: "user", props: [{ key: "waits", value: "—" }] });
  s.infra("one", 0, 0, { caption: "“researcher”", title: "Agent A", icon: "bot", props: [{ key: "says", value: "—" }] });
  s.infra("two", 0, 0, { caption: "“planner”", title: "Agent B", icon: "bot", props: [{ key: "says", value: "—" }] });
  s.infra("three", 0, 0, { caption: "“writer”", title: "Agent C", icon: "bot", props: [{ key: "says", value: "—" }] });
  s.edge("ben-one", "ben", "one", { label: "question" });
  s.edge("one-two", "one", "two", { label: "chat", variant: "chaos" });
  s.edge("two-three", "two", "three", { label: "chat", variant: "chaos" });
  s.edge("one-three", "one", "three", { label: "chat", variant: "chaos" });

  s.step({
    title: "“Let them talk it over”",
    narrative: "The team invents three characters: a researcher, a planner and a writer. They get one shared chat and may all talk to each other. **Nobody leads.**",
    insight: "It looks like a small company. But job titles don't make a plan.",
    code: "ask",
    active: ["one", "two", "three"],
    packet: { edge: "ben-one", label: "which hall?" },
    traffic: [
      { edge: "one-two", label: "hello B!", delay: 0.4 },
      { edge: "one-three", label: "hello C!", delay: 0.5 },
    ],
  });

  s.prop("one", "says", "“great idea!”", "warning").prop("two", "says", "“I agree!”", "warning").prop("three", "says", "“well said!”", "warning");
  s.metric("messages", "46", { tone: "danger", bar: 0.9 });
  s.step({
    title: "Very polite, no result",
    narrative: "*“Great idea!” “I agree!” “Shall we start?”* After 46 messages nobody has opened a website. And each message is read **again by all three**.",
    insight: "Every new message makes everybody's next step more expensive.",
    code: "brief",
    active: ["one", "two", "three"],
    packet: { edge: "one-two", label: "great idea!", tone: "warning" },
    traffic: [
      { edge: "two-three", label: "I agree!", tone: "warning", delay: 0.3 },
      { edge: "one-three", label: "well said!", tone: "warning", reverse: true, delay: 0.6 },
    ],
  });

  s.prop("one", "says", "€450 (a guess)", "danger").prop("two", "says", "€450", "danger").prop("three", "says", "€450, sure!", "danger");
  s.mem("source", "Agent A guessed it", "error");
  s.step({
    title: "A guess becomes a fact",
    narrative: "Agent A guesses: *“about €450”*. B repeats it. C writes *“€450, confirmed by two colleagues.”* No one ever looked it up.",
    insight: "Copies of the same model make the same mistakes. Three times *yes* isn't three proofs.",
    active: ["one", "two", "three"],
    packet: { edge: "one-two", label: "about €450?", tone: "danger" },
    traffic: [{ edge: "two-three", label: "€450!", tone: "danger", delay: 0.6 }],
  });

  s.mem("last word", "B waits for C, C waits for A, A waits for B", "error");
  s.step({
    title: "Everybody waits for somebody",
    narrative: "Who writes the answer? B waits for C, C for A, and A for B. The run ends only because the **money limit** is reached.",
    insight: "If nobody is the last one, nobody ever is.",
    code: "ask",
    active: ["one", "two", "three"],
    packet: { edge: "two-three", label: "your turn", tone: "warning" },
    traffic: [{ edge: "one-three", label: "your turn", tone: "warning", reverse: true, delay: 0.5 }],
  });

  s.prop("ben", "waits", "25 min", "danger").metric("tokens", "1,900,000", { tone: "danger", bar: 1 });
  s.step({
    title: "Where was the mistake?",
    narrative: "Ben gets a wrong price after 25 minutes. The developers read 90 messages and still can't say **which step** went wrong.",
    insight: "There were no steps. That's the problem.",
    code: "chain",
    active: ["ben"],
    packet: { edge: "ben-one", label: "€450?", tone: "danger", reverse: true },
  });
  return s.steps;
}

export const agentTeams: PatternDefinition = {
  ...lessonInfo("agentTeams"),
  intent: "Split a large task into parts that don't need each other, give each to its own helper, and let one agent or plain code put the results together.",
  controls: [
    {
      type: "select",
      key: "shape",
      label: "Who leads",
      options: [
        { value: "team", label: "An agent", icon: "bot" },
        { value: "chain", label: "Plain code", icon: "workflow" },
      ],
    },
    { type: "toggle", key: "vague", label: "A lazy task", icon: "bug" },
    { type: "toggle", key: "fail", label: "One finds nothing", icon: "unplug" },
  ],
  defaultConfig: { shape: "team", vague: false, fail: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like planning a wedding: one person leads, and each helper looks into one thing.",
    ideas: [
      { name: "Workflow", what: "You know the steps, so your program runs them in order and asks the model inside some of them. Cheap, and easy to test.", on: ["chain"] },
      { name: "Lead and helpers", what: "The **lead** splits the task and puts the results together. The helpers work at the same time and don't talk to each other.", on: ["ask", "split", "parallel", "join"] },
      { name: "A clear task", what: "A helper knows only what you write: the goal, the limits and the form of the answer.", on: ["brief", "vague"] },
      { name: "Own context", what: "Each helper reads a lot but sends back only a short result. So the lead isn't buried in text.", on: ["report", "fail"] },
      { name: "The price", what: "Faster, but several models reading use several times more tokens. Take a team only for parts that don't need each other.", on: ["cost"] },
    ],
  },
  anti: { title: "Everybody talks to everybody", build: buildAnti },
  guide: {
    useWhen: [
      "The parts are **really separate**: three products, ten files, twenty companies.",
      "One agent would have to read so much that its context gets full and it loses track.",
      "Somebody should check the work with **fresh eyes**, without having seen the way there.",
    ],
    avoidWhen: [
      "One agent with good tools can do it. Try that first; it's easier to build and to repair.",
      "The parts depend on each other, like two people who write the same function at the same time.",
      "You already know the steps. Then write a **workflow** in plain code and call the model only where it helps.",
    ],
    related: [
      { id: "aiAgents", note: "How one agent works. Start there." },
      { id: "contextEngineering", note: "Why a clean desk for each part helps so much." },
      { id: "threadPool", note: "The same idea with threads: several workers, one queue." },
      { id: "saga", note: "What to do when step 4 fails and steps 1 to 3 are already done." },
    ],
  },
  interview: {
    pitch:
      "First I ask if it needs an agent at all. If I can draw the steps, I write a **workflow** in code and call the model inside it. If the way depends on what is found, I use one agent. Only when the parts are independent and need a lot of reading do I take a **team**: a lead agent splits the task, gives each helper a clear goal and an answer format, they work in parallel with their own context, and only short results come back. One agent writes the answer, and a separate check looks at it. It's faster, but it often costs several times more tokens.",
    followUps: [
      {
        level: "beginner",
        q: "What's the difference between a workflow and an agent?",
        a: "In a **workflow**, your code decides what comes next, and the model does single steps. In an **agent**, the model decides itself which tool to use next and when it's done. A workflow is like a recipe. An agent is like a cook who looks into the fridge first.",
      },
      {
        level: "beginner",
        q: "Why not simply use ten agents? More is better?",
        a: "Each one has to read, and each result has to be checked and joined. If the parts aren't separate, they wait for each other or do things twice. More agents help only when there's more work that can be done side by side.",
      },
      {
        level: "experienced",
        q: "Which shapes of workflow do you know?",
        a: "A **chain**: the result of one step goes to the next. A **router**: a first step sorts the request and sends it to the right place. **Parallel**: several calls at once, then join. A **lead with helpers**: the parts are decided while running. And **write and check**: one writes, one criticises, until it's good enough or the tries are used up.",
      },
      {
        level: "experienced",
        q: "What must be in the task for a helper?",
        a: "The goal and why it matters, what exactly to find, which tools and sources it may use, how to answer, and when to stop. The helper doesn't see the chat with the user. I read the task as if I were new in the company: could I do it?",
      },
      {
        level: "senior",
        q: "How do you find a mistake in a team of agents?",
        a: "I need a **trace**: every task, every tool call and every result, with a parent, so I can see the tree. Then I check from the top: was the split right, was the task clear, did the helper find the right thing, did the lead join it well? Each of these gets its own tests. Without a trace, you only see a wrong answer.",
      },
      {
        level: "senior",
        q: "Agents of two companies should work together. What now?",
        a: "Then I can't share memory or code, so I need a contract. **A2A** is an open standard for that: an agent describes itself in an *Agent Card*, takes on *tasks* with a state, and gives back results. **MCP** is for the other case, an agent that uses tools. Across companies I treat every answer as text from outside, with login, limits and checks.",
      },
    ],
    tradeoffs: [
      "A team is faster and keeps each part clean, but it reads several times more tokens.",
      "A workflow is cheap and easy to test, but it can't handle a case nobody thought of.",
      "A checker finds mistakes and adds one more round. Without something real to check against, it only adds an opinion.",
    ],
    numbers: [
      "3 helpers × 40,000 + 20,000 for the lead and the check = 140,000 tokens",
      "One after the other: 3 + 3 + 3 = 9 minutes. Side by side: 3 minutes plus 1 for joining",
    ],
  },
  refactor: [
    {
      title: "Stop the group chat",
      narrative: "The helpers don't talk to each other any more. If they need to, the task was split in the wrong place.",
      insight: "No more *“great idea!”*, and no guess that turns into a fact on its way round.",
      code: "split",
      cut: ["one-two", "two-three", "one-three", "ben-one"],
    },
    {
      title: "Put one in charge",
      narrative: "A lead agent talks to Ben, makes the plan and writes the answer.",
      insight: "Fixes the waiting: there's one who starts, and one who ends.",
      code: "brief",
      add: ["lead"],
      wire: ["ben-lead", "lead-one", "lead-two", "lead-three"],
    },
    {
      title: "Add a check with fresh eyes",
      narrative: "It gets the draft and the links, not the long way there.",
      insight: "Fixes the invented price: somebody opens the page and looks.",
      code: "check",
      add: ["checker"],
      wire: ["lead-checker"],
    },
  ],
};
