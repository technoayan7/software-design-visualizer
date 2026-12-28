import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const wrong = readBool(config, "wrong");
  const missing = readBool(config, "missing");
  const slow = readBool(config, "slow");
  const s = new Scene();

  s.infra("omar", 0, 0, { caption: "customer", title: "Omar", icon: "user", props: [{ key: "wants", value: "2 large pizzas" }] });
  s.infra("app", 0, 0, { caption: "your program", title: "Order helper", icon: "bot", props: [{ key: "order", value: "none yet" }] });
  s.infra("llm", 0, 0, { caption: "fills in the form", title: "Language model", icon: "brain", props: [{ key: "gives back", value: "—" }] });
  s.infra("check", 0, 0, { caption: "plain code", title: "Checker", icon: "shield", props: [{ key: "found", value: "—" }] });
  s.infra("kitchen", 0, 0, { caption: "tool · acts", title: "Kitchen system", icon: "factory", status: "up", props: [{ key: "orders", value: "0" }] });
  s.edge("omar-app", "omar", "app", { label: "chat" });
  s.edge("app-llm", "app", "llm", { label: "text + form" });
  s.edge("app-check", "app", "check", { label: "is this right?" });
  s.edge("app-kitchen", "app", "kitchen", { label: "place_order" });

  s.mem("message", missing ? "“2 large veg pizzas, no onions”" : "“2 large veg pizzas to 12 Park Street, no onions”", "ref");
  s.step({
    title: "A sentence is not an order",
    narrative: `Omar writes: *“2 large veg pizzas${missing ? "" : " to 12 Park Street"}, no onions.”* You understand that at once. The kitchen's computer doesn't: it needs a **size**, a **number** and an **address**.`,
    insight: "People write sentences, programs read fields. A language model is a very good translator between the two.",
    code: "ask",
    active: ["omar", "app"],
    packet: { edge: "omar-app", label: "2 large veg …" },
  });

  s.mem("the form", "dish, size (small or large), qty (whole number), address, note", "new");
  s.step({
    title: "Hand the model a form",
    narrative: "The app sends the sentence together with an empty form. It says which fields there are, which **type** each one has, and what it means. Such a form is called a **schema**.",
    insight: "The form has a name too: `place_order`. A tool is nothing more than a name, a description and a form.",
    code: "schema",
    active: ["app", "llm"],
    packet: { edge: "app-llm", label: "text + form" },
  });

  const qty = wrong ? "22" : "2";
  s.prop("llm", "gives back", "a filled form", "accent");
  s.mem("place_order", `large, qty ${qty}, ${missing ? "address: empty" : "12 Park Street"}`, wrong || missing ? "error" : "new");
  s.step({
    title: "The model fills it in",
    narrative: `Back comes no nice sentence, but **data**: size *large*, quantity *${qty}*, ${missing ? "and an **empty** address, because Omar never gave one" : "address *12 Park Street*"}. The model only **asks** for the tool. Nothing has happened yet.`,
    insight: "Most providers can force the answer into the shape of your form. Then a missing bracket or an invented field can't happen.",
    code: "fill",
    active: ["app", "llm"],
    packet: { edge: "app-llm", label: "place_order {…}", tone: wrong || missing ? "warning" : "accent", reverse: true },
  });

  if (wrong) {
    s.prop("check", "found", "qty 22: too many", "danger");
    s.mem("error", "“qty must be 1 to 10. The customer wrote 2.”", "error");
    s.step({
      title: "Right shape, wrong number",
      narrative: "22 is a perfect whole number, so it fits the form. But the shop's own rule says **10 at most**. The checker stops it, and the app sends the reason back to the model.",
      insight: "A form checks the *shape*, never the *truth*. For the truth you need your own rules.",
      code: "check",
      active: ["app", "check", "llm"],
      packet: { edge: "app-check", label: "qty 22?", tone: "warning" },
      traffic: [
        { edge: "app-check", label: "10 at most", tone: "danger", reverse: true, delay: 0.5 },
        { edge: "app-llm", label: "qty must be 1–10", tone: "danger", delay: 1 },
      ],
    });
    s.prop("check", "found", "all fine", "success");
    s.mem("place_order", missing ? "large, qty 2, address: empty" : "large, qty 2, 12 Park Street", "new").free("error");
    s.step({
      title: "The model corrects itself",
      narrative: "It reads the error, looks at Omar's words again and writes **2**. This time the checker is happy.",
      insight: "Write errors for the model as you would for a colleague: what is wrong, and what would be right. Allow two tries, not twenty.",
      code: "retry",
      active: ["app", "check", "llm"],
      packet: { edge: "app-llm", label: "qty 2", tone: "success", reverse: true },
      traffic: [
        { edge: "app-check", label: "qty 2?", delay: 0.5 },
        { edge: "app-check", label: "fine", tone: "success", reverse: true, delay: 1 },
      ],
    });
  }

  if (missing) {
    s.prop("check", "found", "no address", "warning");
    s.step({
      title: "Ask, don't guess",
      narrative: "The address is empty. The app doesn't let the model make one up. It asks: *“Where should we bring it?”* Omar answers: *“12 Park Street.”*",
      insight: "Allow *empty* in the form, and say so. A model that must fill every field will invent something.",
      code: "missing",
      active: ["omar", "app", "check"],
      packet: { edge: "app-check", label: "address?", tone: "warning", reverse: true },
      traffic: [
        { edge: "omar-app", label: "Where to?", reverse: true, delay: 0.5 },
        { edge: "omar-app", label: "12 Park Street", tone: "success", delay: 1 },
      ],
    });
    s.mem("place_order", "large, qty 2, 12 Park Street", "new");
  }

  if (!wrong) {
    s.prop("check", "found", "all fine", "success");
    s.step({
      title: "Check it like any input",
      narrative: "Plain code looks at the values: is the pizza on the menu, is the number between 1 and 10, do we deliver to this street? **All fine.**",
      insight: "A form checks the *shape*, never the *truth*. Treat what a model writes like text from a stranger.",
      code: "check",
      active: ["app", "check"],
      packet: { edge: "app-check", label: "is this right?" },
      traffic: [{ edge: "app-check", label: "all fine", tone: "success", reverse: true, delay: 0.7 }],
    });
  }

  if (slow) {
    s.patchInfra("kitchen", { status: "busy" }).prop("kitchen", "orders", "1, answer lost", "warning");
    s.mem("order key", "chat-81-order-1", "ref");
    s.step({
      title: "No answer for 5 seconds",
      narrative: "The kitchen saved the order, but its answer got **lost**. After 5 seconds the app stops waiting. Did it work? Nobody knows.",
      insight: "Every tool needs a time limit. Without one, a single slow system freezes the whole chat.",
      code: "timeout",
      active: ["app", "kitchen"],
      packet: { edge: "app-kitchen", label: "order (key …1)" },
      traffic: [{ edge: "app-kitchen", label: "lost", tone: "danger", reverse: true, delay: 0.8 }],
    });
    s.patchInfra("kitchen", { status: "up" });
  }

  s.prop("kitchen", "orders", "1", "success").prop("app", "order", "placed", "success");
  s.mem("result", "order 52, ready in 25 min", "new");
  s.step({
    title: slow ? "Try again, with the same key" : "The app runs the tool",
    narrative: slow
      ? "The app sends the order again with the **same key**. The kitchen says: *I have that one already, it's order 52.* So there are two calls, but only one order."
      : "Now **your code** calls the kitchen system. The model has no key to it and never talks to it. The kitchen answers: *order 52, ready in 25 minutes*.",
    insight: slow
      ? "Anything that buys, sends or pays needs such a key. Models and networks both like to try twice."
      : "This is the most important line of the whole lesson: the model asks, your program acts.",
    code: slow ? "key" : "run",
    active: ["app", "kitchen"],
    packet: { edge: "app-kitchen", label: slow ? "same key …1" : "2 large veg" },
    traffic: [{ edge: "app-kitchen", label: "order 52", tone: "success", reverse: true, delay: 0.7 }],
  });

  s.prop("llm", "gives back", "a sentence", "accent").prop("omar", "wants", "gets 2 pizzas", "success");
  s.step({
    title: "Now words for Omar",
    narrative: "The result goes back to the model, and it writes: *“Done! Two large veg pizzas without onions, in about 25 minutes.”* It didn't guess the time. It **read** it.",
    insight: "Give back only what matters: order 52 and 25 minutes, not 200 fields. The model reads, and you pay for, every word.",
    code: "say",
    active: ["omar", "app", "llm"],
    packet: { edge: "app-llm", label: "52, 25 min" },
    traffic: [
      { edge: "app-llm", label: "Done! …", tone: "success", reverse: true, delay: 0.5 },
      { edge: "omar-app", label: "in 25 minutes", tone: "success", reverse: true, delay: 1 },
    ],
  });

  s.metric("forms filled right", "97 of 100", { tone: "success", bar: 0.97 }).metric("fixed on 2nd try", "2 of 3", { tone: "accent" });
  s.step({
    title: "Count what goes wrong",
    narrative: "The app notes how often a form had to be sent back, and which field was wrong. Last week it was *size*, because people write *“medium”* and the shop has none.",
    insight: "A field that often fails usually has a bad description. Fix the form before you buy a bigger model.",
    code: "count",
    active: ["app", "check"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("omar", 0, 0, { caption: "customer", title: "Omar", icon: "user", props: [{ key: "wants", value: "2 large pizzas" }] });
  s.infra("app", 0, 0, { caption: "cuts text apart", title: "Order helper", icon: "bot", props: [{ key: "order", value: "none yet" }] });
  s.infra("llm", 0, 0, { caption: "writes what it likes", title: "Language model", icon: "brain", props: [{ key: "gives back", value: "—" }] });
  s.infra("kitchen", 0, 0, { caption: "believes everything", title: "Kitchen system", icon: "factory", status: "up", props: [{ key: "orders", value: "0" }] });
  s.edge("omar-app", "omar", "app", { label: "chat" });
  s.edge("app-llm", "app", "llm", { label: "just a prompt", variant: "chaos" });
  s.edge("app-kitchen", "app", "kitchen", { label: "unchecked", variant: "chaos" });

  s.step({
    title: "“Please tell me the order”",
    narrative: "The app asks in plain words: *“What does the customer want?”* It says nothing about the **shape** of the answer.",
    insight: "It works in the first five tries, and that's the trap.",
    code: "ask",
    active: ["omar", "app", "llm"],
    packet: { edge: "omar-app", label: "2 large veg …" },
    traffic: [{ edge: "app-llm", label: "what's the order?", delay: 0.7 }],
  });

  s.prop("llm", "gives back", "a friendly text", "warning");
  s.mem("answer", "“Sure! For 12 Park Street: 2 large veg pizzas …”", "ref");
  s.step({
    title: "A very friendly answer",
    narrative: "The model writes: *“Sure! For 12 Park Street: 2 large veg pizzas, no onions. Yum!”* Nice for people. For a program it's just a pile of letters.",
    insight: "Every answer looks a little different, because nobody asked for a fixed shape.",
    code: "ask",
    active: ["app", "llm"],
    packet: { edge: "app-llm", label: "Sure! For 12 …", tone: "warning", reverse: true },
  });

  s.prop("app", "order", "12 pizzas?!", "danger");
  s.mem("first number", "12", "error");
  s.step({
    title: "The first number wins",
    narrative: "The code takes the **first number** it finds as the quantity. The first number is **12**, from *12 Park Street*.",
    insight: "Reading free text with small tricks works until the words change their order.",
    code: "ask",
    active: ["app"],
  });

  s.prop("kitchen", "orders", "12 large", "danger");
  s.metric("pizzas made", "12 instead of 2", { tone: "danger", bar: 1 });
  s.step({
    title: "Twelve pizzas are baked",
    narrative: "Nobody checks if twelve makes sense. The kitchen system takes the order, and the ovens are full for half an hour.",
    insight: "A strange number should have stopped here. A simple *“10 at most”* would have been enough.",
    code: "check",
    active: ["app", "kitchen"],
    packet: { edge: "app-kitchen", label: "12 large veg", tone: "danger" },
  });

  s.prop("app", "order", "can't read it", "danger");
  s.metric("orders lost", "all of them", { tone: "danger" });
  s.step({
    title: "A new model, a new greeting",
    narrative: "Next month the provider updates the model. It now writes *“Two”* instead of *“2”*. The code finds **no number at all**, and every order fails.",
    insight: "Your program depended on the mood of a text. It should depend on a form.",
    code: "ask",
    active: ["app", "llm"],
    packet: { edge: "app-llm", label: "Two large …", tone: "danger", reverse: true },
  });
  return s.steps;
}

export const toolCalling: PatternDefinition = {
  ...lessonInfo("toolCalling"),
  intent: "Let the model answer in a fixed form instead of free text, check the values with plain code, and let your own program do the action.",
  controls: [
    { type: "toggle", key: "wrong", label: "A wrong number", icon: "bug" },
    { type: "toggle", key: "missing", label: "No address", icon: "search" },
    { type: "toggle", key: "slow", label: "The kitchen is slow", icon: "timer" },
  ],
  defaultConfig: { wrong: false, missing: false, slow: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like a waiter with an order form: guests talk freely, and the kitchen gets something it can read.",
    ideas: [
      { name: "Schema", what: "A form with named fields and their types, such as *size* or *quantity*. The model fills it in and doesn't write free text.", on: ["ask", "schema", "fill"] },
      { name: "Tool call", what: "The model names a tool and fills in its fields. That's only a wish: **your program** does the real action.", on: ["run", "say"] },
      { name: "Right form, wrong value", what: "A schema checks the shape, not the sense. A number can be valid and still be far too high, so check the values too.", on: ["check", "retry", "missing"] },
      { name: "Do it only once", what: "A tool may not answer. Set a time limit, and send the same **idempotency key** when you try again, so nothing is ordered twice.", on: ["timeout", "key"] },
    ],
  },
  anti: { title: "Read the answer with tricks", build: buildAnti },
  guide: {
    useWhen: [
      "A **program** reads the answer: it saves it, sorts by it, or calls another system with it.",
      "You want to pull facts out of text: orders from chats, amounts from invoices, names from mails.",
      "The model needs live facts or should **do** something. Then the form belongs to a tool.",
    ],
    avoidWhen: [
      "Only a person reads the answer. Free text is nicer, and forms make it stiff.",
      "The form has 40 fields and five levels. Split it: two small forms are filled in better than one big one.",
      "A normal web form would do. If people can pick the size from a list, no model is needed.",
    ],
    related: [
      { id: "aiAgents", note: "The same tool call, in a loop: the model picks the next tool after each result." },
      { id: "mcp", note: "A standard way to offer many tools to any AI app." },
      { id: "idempotency", note: "How the same key makes a repeated order harmless." },
    ],
  },
  interview: {
    pitch:
      "With **structured output** I give the model a schema, and it answers with data in that shape instead of free text. **Tool calling** is the same idea for actions: each tool has a name, a description and a schema, and the model answers with the tool it wants and the filled-in fields. The model never runs anything. My code checks the values, calls the real system with a time limit and a key against double orders, and sends the result back, so that the model can write the final answer.",
    followUps: [
      {
        level: "beginner",
        q: "Who runs the tool, the model or my program?",
        a: "Your program. The model only writes something like *call `place_order` with quantity 2*. Your code decides if that's allowed, runs the function, and gives the result back to the model.",
      },
      {
        level: "beginner",
        q: "What is a schema?",
        a: "A description of a form: which fields there are, what type each has, and which are required. JSON Schema is the usual way to write it down. Lists of allowed values, such as *small* or *large*, are worth the most.",
      },
      {
        level: "experienced",
        q: "The answer always fits my schema now. Do I still need checks?",
        a: "Yes. The shape is right, but the values can be wrong: 22 pizzas instead of 2, or a product that doesn't exist. Check against your own data and limits. And look at **why** the model stopped: an answer that was cut off at the length limit may be incomplete.",
      },
      {
        level: "experienced",
        q: "How do you get better tool calls without a bigger model?",
        a: "Better forms. Give each tool one job and a name that says it. Write when to use it, and when not. Use lists of allowed values, keep the number of fields small, and return errors that say how to fix the call. Then look at real calls that went wrong.",
      },
      {
        level: "senior",
        q: "You have 200 tools. What happens, and what do you do?",
        a: "All the descriptions go into every request. That costs tokens, and the model starts to mix up similar tools. I give each task only its own small set, join tools that are always used together, or add one tool that **searches** for the others and loads a description only when it's needed.",
      },
      {
        level: "senior",
        q: "The model asks for three tools at once. Is that a problem?",
        a: "For reading it's great: run them at the same time and give all three results back together. For actions I look closer. Two calls may depend on each other or change the same thing, so those run one after the other. And each one that acts has its own key, because a retry can come at any point.",
      },
    ],
    tradeoffs: [
      "A strict form is easy for programs, but leaves no room for *“by the way, my doorbell is broken”*. Add one free field for notes.",
      "More tools let the model do more, but every description costs tokens and makes the choice harder.",
      "Sending an error back often fixes the call, but each round costs time and money. Set a limit.",
    ],
    numbers: [
      "10 tools × 300 tokens each = 3,000 tokens in every single request",
      "97 of 100 right at once, and 2 of the other 3 after one retry = 99 of 100",
    ],
  },
  refactor: [
    {
      title: "Give it a form",
      narrative: "Describe the order as fields with types, and ask for the answer in that shape.",
      insight: "Fixes the friendly text: the street number can't land in the quantity any more.",
      code: "schema",
      cut: ["app-llm"],
      add: ["llm"],
      wire: ["app-llm"],
    },
    {
      title: "Check the values",
      narrative: "Plain code compares the order with the menu and with the shop's limits.",
      insight: "Fixes the twelve pizzas: a strange number stops here, not in the oven.",
      code: "check",
      cut: ["app-kitchen"],
      add: ["check"],
      wire: ["app-check"],
    },
    {
      title: "Your code does the action",
      narrative: "Only a checked order is sent to the kitchen, with a time limit and its own key.",
      insight: "The model asks, your program acts. You can always see and stop what happens.",
      code: "run",
      add: ["kitchen"],
      wire: ["app-kitchen"],
    },
  ],
};
