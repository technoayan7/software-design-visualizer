import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const follow = readBool(config, "follow");
  const secret = readBool(config, "secret");
  const nothing = readBool(config, "nothing");
  const s = new Scene();
  const code = nothing ? "E99" : "E18";

  s.infra("lin", 0, 0, { caption: "customer", title: "Lin", icon: "user", props: [{ key: "machine", value: "W200" }, { key: "shows", value: code }] });
  s.infra("app", 0, 0, { caption: "your program", title: "Repair helper", icon: "bot", props: [{ key: "searches for", value: "—" }] });
  s.infra("words", 0, 0, { caption: "same letters", title: "Word search", icon: "hash", props: [{ key: "best page", value: "—" }] });
  s.infra("meaning", 0, 0, { caption: "same idea", title: "Meaning search", icon: "sparkles", props: [{ key: "best page", value: "—" }] });
  s.infra("merge", 0, 0, { caption: "one fair list", title: "Merge", icon: "split", props: [{ key: "pages", value: "0" }] });
  s.infra("rerank", 0, 0, { caption: "reads each page", title: "Reranker", icon: "scale", props: [{ key: "keeps", value: "—" }] });
  s.infra("llm", 0, 0, { caption: "writes the answer", title: "Language model", icon: "brain", props: [{ key: "pages", value: "none" }] });
  s.edge("lin-app", "lin", "app", { label: "question" });
  s.edge("app-words", "app", "words", { label: "search" });
  s.edge("app-meaning", "app", "meaning", { label: "search" });
  s.edge("words-merge", "words", "merge", { label: "20 pages" });
  s.edge("meaning-merge", "meaning", "merge", { label: "20 pages" });
  s.edge("merge-rerank", "merge", "rerank", { label: "best 10" });
  s.edge("rerank-llm", "rerank", "llm", { label: "best 3" });

  const asked = follow ? "“And how do I clean it?”" : `“My W200 shows ${code}. What now?”`;
  s.mem("question", asked, "ref");
  s.step({
    title: follow ? "A question that says “it”" : "A question with a code in it",
    narrative: follow
      ? "Lin has just read that the *pump filter* may be blocked. Now Lin asks: *“And how do I clean it?”* You know what *it* is. A search doesn't."
      : `Lin's washing machine stops. Lin types: *“My W200 shows ${code}. What now?”* The answer is somewhere in 3,000 pages of manuals.`,
    insight: "Simple RAG searches with exactly these words. Two things often go wrong: short codes, and questions that need the sentence before.",
    code: "ask",
    active: ["lin", "app"],
    packet: { edge: "lin-app", label: follow ? "how to clean it?" : `W200 shows ${code}` },
  });

  const query = follow ? "clean pump filter, W200" : `W200 washing machine error ${code}`;
  s.prop("app", "searches for", follow ? "clean pump filter W200" : `W200 error ${code}`, "accent").mem("search text", query, "new");
  s.step({
    title: "First, write a better search",
    narrative: `A small, fast model reads the chat and writes the question so that it stands on its own: *“${query}”*.`,
    insight: "This is **query rewriting**. People write for people. A search needs the machine, the part and the problem in one line.",
    code: "rewrite",
    active: ["app"],
  });

  if (secret) {
    s.mem("filter", "model = W200, for = customers", "new");
    s.step({
      title: "Only pages Lin may see",
      narrative: "Some pages are for repair staff only: how to open the case, and a test code. The search gets a **filter**: *machine is W200, and the page is for customers*.",
      insight: "Filter **inside** the search, not afterwards, and never ask the model to keep a secret. What it doesn't get, it can't tell.",
      code: "filter",
      active: ["app", "words", "meaning"],
      packet: { edge: "app-words", label: "customers only", tone: "warning" },
      traffic: [{ edge: "app-meaning", label: "customers only", tone: "warning", delay: 0.2 }],
    });
  }

  if (nothing) {
    s.prop("words", "best page", "none", "warning").prop("meaning", "best page", "p. 17, weak", "warning");
    s.step({
      title: "Both come back with little",
      narrative: "No page contains *E99*. The meaning search always finds *something*: page 17, about another code. The reranker gives it **0.2 of 1**, far too low.",
      insight: "A search by meaning never says *“nothing found”*. You need a lowest score, or the model will explain the wrong code.",
      code: "weak",
      active: ["app", "words", "meaning"],
      packet: { edge: "app-words", label: "E99" },
      traffic: [
        { edge: "app-meaning", label: "E99", delay: 0.1 },
        { edge: "app-words", label: "0 pages", tone: "warning", reverse: true, delay: 0.7 },
        { edge: "app-meaning", label: "p. 17?", tone: "warning", reverse: true, delay: 0.8 },
      ],
    });
    s.prop("app", "searches for", "list of W200 codes", "accent").prop("words", "best page", "p. 40", "success").prop("meaning", "best page", "p. 40", "success");
    s.mem("second search", "“list of all error codes, W200”", "new");
    s.step({
      title: "Look again, in another way",
      narrative: "The app lets the model try a **second search**: *“list of all error codes, W200”*. Page 40 has the list. It ends at **E45**.",
      insight: "This is **agentic RAG**: the search is a tool, and the model may use it again. Give it two or three tries, then stop.",
      code: "again",
      active: ["app", "words", "meaning"],
      packet: { edge: "app-words", label: "all codes" },
      traffic: [
        { edge: "app-meaning", label: "all codes", delay: 0.1 },
        { edge: "words-merge", label: "p. 40", tone: "success", delay: 0.8 },
        { edge: "meaning-merge", label: "p. 40", tone: "success", delay: 0.9 },
      ],
    });
    s.prop("merge", "pages", "1").prop("rerank", "keeps", "p. 40", "success").prop("llm", "pages", "p. 40", "success").prop("lin", "shows", "maybe E19?", "success");
    s.step({
      title: "An honest answer",
      narrative: "*“The W200 has no code E99. The list on page 40 ends at E45. Could it be E19? If not, please call us.”*",
      insight: "*“Not in the manual”* is a good answer. A made-up repair could flood the kitchen.",
      code: "answer",
      active: ["merge", "rerank", "llm"],
      packet: { edge: "merge-rerank", label: "p. 40" },
      traffic: [{ edge: "rerank-llm", label: "p. 40", tone: "success", delay: 0.7 }],
    });
  } else {
    s.prop("words", "best page", follow ? "p. 42" : "p. 41", "success");
    s.mem("by words", follow ? "p. 42, p. 41, p. 88" : "p. 41, p. 88, p. 42", "value");
    s.step({
      title: follow ? "Word search finds the part" : "Word search finds the code",
      narrative: follow
        ? "It looks for the same **letters**. *Pump filter* stands on page **42**, so that page comes first."
        : "It looks for the same **letters**. *E18* is on page **41**: *“E18: the water doesn't drain.”* A rare word like this counts a lot.",
      insight: "The usual method is called **BM25**. It's more than 30 years old, fast, and still the best for codes, names and numbers.",
      code: "words",
      active: ["app", "words"],
      packet: { edge: "app-words", label: follow ? "pump filter" : "E18" },
    });

    s.prop("meaning", "best page", "p. 42", "success").mem("by meaning", "p. 42, p. 17, p. 55, p. 41", "value");
    s.step({
      title: "Meaning search finds the idea",
      narrative: `At the same time, the second search compares **meanings**. It finds page **42**: *“If water stays in the drum, clean the filter.”* ${follow ? "It would find it even if Lin had written *sieve*." : "The code isn't on that page at all."} But second is page 17, about **E13**, which isn't our problem.`,
      insight: "For a meaning search, *E18* and *E13* look almost the same: both are just error codes. That's why one search isn't enough.",
      code: "meaning",
      active: ["app", "meaning"],
      packet: { edge: "app-meaning", label: "water won't drain" },
    });

    s.prop("merge", "pages", "20 + 20 → 10");
    s.mem("p. 42", follow ? "1/61 + 1/61 = 0.0328" : "1/63 + 1/61 = 0.0323", "new").mem("p. 41", follow ? "1/62 + 1/64 = 0.0318" : "1/61 + 1/64 = 0.0320", "new").mem("p. 17", "1/62 = 0.0161", "value");
    s.step({
      title: "Merge two lists fairly",
      narrative: "The two scores can't be compared, like metres and kilos. So only the **place** in each list counts: a page gets `1 / (60 + place)` from every list. Pages **42** and **41** are in both, so they win.",
      insight: "This is **reciprocal rank fusion** (RRF). It's one line of code and hard to beat. The 60 only keeps first places from counting too much.",
      code: "fuse",
      active: ["words", "meaning", "merge"],
      packet: { edge: "words-merge", label: follow ? "42, 41, 88" : "41, 88, 42" },
      traffic: [{ edge: "meaning-merge", label: "42, 17, 55, 41", delay: 0.2 }],
    });

    s.prop("rerank", "keeps", follow ? "42, 41, 43" : "41, 42, 43", "success").mem("reranker", follow ? "p. 42: 0.98, p. 41: 0.61, p. 17: 0.05" : "p. 41: 0.97, p. 42: 0.94, p. 17: 0.08", "new");
    s.step({
      title: "Read the best ten properly",
      narrative: `A **reranker** reads the question and each page *together* and gives a score. ${follow ? "Page 42 gets 0.98." : "Page 41 explains the code, page 42 the repair."} Page 17 falls to ${follow ? "0.05" : "0.08"}, because E13 isn't ${code}.`,
      insight: "It's slow, so it reads 10 pages and not 3,000. First a wide net, then a careful look.",
      code: "rerank",
      active: ["merge", "rerank"],
      packet: { edge: "merge-rerank", label: "10 pages" },
    });

    s.prop("llm", "pages", follow ? "42, 41, 43" : "41, 42, 43", "success").prop("lin", "shows", "runs again", "success");
    s.step({
      title: "An answer you can look up",
      narrative: follow
        ? "*“Switch it off, put a towel on the floor, open the small door at the bottom and turn the filter to the left (page 42).”*"
        : "*“E18 means that the water can't drain (page 41). Most often the filter is blocked. Here's how to clean it (page 42).”*",
      insight: "Three good pages beat thirty nearly good ones. And with the page number, Lin can check it.",
      code: "answer",
      active: ["rerank", "llm"],
      packet: { edge: "rerank-llm", label: "3 pages", tone: "success" },
    });
  }

  s.metric("right page in the top 3", "93 of 100", { tone: "success", bar: 0.93 }).metric("meaning search alone", "71 of 100", { tone: "warning", bar: 0.71 });
  s.step({
    title: "Measure the search alone",
    narrative: "The team has 100 real questions, and knows the right page for each. Meaning search alone put it in the top three **71** times. With both searches and the reranker, it's **93** (numbers from this example).",
    insight: "Test the search **before** you touch the prompt. If the right page isn't found, no model can save the answer.",
    code: "measure",
    active: ["words", "meaning", "merge", "rerank"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("lin", 0, 0, { caption: "customer", title: "Lin", icon: "user", props: [{ key: "machine", value: "W200" }, { key: "shows", value: "E18" }] });
  s.infra("app", 0, 0, { caption: "one search only", title: "Repair helper", icon: "bot", props: [{ key: "searches for", value: "—" }] });
  s.infra("meaning", 0, 0, { caption: "same idea", title: "Meaning search", icon: "sparkles", props: [{ key: "best page", value: "—" }] });
  s.infra("llm", 0, 0, { caption: "believes the pages", title: "Language model", icon: "brain", props: [{ key: "pages", value: "none" }] });
  s.edge("lin-app", "lin", "app", { label: "question" });
  s.edge("app-meaning", "app", "meaning", { label: "word for word", variant: "chaos" });
  s.edge("meaning-llm", "meaning", "llm", { label: "nearest 3", variant: "chaos" });

  s.prop("app", "searches for", "“shows E18, what now”", "warning");
  s.step({
    title: "One search for everything",
    narrative: "The app turns Lin's sentence into numbers, as it is, and looks for the **nearest** pages. That's all.",
    insight: "It's a fine first version. Many teams stop here.",
    code: "words",
    active: ["lin", "app", "meaning"],
    packet: { edge: "lin-app", label: "W200 shows E18" },
    traffic: [{ edge: "app-meaning", label: "as it is", delay: 0.7 }],
  });

  s.prop("meaning", "best page", "p. 17: E13", "danger").mem("nearest", "p. 17 (E13) 0.83, p. 23 (E12) 0.82", "error");
  s.step({
    title: "Close, but another code",
    narrative: "The nearest page is about **E13**: *“water runs in and doesn't stop”*. In numbers, E13 and E18 are almost the same thing.",
    insight: "Nearness in meaning is great for ideas and bad for exact names.",
    code: "words",
    active: ["app", "meaning"],
    packet: { edge: "app-meaning", label: "p. 17: E13", tone: "danger", reverse: true },
  });

  s.prop("llm", "pages", "17, 23, 9", "danger").prop("lin", "shows", "still E18", "danger");
  s.step({
    title: "A clear answer to another problem",
    narrative: "The model believes its pages and writes: *“Close the water tap and call us.”* Lin's problem was the opposite: the water can't get **out**.",
    insight: "The model did its job well. It was given the wrong page.",
    code: "rerank",
    active: ["meaning", "llm"],
    packet: { edge: "meaning-llm", label: "3 wrong pages", tone: "danger" },
  });

  s.prop("app", "searches for", "“how do I clean it”", "danger").prop("meaning", "best page", "p. 3: clean the door", "danger");
  s.step({
    title: "“And how do I clean it?”",
    narrative: "Lin asks further. The search gets just these words, without the chat before them. It finds page 3: how to wipe the **glass door**.",
    insight: "A search has no memory. Somebody has to tell it what *it* means.",
    code: "ask",
    active: ["lin", "app", "meaning"],
    packet: { edge: "lin-app", label: "clean it?", tone: "warning" },
    traffic: [{ edge: "app-meaning", label: "clean it?", tone: "danger", delay: 0.7 }],
  });

  s.metric("useless visits", "31 this month", { tone: "danger", bar: 1 });
  s.step({
    title: "A repair visit for a blocked filter",
    narrative: "Lin calls the repair service. A technician drives 40 km to turn a small filter. The answer was on **page 41** the whole time.",
    insight: "The team now wants a bigger model. It would get the same wrong pages.",
    code: "words",
    active: ["lin"],
  });
  return s.steps;
}

export const hybridSearch: PatternDefinition = {
  ...lessonInfo("hybridSearch"),
  intent: "Find the right pages for a model by searching twice, by word and by meaning, merging both lists and letting a careful reader pick the best.",
  controls: [
    { type: "toggle", key: "follow", label: "“How do I clean it?”", icon: "message" },
    { type: "toggle", key: "secret", label: "Pages for staff only", icon: "lock" },
    { type: "toggle", key: "nothing", label: "An unknown code", icon: "search" },
  ],
  defaultConfig: { follow: false, secret: false, nothing: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like asking two librarians: one knows every word in the books, the other knows what they're about.",
    ideas: [
      { name: "Rewriting the question", what: "*“And how do I clean it?”* tells a search nothing. A small model first turns it into a full question.", on: ["ask", "rewrite", "again"] },
      { name: "Word search", what: "It finds pages with exactly these words. Best for codes, names and part numbers. The usual method is called **BM25**.", on: ["words"] },
      { name: "Meaning search", what: "It finds pages about the same thing, even in other words. It's weak at codes, because two codes look nearly the same to it.", on: ["meaning"] },
      { name: "Fusion", what: "The two lists have different scores, so only the **places** count. A page near the top of both lists wins.", on: ["fuse"] },
      { name: "Reranker", what: "A slower model that reads the question together with each page. It only gets the best ten, so it stays affordable.", on: ["rerank", "weak"] },
    ],
  },
  anti: { title: "Only search by meaning", build: buildAnti },
  guide: {
    useWhen: [
      "People search for **exact things** as well as ideas: error codes, product names, laws, people.",
      "Simple RAG works in the demo, but real questions often get the wrong page.",
      "Questions come in a **chat**, so they say *it*, *that one* or *the other*.",
    ],
    avoidWhen: [
      "You have 30 pages. Put them all in the prompt and let the provider cache them.",
      "The answer is a number in a table. Ask the database with SQL instead of searching texts.",
      "You haven't measured yet. Collect 50 questions with their right page first, then add one part at a time.",
    ],
    related: [
      { id: "rag", note: "The simple version: one search, then an answer with a source." },
      { id: "vectorDb", note: "How the search by meaning can look through millions of pages." },
      { id: "searchAutocomplete", note: "The classic side of search: words, counts and speed." },
      { id: "evals", note: "How to test the whole answer, not only the search." },
    ],
  },
  interview: {
    pitch:
      "Search by meaning is great for ideas but weak for exact names and codes, and word search is the other way round. So I run **both**, and merge the two lists by rank with **reciprocal rank fusion**. Before that, a small model rewrites the question so that it stands on its own. Afterwards, a **reranker** reads the best ten pages together with the question and keeps three. Filters for permissions run inside the search. I measure it with real questions: how often is the right page in the top three?",
    followUps: [
      {
        level: "beginner",
        q: "Why isn't a search by meaning enough?",
        a: "It compares meanings as numbers. *E13* and *E18* mean almost the same to it: an error code. The same happens with names, versions and part numbers. A word search looks for the exact letters, so it finds them at once, but it misses other words for the same thing.",
      },
      {
        level: "beginner",
        q: "What does a reranker do that the search didn't?",
        a: "The search looks at the question and the pages **separately** and compares two lists of numbers. That's fast, but rough. A reranker reads the question and one page **together**, like a person would. That's better and slower, so it only gets the best few.",
      },
      {
        level: "experienced",
        q: "How do you cut documents into pieces?",
        a: "Along their structure: a heading with its text, a table as a whole, a question with its answer. A few hundred tokens is a good start, with a little overlap. I put the title and the chapter in front of every piece, because *“turn it to the left”* alone can't be found. Tables and scanned pages need their own step, often a model that reads the page as a picture.",
      },
      {
        level: "experienced",
        q: "Which numbers do you look at?",
        a: "For the search: **recall**, meaning how often the right page is among the first few, and how far up it is. For the answer: is every sentence supported by the pages, and does it answer the question? I keep the two apart, because each has another fix.",
      },
      {
        level: "senior",
        q: "When does the model get to search by itself?",
        a: "When one search often isn't enough: comparing two products, or a question whose second half depends on the first. This is **agentic RAG**: search is a tool, and the model decides on the words and the number of tries. It's slower and costs more, so easy questions still go the short way, and I limit the rounds.",
      },
      {
        level: "senior",
        q: "How do you keep people from finding pages they may not see?",
        a: "Every piece carries the rights of its document, and the search filters with the rights of the person who asks. When rights change, the pieces must change too, so I test with two accounts that the same question gives different pages. And caches must be separate for each group of rights, or an answer leaks from one to the other.",
      },
    ],
    tradeoffs: [
      "Two searches find more, but you keep two indexes up to date.",
      "A reranker makes the top three much better and adds some waiting, often 100 to 300 ms.",
      "Rewriting helps follow-up questions, but a bad rewrite can lose the one word that mattered. Search with the original too.",
    ],
    numbers: [
      "Page 41: 1/61 + 1/64 ≈ 0.0320. Page 17, in one list only: 1/62 ≈ 0.0161",
      "3,000 pages → 20 + 20 → 10 → 3: each step reads fewer pages, more carefully",
    ],
  },
  refactor: [
    {
      title: "Write a better search text",
      narrative: "A small model turns *“how do I clean it”* into *“clean the pump filter, W200”*.",
      insight: "Fixes the glass door: the search now knows what *it* is.",
      code: "rewrite",
      cut: ["app-meaning"],
      wire: ["app-meaning"],
    },
    {
      title: "Add a search by word",
      narrative: "It runs at the same time and finds exact codes and names.",
      insight: "Fixes E13 and E18: page 41 is now at the top of one list.",
      code: "words",
      add: ["words"],
      wire: ["app-words"],
    },
    {
      title: "Merge both lists",
      narrative: "Count only the places. Pages that are in both lists move up.",
      insight: "No weights to tune, and it works for any two searches.",
      code: "fuse",
      cut: ["meaning-llm"],
      add: ["merge"],
      wire: ["words-merge", "meaning-merge"],
    },
    {
      title: "Read the best again",
      narrative: "A reranker reads ten pages with care and passes on three.",
      insight: "The model gets few pages, and good ones. That also makes the answer cheaper.",
      code: "rerank",
      add: ["rerank"],
      wire: ["merge-rerank", "rerank-llm"],
    },
  ],
};
