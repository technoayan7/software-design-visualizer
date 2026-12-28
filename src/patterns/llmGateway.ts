import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const down = readBool(config, "down");
  const same = readBool(config, "same");
  const over = readBool(config, "over");
  const s = new Scene();

  s.infra("support", 0, 0, { caption: "people are waiting", title: "Support chat", icon: "message", props: [{ key: "limit today", value: "€40" }] });
  s.infra("reports", 0, 0, { caption: "runs at night", title: "Reports", icon: "chart", props: [{ key: "limit today", value: "€10" }] });
  s.infra("gateway", 0, 0, { caption: "one door for all", title: "LLM gateway", icon: "door", props: [{ key: "sends to", value: "—" }] });
  s.infra("cache", 0, 0, { caption: "answers we already have", title: "Answer cache", icon: "database", props: [{ key: "hits today", value: "310" }] });
  s.infra("small", 0, 0, { caption: "provider A · quick, cheap", title: "Small model", icon: "zap", props: [{ key: "per question", value: "0.1 cent" }] });
  s.infra("large", 0, 0, { caption: "provider A · careful", title: "Large model", icon: "brain", props: [{ key: "per question", value: "2 cents" }] });
  s.infra("backup", 0, 0, { caption: "provider B", title: "Backup model", icon: "brain", props: [{ key: "per question", value: "2.4 cents" }] });
  s.infra("book", 0, 0, { caption: "who, what, how much", title: "Cost book", icon: "book", props: [{ key: "today", value: "€18.20" }] });
  s.edge("support-gateway", "support", "gateway", { label: "question" });
  s.edge("reports-gateway", "reports", "gateway", { label: "400 texts" });
  s.edge("gateway-cache", "gateway", "cache", { label: "seen before?" });
  s.edge("gateway-small", "gateway", "small", { label: "easy" });
  s.edge("gateway-large", "gateway", "large", { label: "hard" });
  s.edge("gateway-backup", "gateway", "backup", { label: "if A is down" });
  s.edge("gateway-book", "gateway", "book", { label: "each call" });

  s.mem("question", "“How long does delivery take?”", "ref");
  s.step({
    title: "One door to all models",
    narrative: "A shop uses AI in two places: a **support chat** and **reports at night**. Neither of them calls a model directly. Both ask the **gateway**, a small program in between.",
    insight: "Only the gateway knows the providers and their keys. The apps say *what* they need, such as *“a quick answer”*, and not *which model*.",
    code: "door",
    active: ["support", "gateway"],
    packet: { edge: "support-gateway", label: "how long?" },
  });

  s.prop("support", "limit today", over ? "€39.98 of €40" : "€11.40 of €40", over ? "danger" : "success");
  s.step({
    title: "Who is it, and is there money left?",
    narrative: `The support chat has its own key and its own limit: **€40 a day**. Today it has used ${over ? "€39.98" : "€11.40"}. ${over ? "There's hardly anything left." : "There's enough left, so go on."}`,
    insight: "A bug that asks in a circle costs €40 at most, and not €4,000. You find it the next morning, not on the bill.",
    code: "budget",
    active: ["support", "gateway"],
  });

  if (over) {
    s.prop("gateway", "sends to", "small model only", "warning");
    s.step({
      title: "The limit is nearly reached",
      narrative: "The gateway doesn't just say *no*. For the rest of the day the chat gets the **small model**, and the team gets a message. Only the night reports, which can wait, are stopped.",
      insight: "Decide beforehand what happens at 80% and at 100%. A slower or simpler answer is mostly better than none.",
      code: "over",
      active: ["gateway", "support", "reports"],
      packet: { edge: "reports-gateway", label: "wait, please", tone: "warning", reverse: true },
    });
  }

  if (same) {
    s.prop("cache", "hits today", "311", "success").mem("seen before", "“What's the delivery time?” · 0.96 alike", "new");
    s.step({
      title: "Nearly the same question",
      narrative: "Somebody asked before: *“What's the delivery time?”* Other words, same meaning: **0.96** alike, and the limit is 0.92. So the saved answer goes back, in 20 ms and for nothing.",
      insight: "This is a **semantic cache**. It's good for general questions that everybody asks.",
      code: "same",
      active: ["gateway", "cache"],
      packet: { edge: "gateway-cache", label: "how long?" },
      traffic: [{ edge: "gateway-cache", label: "2 to 3 days", tone: "success", reverse: true, delay: 0.6 }],
    });
    s.mem("question", "“Cancel order 13”", "ref").mem("seen before", "“Cancel order 12” · 0.98 alike!", "error");
    s.step({
      title: "Alike, and yet quite different",
      narrative: "*“Cancel order 13”* is **0.98** alike to *“Cancel order 12”*. A cache would give a stranger's answer. So questions with an account, an order or an action **never** come from the cache.",
      insight: "The danger isn't a slow answer. It's a quick wrong one. And the cache must be separate for each group of rights.",
      code: "danger",
      active: ["gateway", "cache"],
      packet: { edge: "gateway-cache", label: "0.98: no!", tone: "danger", reverse: true },
    });
    s.mem("question", "“How long to Norway, with a sofa?”", "ref").free("seen before");
  }

  s.step({
    title: "Have we had this before?",
    narrative: "The gateway looks into the **answer cache** first. This question isn't in it yet. So a model has to work.",
    insight: "There are two kinds of cache. This one saves whole **answers**. The provider's prompt cache saves reading the same **beginning** again.",
    code: "cache",
    active: ["gateway", "cache"],
    packet: { edge: "gateway-cache", label: "seen before?" },
    traffic: [{ edge: "gateway-cache", label: "no", tone: "warning", reverse: true, delay: 0.7 }],
  });

  s.prop("gateway", "sends to", "small model", "accent").mem("rule", "easy → small, hard → large", "value");
  s.step({
    title: "Easy goes to small",
    narrative: "*“How long does delivery take?”* is easy. The **small model** can do it, for 0.1 cent. A question about a contract with twelve pages would go to the large one, for 2 cents.",
    insight: "This is **routing**. A simple rule per task is enough to begin with. Check with evals that the small one is really good enough.",
    code: "route",
    active: ["gateway", "small"],
    packet: { edge: "gateway-small", label: "easy" },
    traffic: [{ edge: "gateway-small", label: "2 to 3 days", tone: "success", reverse: true, delay: 0.7 }],
  });

  s.mem("question", "“Is this in our contract? (12 pages)”", "ref");
  if (down) {
    s.prop("large", "per question", "down", "danger").prop("gateway", "sends to", "backup", "warning");
    s.step({
      title: "Provider A is down",
      narrative: "A hard question comes, and provider A doesn't answer. After 2 seconds the gateway asks **provider B**. The person in the chat waits a little and notices nothing else.",
      insight: "This is a **fallback**. For a while, new questions go to B directly, without waiting each time (a circuit breaker). Test your prompts on B **before** you need it.",
      code: "fallback",
      active: ["gateway", "large", "backup"],
      packet: { edge: "gateway-large", label: "no answer", tone: "danger" },
      traffic: [{ edge: "gateway-backup", label: "B, please", tone: "success", delay: 0.7 }],
    });
  } else {
    s.prop("gateway", "sends to", "large model", "accent");
    s.step({
      title: "Hard goes to large",
      narrative: "Now somebody asks about a contract with 12 pages. The **large model** gets it. The words come back one by one, and the gateway passes them on **at once**, without collecting them first.",
      insight: "The time until the **first word** decides how fast a chat feels. A gateway that waits for the whole answer ruins it.",
      code: "call",
      active: ["gateway", "large"],
      packet: { edge: "gateway-large", label: "12 pages" },
      traffic: [{ edge: "gateway-large", label: "word by word", tone: "success", reverse: true, delay: 0.7 }],
    });
  }

  s.prop("book", "today", "€18.22", "accent").mem("in the book", `support · ${down ? "backup" : "large"} · 9,400 in, 210 out · ${down ? "2.4" : "2"} cents · 1.8 s`, "new");
  s.step({
    title: "Write down every call",
    narrative: `One line per call: who asked, which model, tokens in and out, price, time. *“Support, ${down ? "backup" : "large"} model, 9,400 in, 210 out, ${down ? "2.4" : "2"} cents.”*`,
    insight: "So you can say what **one answered customer** costs. That's a better number than the price of a million tokens. Keep the texts themselves out, or mask them.",
    code: "log",
    active: ["gateway", "book"],
    packet: { edge: "gateway-book", label: down ? "2.4 cents" : "2 cents" },
  });

  s.prop("reports", "limit today", "€3.10 of €10", "success");
  s.step({
    title: "What can wait goes in a batch",
    narrative: "At night, the reports send **400 texts** to sum up. Nobody is waiting. So the gateway hands them in as one **batch**. It may take hours, and often costs about half.",
    insight: "The night job also has its own limit for calls per minute. Otherwise it takes the room away from the chat.",
    code: "batch",
    active: ["reports", "gateway"],
    packet: { edge: "reports-gateway", label: "400, no hurry" },
  });

  s.prop("small", "per question", "0.08 cent, new", "success");
  s.step({
    title: "Change the model in one place",
    narrative: "A new small model comes out: better and cheaper. The team tests it with their evals and changes **one line** in the gateway. Neither app has to be touched.",
    insight: "Models change several times a year. Whoever has their name in 40 places is afraid of each new one.",
    code: "swap",
    active: ["gateway", "small"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("support", 0, 0, { caption: "own key, own code", title: "Support chat", icon: "message", props: [{ key: "status", value: "ok" }] });
  s.infra("reports", 0, 0, { caption: "own key, own code", title: "Reports", icon: "chart", props: [{ key: "status", value: "ok" }] });
  s.infra("search", 0, 0, { caption: "own key, own code", title: "Search page", icon: "search", props: [{ key: "status", value: "ok" }] });
  s.infra("large", 0, 0, { caption: "provider A", title: "Large model", icon: "brain", props: [{ key: "limit", value: "500 calls a minute" }] });
  s.edge("support-large", "support", "large", { label: "easy things too", variant: "chaos" });
  s.edge("reports-large", "reports", "large", { label: "400 at once", variant: "chaos" });
  s.edge("search-large", "search", "large", { label: "same questions", variant: "chaos" });

  s.metric("per question", "2 cents, always", { tone: "danger", bar: 0.8 });
  s.step({
    title: "Each app calls the large model",
    narrative: "Every team built its own way to provider A. All take the **large model**, just to be safe. Even for *“How long does delivery take?”*",
    insight: "A truck for a letter.",
    code: "route",
    active: ["support", "search", "large"],
    packet: { edge: "support-large", label: "how long?", tone: "warning" },
    traffic: [{ edge: "search-large", label: "how long?", tone: "warning", delay: 0.2 }],
  });

  s.prop("large", "limit", "reached: 429", "danger").prop("support", "status", "“please try later”", "danger");
  s.step({
    title: "The night job blocks the chat",
    narrative: "The reports send 400 texts at once. Now the **limit for the whole company** is used up. The chat gets *“429, too many calls”*, and customers wait.",
    insight: "All share one limit, and nobody knows of the others.",
    code: "budget",
    active: ["reports", "large", "support"],
    packet: { edge: "reports-large", label: "400 texts", tone: "warning" },
    traffic: [{ edge: "support-large", label: "429", tone: "danger", reverse: true, delay: 0.6 }],
  });

  s.prop("support", "status", "down", "danger").prop("reports", "status", "down", "danger").prop("search", "status", "down", "danger").prop("large", "limit", "no answer", "danger");
  s.step({
    title: "Provider A is down, and so are we",
    narrative: "Provider A has a problem for **50 minutes**. All three apps stand still. A second provider? Each team would have to build that in first.",
    insight: "Their outage has become yours.",
    code: "fallback",
    active: ["support", "reports", "search", "large"],
    packet: { edge: "search-large", label: "no answer", tone: "danger", reverse: true },
  });

  s.mem("the bill", "€7,900 · nobody knows what for", "error");
  s.step({
    title: "A bill nobody understands",
    narrative: "At the end of the month there's a bill for **€7,900**. For which app? For which feature? All use the same account, and nobody wrote anything down.",
    insight: "What you don't measure, you can't make cheaper.",
    code: "budget",
    active: ["large"],
  });

  s.mem("model name", "in 40 places, 3 projects", "error");
  s.step({
    title: "The old model is switched off",
    narrative: "Provider A stops the old model in 30 days. Its name stands in **40 places** in three projects. And nobody has tests to say if the new one is as good.",
    insight: "This happens regularly, with every provider. It's better to be ready.",
    code: "door",
    active: ["support", "reports", "search"],
  });
  return s.steps;
}

export const llmGateway: PatternDefinition = {
  ...lessonInfo("llmGateway"),
  intent: "Put one door between your apps and all AI models, which picks the model, saves answers, limits money, and switches over when a provider fails.",
  controls: [
    { type: "toggle", key: "down", label: "Provider A is down", icon: "unplug" },
    { type: "toggle", key: "same", label: "Asked before", icon: "database" },
    { type: "toggle", key: "over", label: "Money runs out", icon: "wallet" },
  ],
  defaultConfig: { down: false, same: false, over: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like the reception of a big office: one desk that knows everyone and sends you to the right room.",
    ideas: [
      { name: "Gateway", what: "One service between all your apps and the AI providers. Keys, limits and model names live there, not in each app.", on: ["door", "swap"] },
      { name: "Routing", what: "Easy tasks go to a small, cheap model. Hard ones go to a large one.", on: ["route", "call"] },
      { name: "Cache", what: "The same question gets the saved answer. A **semantic cache** also accepts similar questions, but similar isn't the same.", on: ["cache", "same", "danger"] },
      { name: "Fallback", what: "If one provider is down or too slow, the request goes to another.", on: ["fallback"] },
      { name: "Budget and log", what: "Each call is saved with its tokens, price and time. Each app has a daily limit, so one mistake can't spend everything.", on: ["budget", "over", "log"] },
    ],
  },
  anti: { title: "Every app on its own", build: buildAnti },
  guide: {
    useWhen: [
      "**Several apps or teams** use AI models, and somebody has to pay one bill.",
      "An outage of one provider must not stop your product.",
      "Some questions are easy and some are hard, but all go to the most expensive model.",
    ],
    avoidWhen: [
      "You have one app and one model. A small file with one function does the same job for now.",
      "Don't build it yourself without a look around: there are open-source gateways and hosted ones.",
      "Don't start with a clever router. First measure what's really expensive.",
    ],
    related: [
      { id: "apiGateway", note: "The same idea for normal services: one door, many houses." },
      { id: "circuitBreaker", note: "Stop asking a provider that's down." },
      { id: "cacheAside", note: "How to save answers and when to throw them away." },
      { id: "rateLimiter", note: "Counting calls, or tokens, for each customer." },
    ],
  },
  interview: {
    pitch:
      "All apps call one **gateway** instead of the providers. It knows the caller, checks its daily limit in money, and looks if the answer is already saved. Then it **routes**: easy tasks to a small model, hard ones to a large one. If a provider fails or is too slow, it **falls back** to another. It streams the words through, and writes down tokens, price and time for each call. Work that can wait goes in a **batch**. And a new model is one changed line, after the evals say yes.",
    followUps: [
      {
        level: "beginner",
        q: "What makes a call to a model expensive?",
        a: "The tokens you send and the tokens you get back. The answer costs more per token, often about five times. But you usually send far more than you get: rules, documents, the chat so far. So first make the input smaller and use the prompt cache, then look at smaller models.",
      },
      {
        level: "beginner",
        q: "What's the difference between a prompt cache and a semantic cache?",
        a: "The **prompt cache** belongs to the provider. It saves work when the *beginning* of the text is exactly the same. The model still writes a new answer. A **semantic cache** is yours. It gives back an old *answer* if a new question means nearly the same. The first is always safe; the second can be wrong.",
      },
      {
        level: "experienced",
        q: "How does the router know that a question is hard?",
        a: "Most of the time, the app knows: *sort this mail* is easy, *check this contract* is hard. So I start with a fixed model for each task. After that comes a small classifier, or trying the small model first and going up if a check fails. Each way must prove itself in evals, because a wrong choice costs quality that nobody sees.",
      },
      {
        level: "experienced",
        q: "What do you watch out for with fallbacks?",
        a: "The other model reacts differently: to the prompt, to tools, to JSON. So I test the same evals on it, regularly. I only repeat for errors that pass, such as 429, 500 and timeouts, and not for a wrong request. If words have already reached the user, I can't just switch over. And B needs a contract and enough room **before** the outage.",
      },
      {
        level: "senior",
        q: "When would you run a model yourself?",
        a: "If data may not leave the house, if I need a special fine-tuned model, or if the graphics cards are busy day and night. Otherwise a provider is cheaper: a card that waits costs the same as one that works. A serving engine such as vLLM helps a lot, as it handles many requests at once. And I count the people who look after it.",
      },
      {
        level: "senior",
        q: "The answers are too slow. Where do you look?",
        a: "I split the time: waiting in line, reading the prompt, writing the answer, and tools. A late **first word** means a long prompt or a queue: shorten it, use the prompt cache, put it closer to the user. A slow **end** means a long answer: ask for less, or take a faster model. With agents, it's mostly the number of rounds, so I run independent tools at the same time.",
      },
    ],
    tradeoffs: [
      "One door is easy to control. And if it breaks, everything stands still, so run several copies.",
      "A small model saves money and sometimes misses things. Without evals, you won't notice.",
      "A cache of answers is quick and can give an old or wrong one. Use it only where that does little harm.",
    ],
    numbers: [
      "10,000 questions a day, all large: €200. With 80% on the small one: €8 + €40 = €48",
      "A gateway adds a few milliseconds. The model needs seconds",
    ],
  },
  refactor: [
    {
      title: "Build one door",
      narrative: "All apps call the gateway. The keys of the providers live only there.",
      insight: "Fixes the 40 places: the name of the model stands in one.",
      code: "door",
      cut: ["support-large", "reports-large", "search-large", "search"],
      add: ["gateway"],
      wire: ["support-gateway", "reports-gateway"],
    },
    {
      title: "Pick the right size",
      narrative: "Easy tasks go to a small model, hard ones to the large one.",
      insight: "Fixes the truck for a letter: 80% of the questions now cost a twentieth.",
      code: "route",
      add: ["small"],
      wire: ["gateway-small", "gateway-large"],
    },
    {
      title: "Have a second provider",
      narrative: "If A doesn't answer, B does.",
      insight: "Fixes the 50 minutes: their outage isn't yours any more.",
      code: "fallback",
      add: ["backup"],
      wire: ["gateway-backup"],
    },
    {
      title: "Save and count",
      narrative: "A cache for answers everybody asks for, and a book with every call.",
      insight: "Fixes the bill nobody understands: each cent has a name now.",
      code: "log",
      add: ["cache", "book"],
      wire: ["gateway-cache", "gateway-book"],
    },
  ],
};
