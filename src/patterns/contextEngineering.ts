import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const lost = readBool(config, "lost");
  const clash = readBool(config, "clash");
  const clock = readBool(config, "clock");
  const s = new Scene();

  s.infra("tara", 0, 0, { caption: "customer", title: "Tara", icon: "user", props: [{ key: "question", value: "30 tokens" }] });
  s.infra("rules", 0, 0, { caption: "never changes", title: "House rules", icon: "book", props: [{ key: "size", value: "600 tokens" }] });
  s.infra("docs", 0, 0, { caption: "company pages", title: "Handbook", icon: "doc", props: [{ key: "size", value: "90,000 tokens" }] });
  s.infra("history", 0, 0, { caption: "84 messages", title: "The chat so far", icon: "message", props: [{ key: "size", value: "21,000 tokens" }] });
  s.infra("orders", 0, 0, { caption: "tool · reads", title: "Order system", icon: "database", props: [{ key: "answer", value: "12,000 tokens" }] });
  s.infra("app", 0, 0, { caption: "packs the desk", title: "Context builder", icon: "layers", props: [{ key: "on the desk", value: "0 of 6,000" }] });
  s.infra("llm", 0, 0, { caption: "sees only the desk", title: "Language model", icon: "brain", props: [{ key: "reads", value: "—" }] });
  s.edge("rules-app", "rules", "app");
  s.edge("docs-app", "docs", "app", { label: "a few pages" });
  s.edge("history-app", "history", "app", { label: "shortened" });
  s.edge("orders-app", "orders", "app", { label: "4 fields" });
  s.edge("tara-app", "tara", "app", { label: "question" });
  s.edge("app-llm", "app", "llm", { label: "one tidy desk" });

  s.metric("on the desk", "0 of 6,000", { tone: "accent", bar: 0 });
  s.mem("everything we have", "123,630 tokens", "ref").mem("our limit", "6,000 tokens per question", "value");
  s.step({
    title: "The model sees only its desk",
    narrative: "Tara asks a bike shop: *“Where is my bike, and can I still change the colour?”* The model knows nothing about her. It sees only what your app lays on its **desk**: the context window.",
    insight: "**Context engineering** means choosing what goes on that desk. Everything together would be 123,630 tokens. Most of it doesn't help.",
    code: "desk",
    active: ["tara", "app"],
    packet: { edge: "tara-app", label: "where's my bike?" },
  });

  s.prop("app", "on the desk", "600 of 6,000").metric("on the desk", "600 of 6,000", { tone: "accent", bar: 0.1 });
  if (clock) s.mem("first line", "“It is 14:32:07”", "error");
  s.step({
    title: clock ? "A clock in the first line" : "First, what never changes",
    narrative: clock
      ? "The house rules go first. Somebody also wrote the **exact time** into the first line: *“It is 14:32:07.”* It looks harmless. Remember it for later."
      : "The house rules go first: who the assistant is, how it talks, what it may promise. They are **the same for every customer**.",
    insight: "The order matters. What stays the same goes to the front, and what changes goes to the end. You'll see why in a minute.",
    code: "rules",
    active: ["rules", "app"],
    packet: { edge: "rules-app", label: "600 tokens", tone: clock ? "warning" : "accent" },
  });

  s.prop("app", "on the desk", "1,500 of 6,000").metric("on the desk", "1,500 of 6,000", { tone: "accent", bar: 0.25 });
  s.mem("pages picked", clash ? "colour rules 2025 and 2027" : "2 of 180: colour change, delivery", clash ? "error" : "new");
  s.step({
    title: "Only the pages that help",
    narrative: `The handbook has 180 pages. The app searches it and takes the **two** that fit: ${clash ? "but both are about changing the colour, one from 2025 and one from 2027" : "*changing the colour* and *delivery*"}. That's 900 tokens instead of 90,000.`,
    insight: "This is RAG, seen from the desk. More pages aren't safer: a page that nearly fits pulls the answer in the wrong direction.",
    code: "fetch",
    active: ["docs", "app"],
    packet: { edge: "docs-app", label: "2 pages, 900", tone: clash ? "warning" : "accent" },
  });

  if (clash) {
    s.mem("pages picked", "colour rules 2027 only", "new");
    s.prop("app", "on the desk", "1,050 of 6,000").metric("on the desk", "1,050 of 6,000", { tone: "accent", bar: 0.18 });
    s.step({
      title: "Two pages that disagree",
      narrative: "The old page says *“7 days to change the colour”*, the new one says *“until painting starts”*. The model would pick one, or mix them. The app looks at the **date** and throws the old one away.",
      insight: "The model can't know which page is right. Give every page a date and an owner, and let code decide.",
      code: "clash",
      active: ["docs", "app"],
      packet: { edge: "docs-app", label: "2025: too old", tone: "danger", reverse: true },
    });
  }

  s.prop("app", "on the desk", clash ? "2,350 of 6,000" : "2,800 of 6,000").metric("on the desk", clash ? "2,350 of 6,000" : "2,800 of 6,000", { tone: "accent", bar: clash ? 0.39 : 0.47 });
  s.mem("summary", lost ? "“Tara ordered a bike and has questions.”" : "“Tara, small frame, blue, order 7731”", lost ? "error" : "new");
  s.step({
    title: "Shorten the long talk",
    narrative: `84 messages are 21,000 tokens. The app keeps the **last six** word for word (900) and turns the rest into a **summary** (400): *${lost ? "“Tara ordered a bike and has questions.”" : "“Tara, small frame, blue, order 7731.”"}*`,
    insight: "This is called **compaction**. It works like minutes of a meeting: decisions and numbers stay, small talk goes.",
    code: "compact",
    active: ["history", "app"],
    packet: { edge: "history-app", label: "21,000 → 1,300", tone: lost ? "warning" : "accent" },
  });

  if (lost) {
    s.mem("summary", "“Tara ordered a bike …”", "error").mem("pinned facts", "small frame, blue, order 7731", "new");
    s.step({
      title: "The summary forgot the number",
      narrative: "The order number is gone, so nobody can look up the bike. The fix: names, numbers and decisions go into a small list of **pinned facts**. That list is never summarised.",
      insight: "A summary of a summary of a summary loses more each time. What must not be lost doesn't belong in one.",
      code: "pin",
      active: ["history", "app"],
      packet: { edge: "history-app", label: "order 7731", tone: "success" },
    });
  }

  const before = clash ? "2,450" : "2,900";
  s.prop("app", "on the desk", `${before} of 6,000`).metric("on the desk", `${before} of 6,000`, { tone: "accent", bar: clash ? 0.41 : 0.48 });
  s.prop("orders", "answer", "100 tokens used", "success").mem("order 7731", "blue, painting on 14 May, ships 20 May", "new");
  s.step({
    title: "Ask a system, keep four fields",
    narrative: "The order system answers with 12,000 tokens: part numbers, warehouse codes, old prices. The app keeps **four fields**: number, colour, painting day, shipping day.",
    insight: "Tool answers are the most common way to fill a desk with rubbish. Cut them down **before** the model sees them.",
    code: "trim",
    active: ["orders", "app"],
    packet: { edge: "orders-app", label: "12,000 → 100" },
  });

  const total = clash ? "2,480" : "2,930";
  s.prop("app", "on the desk", `${total} of 6,000`, "success").prop("llm", "reads", `${total} tokens`, "success");
  s.metric("on the desk", `${total} of 6,000`, { tone: "success", bar: clash ? 0.41 : 0.49 });
  s.step({
    title: "The question goes last",
    narrative: `At the very end comes Tara's question. The whole desk is **${total} tokens**, about ${clash ? "50" : "42"} times less than everything we have. And each piece has a small label: *rules*, *handbook*, *summary*, *order*.`,
    insight: "Models use the start and the end of a long text best. What sits in the middle is missed more often.",
    code: "last",
    active: ["tara", "app", "llm"],
    packet: { edge: "tara-app", label: "30 tokens" },
    traffic: [{ edge: "app-llm", label: `${total} tokens`, tone: "success", delay: 0.7 }],
  });

  s.prop("tara", "question", "answered", "success");
  s.step({
    title: "A short desk, a good answer",
    narrative: "*“Your bike ships on 20 May. You can change the colour until painting starts on 14 May. Do you want another one?”* Every fact in it was on the desk.",
    insight: "If an answer is wrong, look at the desk first. Very often the right fact wasn't there, or a wrong one was.",
    code: "answer",
    active: ["tara", "app", "llm"],
    packet: { edge: "app-llm", label: "until 14 May", tone: "success", reverse: true },
    traffic: [{ edge: "tara-app", label: "until 14 May", tone: "success", reverse: true, delay: 0.7 }],
  });

  s.metric("read from the cache", clock ? "0 tokens" : "600 tokens", { tone: clock ? "danger" : "success", bar: clock ? 0 : 0.2 });
  if (clock) s.mem("first line", "“It is 14:33:41”, so all is new", "error");
  s.step({
    title: clock ? "The clock breaks the cache" : "The next question is cheaper",
    narrative: clock
      ? "The provider keeps the start of a text ready, so it needn't be read again. But the first line now says *14:33:41*. **One changed letter** at the front, and everything after it is new. Put the time at the end."
      : "The next customer gets the same rules at the front. The provider has already read them and charges only a **small part** of the price. In a long chat, the whole start is reused.",
    insight: "This is **prompt caching**. It works only from the first letter up to the first difference. Many providers also need a minimum length, often 1,000 tokens or more.",
    code: "cache",
    active: ["rules", "app", "llm"],
    packet: { edge: "app-llm", label: clock ? "all new" : "same start", tone: clock ? "danger" : "success" },
  });

  s.step({
    title: "Look at the desk yourself",
    narrative: "The app saves each finished desk. When an answer is bad, you open it and read **exactly** what the model read. Then you take one piece away, or add one, and test again.",
    insight: "Would a new colleague give the right answer with only this paper? If not, the model can't either.",
    code: "look",
    active: ["app"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("tara", 0, 0, { caption: "customer", title: "Tara", icon: "user", props: [{ key: "waits", value: "—" }] });
  s.infra("docs", 0, 0, { caption: "company pages", title: "Handbook", icon: "doc", props: [{ key: "size", value: "90,000 tokens" }] });
  s.infra("history", 0, 0, { caption: "84 messages", title: "The chat so far", icon: "message", props: [{ key: "size", value: "21,000 tokens" }] });
  s.infra("orders", 0, 0, { caption: "tool · reads", title: "Order system", icon: "database", props: [{ key: "answer", value: "12,000 tokens" }] });
  s.infra("llm", 0, 0, { caption: "drowning", title: "Language model", icon: "brain", props: [{ key: "reads", value: "—" }] });
  s.edge("tara-llm", "tara", "llm", { label: "question" });
  s.edge("docs-llm", "docs", "llm", { label: "all 180 pages", variant: "chaos" });
  s.edge("history-llm", "history", "llm", { label: "every word", variant: "chaos" });
  s.edge("orders-llm", "orders", "llm", { label: "all fields", variant: "chaos" });

  s.prop("llm", "reads", "123,630 tokens", "warning");
  s.metric("read per question", "123,630", { tone: "danger", bar: 1 });
  s.step({
    title: "“The window is big, put it all in”",
    narrative: "The model can read a million tokens, so the app sends **everything**: the whole handbook, every message, every field of the order.",
    insight: "It *fits*. That doesn't mean it *helps*.",
    code: "fetch",
    active: ["docs", "history", "orders", "llm"],
    packet: { edge: "docs-llm", label: "90,000", tone: "warning" },
    traffic: [
      { edge: "history-llm", label: "21,000", tone: "warning", delay: 0.2 },
      { edge: "orders-llm", label: "12,000", tone: "warning", delay: 0.4 },
    ],
  });

  s.prop("tara", "waits", "11 seconds", "warning");
  s.metric("cost", "42 times higher", { tone: "danger" });
  s.step({
    title: "Slow and expensive",
    narrative: "Tara waits **11 seconds** for the first word. And you pay for 123,630 tokens, again, with each of her questions.",
    insight: "The model reads the whole pile every single time, even for *“thanks!”*.",
    code: "fetch",
    active: ["tara", "llm"],
    packet: { edge: "tara-llm", label: "hello?", tone: "warning" },
  });

  s.mem("painting day", "in line 3,912 of the pile", "error");
  s.step({
    title: "The right line is lost in the middle",
    narrative: "The painting day **is** in there, between part numbers and old prices. The model misses it and writes: *“I have no information about the painting.”*",
    insight: "The more text, the worse a model finds one small fact in it. People call this **context rot**.",
    code: "fetch",
    active: ["orders", "llm"],
    packet: { edge: "orders-llm", label: "14 May (missed)", tone: "danger" },
  });

  s.mem("answer", "“You have 7 days.” (rule from 2025)", "error");
  s.step({
    title: "An old page wins",
    narrative: "The handbook still has the rule from 2025: *“7 days to change the colour.”* The model finds that one first and promises it to Tara.",
    insight: "Nobody decided which page counts, so chance did.",
    code: "fetch",
    active: ["docs", "tara", "llm"],
    packet: { edge: "docs-llm", label: "7 days (2025)", tone: "danger" },
    traffic: [{ edge: "tara-llm", label: "you have 7 days", tone: "danger", reverse: true, delay: 0.7 }],
  });

  s.prop("history", "size", "start cut off", "danger");
  s.mem("cut away", "“Never promise a date”", "error");
  s.step({
    title: "The pile falls off the desk",
    narrative: "In a longer chat even the big window is **full**. The app cuts off the oldest part, and that's where the shop's rules were. From now on the assistant promises anything.",
    insight: "Something always has to go. Better if you choose it than if it just falls off.",
    code: "compact",
    active: ["history", "llm"],
    packet: { edge: "history-llm", label: "no more room", tone: "danger" },
  });
  return s.steps;
}

export const contextEngineering: PatternDefinition = {
  ...lessonInfo("contextEngineering"),
  intent: "Choose, shorten and order everything the model reads, so that its limited space holds only what helps with this one step.",
  controls: [
    { type: "toggle", key: "lost", label: "A bad summary", icon: "bug" },
    { type: "toggle", key: "clash", label: "An old page", icon: "doc" },
    { type: "toggle", key: "clock", label: "The time in line 1", icon: "timer" },
  ],
  defaultConfig: { lost: false, clash: false, clock: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like a small desk: you can only use what lies on it, and a full desk slows you down.",
    ideas: [
      { name: "Context window", what: "Everything the model reads for one answer: rules, pages, chat and question. What isn't in there doesn't exist for it.", on: ["desk", "answer", "look"] },
      { name: "Less is better", what: "More text costs more and hides the line that matters. Add only the pages and fields that help with this step.", on: ["fetch", "trim", "clash"] },
      { name: "Compaction", what: "Old messages become a short summary, and the last few stay word for word. Keep things like order numbers outside the summary.", on: ["compact", "pin"] },
      { name: "Order", what: "What never changes comes first, and the question comes last.", on: ["rules", "last"] },
      { name: "Prompt caching", what: "The provider can reuse the start of a prompt if it's exactly the same. That's cheaper and faster, but one changed letter ends it.", on: ["cache"] },
    ],
  },
  anti: { title: "Put everything in", build: buildAnti },
  guide: {
    useWhen: [
      "The model needs things from **several places**: rules, documents, earlier messages, tool results.",
      "Chats or agents run **long**, so the text grows with every round.",
      "Answers get worse, slower or more expensive the longer somebody talks to your app.",
    ],
    avoidWhen: [
      "It's one short question with one short text. Then a clear prompt is all you need.",
      "You haven't looked at a real desk yet. Read ten of them before you build anything clever.",
      "Don't cut only to save money. If a fact is needed, 500 tokens more are cheaper than a wrong answer.",
    ],
    related: [
      { id: "prompts", note: "How to say it well. This lesson is about what else lies next to it." },
      { id: "rag", note: "One way to fill the desk: find the pages that fit." },
      { id: "agentMemory", note: "What to keep when the desk is cleared at the end of the day." },
      { id: "tokens", note: "How the space on the desk is measured." },
    ],
  },
  interview: {
    pitch:
      "A model only knows what's in its **context window**, so I treat that as a small desk and decide what goes on it. Fixed rules come first, so the provider can cache them. Then only the few pages that fit, a short summary of the old chat plus the last messages, and tool answers cut down to the fields that matter. The question comes last. I give each part a budget in tokens, and I save the finished prompt, because most bad answers can be explained by reading what the model read.",
    followUps: [
      {
        level: "beginner",
        q: "What's the difference between prompt engineering and context engineering?",
        a: "Prompt engineering is about **how you say it**: clear words, a role, examples. Context engineering is about **everything the model sees**: which documents, how much history, which tool results, in which order. In an agent, most of that text wasn't written by you, so it has to be managed by code.",
      },
      {
        level: "beginner",
        q: "The window has a million tokens. Why not use them?",
        a: "You can, and for one large document it's sometimes right. But you pay for every token each time, the answer starts later, and small facts get lost in a big pile. A short, fitting text usually gives the better answer.",
      },
      {
        level: "experienced",
        q: "A chat gets too long. What are your options?",
        a: "I drop what's no longer needed, first of all old tool results. I **summarise** the older part and keep the last messages word for word. Important facts go into notes outside the chat and are read again when needed. And a side task can get its own fresh window and give back only its result.",
      },
      {
        level: "experienced",
        q: "Your prompt cache never hits. What do you check?",
        a: "If the start is really the same, letter for letter. The usual reasons are a date, a user name or a random id near the top, tools listed in a different order, or JSON fields that change their order. Then I check if the fixed part is long enough, because short texts aren't cached, and if the next request comes before the cache runs out.",
      },
      {
        level: "senior",
        q: "How do you decide how much space each part gets?",
        a: "With a budget and tests. I start with fixed shares, for example 10% rules, 40% documents, 20% history, and the rest free for the answer and tool results. Then I run the test set with one part made smaller or left out. If nothing gets worse, it stays out. The budget also says what goes first when it's too much, so that rules are never cut by accident.",
      },
      {
        level: "senior",
        q: "What can go wrong with automatic summaries?",
        a: "Three things. They lose details that matter later, such as a number or a *“not”*. Mistakes stay: once a wrong sentence is in the summary, everybody after it believes it. And text from outside can carry a hidden order into it, which then looks like your own notes. So I pin facts separately, keep the full log to go back to, and test with chats where an early detail is needed at the end.",
      },
    ],
    tradeoffs: [
      "A small desk is fast and cheap, but a fact you left out can't be used.",
      "Summaries save a lot of space and always lose something. Keep the original somewhere.",
      "Fetching a page only when it's needed keeps the desk clean, but adds a round and some waiting.",
    ],
    numbers: [
      "600 + 900 + 1,300 + 100 + 30 = 2,930 tokens, instead of 123,630",
      "123,630 ÷ 2,930 ≈ 42 times less to read, with every question",
      "A round of an agent that adds 2,000 tokens: after 50 rounds, 100,000 tokens lie on the desk",
    ],
  },
  refactor: [
    {
      title: "Put a packer in between",
      narrative: "Nothing goes straight to the model any more. One piece of code builds the desk and knows its limit.",
      insight: "Now there's one place that decides, and one place to look when an answer is wrong.",
      code: "desk",
      cut: ["tara-llm"],
      add: ["app", "rules"],
      wire: ["tara-app", "app-llm", "rules-app"],
    },
    {
      title: "Search instead of sending it all",
      narrative: "Find the two pages that fit, and drop pages that are out of date.",
      insight: "Fixes the old rule from 2025: it never reaches the desk.",
      code: "fetch",
      cut: ["docs-llm"],
      wire: ["docs-app"],
    },
    {
      title: "Shorten the chat",
      narrative: "Keep the last six messages, summarise the rest, and pin names and numbers.",
      insight: "Fixes the overflow: the desk stays the same size, however long Tara talks.",
      code: "compact",
      cut: ["history-llm"],
      wire: ["history-app"],
    },
    {
      title: "Cut tool answers down",
      narrative: "Four fields instead of 12,000 tokens.",
      insight: "Fixes the fact that got lost: the painting day is now one of four lines.",
      code: "trim",
      cut: ["orders-llm"],
      wire: ["orders-app"],
    },
  ],
};
