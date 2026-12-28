import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const hang = readBool(config, "hang");
  const crash = readBool(config, "crash");
  const stuck = readBool(config, "stuck");
  const s = new Scene();

  s.infra("nora", 0, 0, { caption: "bookkeeper", title: "Nora", icon: "user", props: [{ key: "asleep", value: "yes" }] });
  s.infra("harness", 0, 0, { caption: "plain code, runs the loop", title: "Harness", icon: "cpu", props: [{ key: "round", value: "0 of 200" }, { key: "spent", value: "€0 of €5" }] });
  s.infra("llm", 0, 0, { caption: "only says what it wants", title: "Language model", icon: "brain", props: [{ key: "wants", value: "—" }] });
  s.infra("gate", 0, 0, { caption: "allowed? ask first?", title: "Permission check", icon: "shield", props: [{ key: "rule", value: "—" }] });
  s.infra("tools", 0, 0, { caption: "read, compare, pay", title: "Tools", icon: "tool", props: [{ key: "last call", value: "—" }] });
  s.infra("bank", 0, 0, { caption: "the real thing", title: "Invoice system", icon: "database", props: [{ key: "open invoices", value: "40" }] });
  s.infra("save", 0, 0, { caption: "saved after each step", title: "Checkpoints", icon: "disk", props: [{ key: "done", value: "0 of 40" }] });
  s.edge("nora-harness", "nora", "harness", { label: "task" });
  s.edge("harness-llm", "harness", "llm", { label: "context" });
  s.edge("harness-gate", "harness", "gate", { label: "each wish" });
  s.edge("gate-tools", "gate", "tools", { label: "if allowed" });
  s.edge("tools-bank", "tools", "bank");
  s.edge("harness-save", "harness", "save", { label: "after each step" });

  s.mem("task", "check 40 invoices, pay the ones that are right", "ref").mem("limits", "200 rounds, €5, until 6:00", "value");
  s.step({
    title: "An engine isn't a car",
    narrative: "It's 22:00. Nora starts an agent: *“Check the 40 invoices and prepare the payments.”* Then Nora goes to bed. The model is only the **engine**. The **harness** is the rest of the car: steering, brakes, seat belt.",
    insight: "The harness is ordinary code that you can read and test. Two teams with the same model get very different agents, because of this part.",
    code: "start",
    active: ["nora", "harness"],
    packet: { edge: "nora-harness", label: "40 invoices" },
  });

  s.prop("harness", "round", "1 of 200", "accent").mem("on the desk", "task, rules, 6 tools, invoice 1", "new");
  s.step({
    title: "Each round starts with a clean desk",
    narrative: "The model remembers nothing between two calls. So in every round, the harness puts together what it needs: the task, the rules, the tools, what's done so far, and the next invoice.",
    insight: "This is context engineering, now in a loop. Old tool results get thrown out before the desk is full.",
    code: "context",
    active: ["harness", "llm"],
    packet: { edge: "harness-llm", label: "task + invoice 1" },
  });

  s.prop("llm", "wants", "find_order(118)", "accent");
  s.step({
    title: "The model makes a wish",
    narrative: "The model answers: *“I'd like to look up order 118.”* It can't do that itself. It only writes down **which tool** it wants, and with what.",
    insight: "The loop is always the same: context → wish → do it → result → again. The model decides, the harness acts.",
    code: "ask",
    active: ["llm", "harness"],
    packet: { edge: "harness-llm", label: "find_order(118)", reverse: true },
  });

  s.prop("gate", "rule", "reading: allowed", "success").prop("tools", "last call", "find_order(118)");
  s.step({
    title: "Allowed? Then do it",
    narrative: "Every wish passes the same check. **Reading** is always allowed. **Paying** needs a yes from Nora. **Deleting** isn't possible at all.",
    insight: "The rules are in code, not in the prompt. A prompt is a request; this is a door.",
    code: "permit",
    active: ["harness", "gate", "tools", "bank"],
    packet: { edge: "harness-gate", label: "find_order(118)" },
    traffic: [
      { edge: "gate-tools", label: "allowed", tone: "success", delay: 0.4 },
      { edge: "tools-bank", label: "order 118", delay: 0.75 },
    ],
  });

  if (hang) {
    s.prop("tools", "last call", "no answer, 30 s", "danger");
    s.step({
      title: "The tool doesn't answer",
      narrative: "The invoice system hangs. After **30 seconds**, the harness stops waiting. It tries again after 1 second, then after 2. The second try works.",
      insight: "Reading may be repeated freely. A payment may not, unless it carries a number that makes a second one harmless.",
      code: "retry",
      active: ["harness", "tools", "bank"],
      packet: { edge: "tools-bank", label: "no answer", tone: "danger" },
      traffic: [{ edge: "tools-bank", label: "again: ok", tone: "success", delay: 0.75 }],
    });
  }

  s.prop("tools", "last call", "order 118: €240", "success").prop("save", "done", "1 of 40", "success").mem("checkpoint", "invoice 1: right, prepared", "new");
  s.step({
    title: "Save after every step",
    narrative: "The result goes back to the model: *“Order 118 is €240, and so is the invoice.”* And the harness **writes down** what's done: invoice 1 is checked.",
    insight: "It's like saving in a game. Without it, a mistake at invoice 39 costs you the whole night.",
    code: "save",
    active: ["tools", "harness", "save"],
    packet: { edge: "gate-tools", label: "€240", tone: "success", reverse: true },
    traffic: [
      { edge: "harness-gate", label: "€240", tone: "success", reverse: true, delay: 0.35 },
      { edge: "harness-save", label: "1 done", delay: 0.75 },
    ],
  });

  if (crash) {
    s.prop("harness", "round", "stopped at 52", "danger").prop("save", "done", "17 of 40", "warning").mem("checkpoint", "invoices 1–17 done, 18 in work", "ref");
    s.step({
      title: "2:10 at night: the server restarts",
      narrative: "Everything in memory is gone. A new harness starts, reads the last checkpoint and goes on with **invoice 18**. It doesn't start again at 1.",
      insight: "Invoice 18 may run twice, so each payment has its own fixed number, such as *pay-18*. The invoice system ignores a second one.",
      code: "resume",
      active: ["save", "harness"],
      packet: { edge: "harness-save", label: "go on at 18", tone: "warning", reverse: true },
    });
  }

  if (stuck) {
    s.prop("llm", "wants", "find_order(200), again", "danger").prop("harness", "round", "61 of 200", "warning");
    s.step({
      title: "The same call, three times",
      narrative: "Order 200 doesn't exist. The model asks for it again, and **again**. The harness notices three equal calls. It writes: *“This doesn't work. Note it down and take the next invoice.”*",
      insight: "Models can walk in a circle and not notice. Counting is easy for code, so let code do it.",
      code: "loop",
      active: ["harness", "llm"],
      packet: { edge: "harness-llm", label: "find_order(200)", tone: "danger", reverse: true },
      traffic: [{ edge: "harness-llm", label: "take the next one", tone: "warning", delay: 0.75 }],
    });
  }

  s.prop("harness", "round", "118 of 200", "accent").prop("harness", "spent", "€2.10 of €5").prop("save", "done", "40 of 40", "success");
  s.prop("gate", "rule", "paying: ask Nora", "warning").prop("llm", "wants", "pay(37 invoices)", "warning").mem("checkpoint", "waiting for Nora, since 2:40", "ref");
  s.step({
    title: "Stop and ask a person",
    narrative: "At 2:40 everything is checked. The model wants to **pay 37 invoices**. That needs a yes. So the harness saves where it is and **switches off**. Nora sleeps, and nothing runs.",
    insight: "Waiting costs nothing, because the state is on disk and not in a running program. It could wait for a week.",
    code: "pause",
    active: ["harness", "gate", "save"],
    packet: { edge: "harness-gate", label: "pay 37?", tone: "warning" },
    traffic: [{ edge: "harness-save", label: "waiting", delay: 0.7 }],
  });

  s.prop("nora", "asleep", "no, 7:30", "success").prop("bank", "open invoices", "3", "success").prop("gate", "rule", "Nora said yes", "success").prop("tools", "last call", "pay: 37 done", "success");
  s.metric("invoices", "37 paid, 3 for Nora", { tone: "success", bar: 0.93 });
  s.step({
    title: "A yes in the morning",
    narrative: "At 7:30 Nora reads a short list: *37 are right, 3 don't fit*. Nora says **yes** to the 37, and looks at the three. The agent goes on where it stopped.",
    insight: "Done means: a check in code says so. *“I'm finished!”* from the model isn't enough. Here, 40 of 40 must have a result.",
    code: "done",
    active: ["nora", "harness", "gate", "tools", "bank"],
    packet: { edge: "nora-harness", label: "yes, pay 37", tone: "success" },
    traffic: [
      { edge: "harness-gate", label: "yes", tone: "success", delay: 0.4 },
      { edge: "gate-tools", label: "pay", tone: "success", delay: 0.6 },
      { edge: "tools-bank", label: "37 paid", tone: "success", delay: 0.8 },
    ],
  });

  s.mem("diary", "118 rounds, 131 tool calls, €2.10", "new");
  s.step({
    title: "Read what it did at night",
    narrative: "The harness kept a diary: each round, each wish, each result, with time and price. For invoice 23, Nora can see **why** it was rejected.",
    insight: "This is a **trace**. When an agent does something strange, it's the first thing you open.",
    code: "trace",
    active: ["harness", "nora"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("nora", 0, 0, { caption: "bookkeeper", title: "Nora", icon: "user", props: [{ key: "asleep", value: "yes" }] });
  s.infra("script", 0, 0, { caption: "while true: ask the model", title: "Little script", icon: "code", props: [{ key: "round", value: "0" }] });
  s.infra("llm", 0, 0, { caption: "decides everything", title: "Language model", icon: "brain", props: [{ key: "wants", value: "—" }] });
  s.infra("bank", 0, 0, { caption: "the real thing", title: "Invoice system", icon: "database", props: [{ key: "paid twice", value: "0" }] });
  s.edge("nora-script", "nora", "script", { label: "task" });
  s.edge("script-llm", "script", "llm", { label: "everything so far" });
  s.edge("script-bank", "script", "bank", { label: "does what it says", variant: "chaos" });

  s.step({
    title: "Thirty lines are enough?",
    narrative: "Ask the model, do what it says, repeat. In the demo with three invoices, it's **wonderful**.",
    insight: "The loop really is this small. What's missing is everything for the day when something goes wrong.",
    code: "start",
    active: ["nora", "script", "llm"],
    packet: { edge: "nora-script", label: "40 invoices" },
    traffic: [{ edge: "script-llm", label: "go!", delay: 0.7 }],
  });

  s.prop("script", "round", "430", "danger").prop("llm", "wants", "find_order(200)", "danger");
  s.metric("spent", "€63", { tone: "danger", bar: 0.9 });
  s.step({
    title: "It walks in a circle",
    narrative: "Order 200 doesn't exist. The model asks for it **400 times**. No limit, no brake. Each round is more expensive than the last, because the text gets longer.",
    insight: "Nobody told the script when enough is enough.",
    code: "loop",
    active: ["script", "llm", "bank"],
    packet: { edge: "script-llm", label: "order 200?", tone: "danger", reverse: true },
    traffic: [{ edge: "script-bank", label: "not found", tone: "danger", reverse: true, delay: 0.5 }],
  });

  s.prop("llm", "wants", "pay(€9,400)", "danger");
  s.mem("asked Nora", "no", "error");
  s.step({
    title: "It pays without asking",
    narrative: "One invoice says €9,400 instead of €940. The model reads over it and writes *“pay”*. The script **does what it's told**.",
    insight: "Between the wish and the deed, there's nothing.",
    code: "permit",
    active: ["llm", "script", "bank"],
    packet: { edge: "script-bank", label: "pay €9,400", tone: "danger" },
  });

  s.prop("script", "round", "0, started again", "danger").prop("bank", "paid twice", "17", "danger");
  s.step({
    title: "Restart: once more from the start",
    narrative: "At 2:10 the server restarts. The script knows nothing about the first 17 invoices and **pays them again**.",
    insight: "All it knew was in memory. And memory is empty after a restart.",
    code: "save",
    active: ["script", "bank"],
    packet: { edge: "script-bank", label: "pay 1 … 17", tone: "danger" },
  });

  s.prop("nora", "asleep", "no more", "danger");
  s.step({
    title: "“What happened last night?”",
    narrative: "The screen says *“All done!”* The bank says something else. There's no diary, so nobody can find out **what** was paid and **why**.",
    insight: "A model that says it's finished is only a sentence.",
    code: "trace",
    active: ["nora", "script"],
    packet: { edge: "nora-script", label: "“all done!”", tone: "danger", reverse: true },
  });
  return s.steps;
}

export const agentHarness: PatternDefinition = {
  ...lessonInfo("agentHarness"),
  intent: "Put ordinary code around the model that runs the loop, checks every action, saves progress, sets limits and knows when to stop.",
  controls: [
    { type: "toggle", key: "hang", label: "A tool hangs", icon: "timer" },
    { type: "toggle", key: "crash", label: "Restart at night", icon: "power" },
    { type: "toggle", key: "stuck", label: "Going in circles", icon: "reset" },
  ],
  defaultConfig: { hang: false, crash: false, stuck: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like the car around an engine: power alone isn't enough, you also need brakes and a fuel gauge.",
    ideas: [
      { name: "Harness", what: "The ordinary program around the model. The model only says what it wants. The harness decides, and does it.", on: ["start", "context", "ask"] },
      { name: "Permission", what: "Before each action: is it allowed, forbidden, or must a person agree? The work can wait for the yes, even overnight.", on: ["permit", "pause", "done"] },
      { name: "Checkpoint", what: "Progress is saved after each step. After a crash, the agent goes on from there and doesn't start again.", on: ["save", "resume"] },
      { name: "Limits", what: "A maximum for rounds, time and money, and a stop when the same call comes again and again.", on: ["loop", "retry"] },
      { name: "Trace", what: "A diary of each step: what the model saw, wanted and got. Without it, you can't explain a mistake.", on: ["trace"] },
    ],
  },
  anti: { title: "A while loop and hope", build: buildAnti },
  guide: {
    useWhen: [
      "An agent works **longer than a minute**, or nobody is watching.",
      "It can change something real: files, orders, money, messages.",
      "The demo works well, and now it should run every day.",
    ],
    avoidWhen: [
      "One question, one answer. That needs a timeout and a retry, not a harness.",
      "A ready-made one fits. Agent frameworks and hosted agents bring loop, saving and traces with them. Learn the parts, then choose.",
      "Don't build in clever tricks for today's weak points. The next model may not need them. Keep it small and easy to change.",
    ],
    related: [
      { id: "aiAgents", note: "The loop itself, seen from the agent." },
      { id: "agentSafety", note: "The permission check in detail." },
      { id: "retry", note: "How long to wait before trying again." },
      { id: "idempotency", note: "Why paying *pay-18* twice does no harm." },
    ],
  },
  interview: {
    pitch:
      "The model only proposes. The **harness** is the code around it that runs the loop: it builds the context for each round, checks each tool call against permissions, runs it with a timeout and safe retries, saves a **checkpoint**, and writes a trace. It has hard limits for rounds, time and money, notices when the agent repeats itself, and can pause for a person's yes without keeping a program running. And it decides with a check, not with the model's word, that the work is done.",
    followUps: [
      {
        level: "beginner",
        q: "What's the difference between the agent, the model and the harness?",
        a: "The **model** reads text and writes text. The **harness** is the program that sends it the text, does what it asks for, and sets the limits. Both together, with a goal, are the **agent**.",
      },
      {
        level: "beginner",
        q: "Why does an agent need a limit for rounds?",
        a: "Because it can go in circles, and each round costs money. A good limit is somewhat above what a normal run needs. When it's reached, the agent shouldn't just die. It should save its work and say what's still open.",
      },
      {
        level: "experienced",
        q: "How does an agent go on after a crash?",
        a: "After each step I save the messages, what's done, and what's about to happen. A new process loads the last checkpoint and goes on. The step in the middle may run twice, so every action that changes something carries a fixed number, and the other side ignores a second one.",
      },
      {
        level: "experienced",
        q: "How do you build “ask a person first”?",
        a: "Before the action, I save the state and the exact wish, for example *pay 37 invoices, €12,480*, and end the process. The person sees the real values, not a summary from the model. With the yes, the run is loaded again. Some frameworks run the paused step **again from its start**, so nothing before the pause may have side effects.",
      },
      {
        level: "senior",
        q: "Build it yourself or take a framework?",
        a: "For a first version, I write the loop myself. It's short, and I learn where it hurts. For saving, pausing and running for days, I take something ready: an agent framework or a general engine for long workflows. I check three things: can I see the exact prompt, can I leave it again, and does it get in the way of new model features?",
      },
      {
        level: "senior",
        q: "A task takes several hours and doesn't fit into one context. How do you do it?",
        a: "The state must live outside the model. The agent keeps a plan and a progress file, works on one small part at a time, tests it and saves it. A new context starts by reading these files, like a colleague who takes over the shift. I'd rather start fresh from good notes than drag along a summary of a summary.",
      },
    ],
    tradeoffs: [
      "Many questions to a person make it safe and annoying. After the tenth, people click yes without reading. Ask rarely, and only for what matters.",
      "Tight limits save money and stop good runs too early. Look at real runs, then set them.",
      "Everything the harness does for the model is code you must maintain. Remove what a newer model no longer needs.",
    ],
    numbers: [
      "40 invoices × about 3 rounds = 120 rounds. Limit: 200",
      "An agent that's right 99% of the time in each step gets 100 steps right in a row only 37% of the time",
    ],
  },
  refactor: [
    {
      title: "Turn the script into a harness",
      narrative: "The loop gets limits: 200 rounds, €5, until 6:00. And it notices when the same call comes three times.",
      insight: "Fixes the circle: after three tries, it goes on to the next invoice.",
      code: "loop",
      cut: ["script-llm", "nora-script", "script-bank", "script"],
      add: ["harness"],
      wire: ["nora-harness", "harness-llm"],
    },
    {
      title: "Put a check before every action",
      narrative: "Reading is free, paying needs a yes, deleting isn't possible.",
      insight: "Fixes the €9,400: Nora sees the amount before it's paid.",
      code: "permit",
      add: ["gate", "tools"],
      wire: ["harness-gate", "gate-tools", "tools-bank"],
    },
    {
      title: "Save after each step",
      narrative: "A small note on disk says what's done and what comes next.",
      insight: "Fixes the double payments: after a restart, it goes on at 18.",
      code: "save",
      add: ["save"],
      wire: ["harness-save"],
    },
  ],
};
