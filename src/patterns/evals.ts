import { Scene, readBool } from "./scene";
import { lessonInfo } from "./catalog";
import type { PatternConfig, PatternDefinition, SimStep } from "./types";

function build(config: PatternConfig): SimStep[] {
  const unfair = readBool(config, "unfair");
  const worse = readBool(config, "worse");
  const agent = readBool(config, "agent");
  const s = new Scene();

  s.infra("dev", 0, 0, { caption: "developer", title: "Jonas", icon: "user", props: [{ key: "changed", value: "—" }] });
  s.infra("set", 0, 0, { caption: "real questions", title: "Test set", icon: "doc", props: [{ key: "questions", value: "0" }] });
  s.infra("app", 0, 0, { caption: "the thing we test", title: "Hotel helper", icon: "bot", props: [{ key: "version", value: "old" }] });
  s.infra("code", 0, 0, { caption: "exact things", title: "Checks in code", icon: "code", props: [{ key: "passed", value: "—" }] });
  s.infra("judge", 0, 0, { caption: "a second model", title: "Judge", icon: "scale", props: [{ key: "passed", value: "—" }] });
  s.infra("person", 0, 0, { caption: "knows the hotel", title: "Lena", icon: "user", props: [{ key: "checked", value: "0" }] });
  s.infra("gate", 0, 0, { caption: "good enough?", title: "Gate", icon: "shield", props: [{ key: "old version", value: "51 of 60" }] });
  s.infra("live", 0, 0, { caption: "real guests", title: "Live", icon: "globe", props: [{ key: "version", value: "old" }] });
  s.edge("dev-app", "dev", "app", { label: "new prompt" });
  s.edge("set-app", "set", "app", { label: "60 questions" });
  s.edge("app-code", "app", "code", { label: "answers" });
  s.edge("app-judge", "app", "judge", { label: "answers" });
  s.edge("judge-person", "judge", "person", { label: "a sample" });
  s.edge("code-gate", "code", "gate");
  s.edge("judge-gate", "judge", "gate");
  s.edge("gate-live", "gate", "live", { label: "ship" });

  s.prop("dev", "changed", "one line in the prompt", "accent").prop("app", "version", "new", "accent");
  s.step({
    title: "Is the new version better?",
    narrative: "Jonas builds a helper for a hotel website. Jonas changes **one line** in the prompt, to make the answers friendlier. Is everything else still right? A normal test can't tell: the answer has other words each time.",
    insight: "Tests for AI apps are called **evals**. They don't ask *is it equal?* They ask *is it good enough, and how often?*",
    code: "why",
    active: ["dev", "app"],
    packet: { edge: "dev-app", label: "be friendlier" },
  });

  s.prop("set", "questions", "60", "success").mem("one case", "“Can I bring my dog?” → must say: yes, €15 a night", "new");
  s.step({
    title: "Collect real questions",
    narrative: "Jonas takes **60 questions from real guests**: 45 normal ones, 10 hard ones, 5 nasty ones. Next to each stands what a good answer must have: *“dogs: yes, €15 a night”*.",
    insight: "Start with 20 to 50 cases that really went wrong. Lena from the front desk knows what's right, so let Lena write it down.",
    code: "cases",
    active: ["set", "dev"],
  });

  s.prop("app", "version", "new, 180 answers").mem("answers", "60 questions × 3 = 180", "value");
  s.step({
    title: "Ask each question three times",
    narrative: "The new version answers every question **three times**. That's 180 answers. For the pool, it's right twice and wrong once.",
    insight: "Once is luck. If it's right two times out of three, one guest in three gets a wrong answer.",
    code: "run",
    active: ["set", "app"],
    packet: { edge: "set-app", label: "60 × 3" },
  });

  s.prop("code", "passed", "176 of 180", "success");
  s.step({
    title: "First, what code can check",
    narrative: "Is the price right? Is there a link? Shorter than 80 words? No promise like *“guaranteed”*? For such things a few lines of **code** are enough.",
    insight: "Code is fast, costs nothing and always says the same. Take it wherever it works.",
    code: "code",
    active: ["app", "code"],
    packet: { edge: "app-code", label: "€15? yes" },
  });

  if (agent) {
    s.mem("the way there", "find_room → check_price → book", "ref").mem("booking system", "room 12, 2 nights: is it there?", "new");
    s.step({
      title: "An agent: check what it did",
      narrative: "The helper can also **book rooms**. *“Your room is booked!”* sounds good, but is it true? The test looks into the booking system: room 12, two nights, one entry, not two.",
      insight: "Look at the **end result**, not at each step. Many ways are fine. Only check the way itself for things like *never pays without asking*, or *not 40 calls*.",
      code: "path",
      active: ["app", "code"],
      packet: { edge: "app-code", label: "is it booked?" },
    });
  }

  s.prop("judge", "passed", unfair ? "92%" : "162 of 180", unfair ? "warning" : "success").mem("question for the judge", "“Does it answer the question, using only facts from the hotel pages? yes / no, and why”", "ref");
  s.step({
    title: "Then a judge for the rest",
    narrative: "*Is it friendly? Does it really answer the question?* Code can't tell. A **second model** reads question and answer and decides: **yes or no**, with a reason.",
    insight: "This is an **LLM judge**. Ask one clear question at a time. *“Give 1 to 10 points”* sounds exact, and it's mostly a feeling.",
    code: "judge",
    active: ["app", "judge"],
    packet: { edge: "app-judge", label: "really helpful?" },
  });

  if (unfair) {
    s.prop("judge", "passed", "74%, not 92%", "danger").mem("the judge likes", "long answers", "error");
    s.step({
      title: "The judge likes long answers",
      narrative: "92% passed? Jonas gets suspicious. In a test with cut-off nonsense, long texts passed too. New rule for the judge: *“Length doesn't count. Quote the sentence that answers the question.”* Now it's **74%**.",
      insight: "Judges have weak spots: they like long texts, the first of two answers, and texts that sound like their own.",
      code: "unfair",
      active: ["judge", "dev"],
    });
  }

  s.prop("person", "checked", "50", "accent").mem("same opinion", unfair ? "44 of 50, after the fix" : "46 of 50", "new");
  s.step({
    title: "Who checks the judge?",
    narrative: `Lena reads **50 answers** and decides, without seeing the judge's opinion. In ${unfair ? "44" : "46"} of 50, both say the same. That's good enough. The ${unfair ? "six" : "four"} others show Jonas what the judge doesn't understand yet.`,
    insight: "A judge nobody has checked is just one more model with an opinion.",
    code: "calibrate",
    active: ["judge", "person"],
    packet: { edge: "judge-person", label: "50 answers" },
  });

  const now = worse ? "53 of 60" : "54 of 60";
  s.prop("gate", "new version", now, "success").metric("right each time", `${now}, was 51`, { tone: "success", bar: 0.9 });
  s.step({
    title: "Compare with the old version",
    narrative: `The old version got **51 of 60** right in all three tries. The new one gets **${worse ? "53" : "54"}**. The number alone means little. The comparison does.`,
    insight: "Two or three cases can still be chance. Look at the ones that changed, one by one. That tells you more than the total.",
    code: "compare",
    active: ["code", "judge", "gate"],
    packet: { edge: "code-gate", label: "176 of 180" },
    traffic: [{ edge: "judge-gate", label: unfair ? "after the fix" : "162 of 180", delay: 0.2 }],
  });

  if (worse) {
    s.prop("gate", "questions on pets", "9 → 4 of 10", "danger");
    s.metric("pets", "4 of 10, was 9", { tone: "danger", bar: 0.4 });
    s.step({
      title: "Better in total, bad for dog owners",
      narrative: "Jonas looks at the **groups**. Questions on pets fell from 9 to **4 of 10**. The friendly new line makes it say *“Of course, we love animals!”* and leave out the €15. The gate stays **closed**.",
      insight: "An average hides the people you've just let down. Always look at groups: topics, languages, long and short questions.",
      code: "groups",
      active: ["gate", "dev"],
    });
    s.prop("dev", "changed", "“always name the price”", "accent").prop("gate", "questions on pets", "9 of 10", "success").prop("gate", "new version", "55 of 60", "success").metric("pets", "9 of 10", { tone: "success", bar: 0.9 }).metric("right each time", "55 of 60, was 51", { tone: "success", bar: 0.92 });
  }

  s.prop("live", "version", "new, 10% of guests", "success");
  s.step({
    title: "The gate opens",
    narrative: `${worse ? "Jonas adds *“always name the price”* and tests again: 55 of 60, and pets are back at 9. " : ""}These tests run by themselves with **every change**: a new prompt, a new model, new documents. Only if it's not worse does it go live, first for 10% of the guests.`,
    insight: "Now Jonas can try a new model on the day it comes out, and know by the evening if it's better.",
    code: "gate",
    active: ["gate", "live"],
    packet: { edge: "gate-live", label: "10% of guests", tone: "success" },
  });

  s.prop("live", "thumbs down", "7 of 900", "warning").prop("set", "questions", "67", "success");
  s.step({
    title: "Guests write the next tests",
    narrative: "Seven of 900 guests click 👎. Jonas reads these talks. Somebody asked about **e-bikes**, and nobody had thought of that. The seven go into the test set.",
    insight: "That's the loop that makes AI apps good: look at real talks, find mistakes, turn them into tests, fix, repeat.",
    code: "live",
    active: ["live", "set"],
  });
  return s.steps;
}

function buildAnti(): SimStep[] {
  const s = new Scene();
  s.infra("dev", 0, 0, { caption: "developer", title: "Jonas", icon: "user", props: [{ key: "tried", value: "0 questions" }] });
  s.infra("app", 0, 0, { caption: "changed quickly", title: "Hotel helper", icon: "bot", props: [{ key: "version", value: "new" }] });
  s.infra("live", 0, 0, { caption: "real guests", title: "Live", icon: "globe", props: [{ key: "version", value: "old" }] });
  s.infra("boss", 0, 0, { caption: "gets the mails", title: "Hotel manager", icon: "mail", props: [{ key: "complaints", value: "0" }] });
  s.edge("dev-app", "dev", "app", { label: "tries it out" });
  s.edge("app-live", "app", "live", { label: "straight out", variant: "chaos" });
  s.edge("live-boss", "live", "boss", { label: "complaints", variant: "chaos" });

  s.prop("dev", "tried", "3 questions", "warning");
  s.step({
    title: "Three questions, looks good",
    narrative: "Jonas asks three things that come to mind. The answers sound friendly. *“Much better!”*",
    insight: "People call this a **vibe check**. It's fine for the first hour, and not for a launch.",
    code: "cases",
    active: ["dev", "app"],
    packet: { edge: "dev-app", label: "hello?" },
    traffic: [{ edge: "dev-app", label: "sounds nice", tone: "success", reverse: true, delay: 0.7 }],
  });

  s.prop("live", "version", "new, everybody", "danger");
  s.step({
    title: "Out to everybody",
    narrative: "The new prompt goes live at once, for **all** guests. There's no number for the old version, so there's nothing to compare it with.",
    insight: "Without a *before*, there's no *better*.",
    code: "why",
    active: ["app", "live"],
    packet: { edge: "app-live", label: "all guests", tone: "warning" },
  });

  s.mem("dogs", "“Of course!” (€15 not mentioned)", "error");
  s.step({
    title: "Friendly, and wrong",
    narrative: "*“Of course you can bring your dog, we love animals!”* The €15 a night is missing. Nothing crashes, and no alarm goes off. It just **sounds good**.",
    insight: "Normal software fails loudly. AI apps fail politely.",
    code: "code",
    active: ["live"],
  });

  s.prop("boss", "complaints", "31", "danger");
  s.metric("until somebody noticed", "9 days", { tone: "danger", bar: 1 });
  s.step({
    title: "The guests find the mistake",
    narrative: "After **nine days**, 31 people argue about their bill. That's how the hotel finds out.",
    insight: "Your users are testing for you now. They didn't sign up for that.",
    code: "cases",
    active: ["live", "boss"],
    packet: { edge: "live-boss", label: "what's this €15?", tone: "danger" },
  });

  s.prop("dev", "tried", "fixes dogs, breaks pool", "danger");
  s.step({
    title: "One hole closed, another one open",
    narrative: "Jonas adds a sentence about dogs. That's fixed. But now the helper gives the **pool** a price too, and the pool is free. Nobody notices, again.",
    insight: "With each fix the fear grows. In the end, nobody dares to touch the prompt.",
    code: "why",
    active: ["dev", "app", "live"],
    packet: { edge: "dev-app", label: "one more line", tone: "warning" },
    traffic: [{ edge: "app-live", label: "pool: €15?", tone: "danger", delay: 0.6 }],
  });
  return s.steps;
}

export const evals: PatternDefinition = {
  ...lessonInfo("evals"),
  intent: "Find out if a new version of an AI app is really better: run many real questions, check each answer, and compare with the old version.",
  controls: [
    { type: "toggle", key: "unfair", label: "An unfair judge", icon: "scale" },
    { type: "toggle", key: "worse", label: "Worse for some", icon: "bug" },
    { type: "toggle", key: "agent", label: "It can also book", icon: "tool" },
  ],
  defaultConfig: { unfair: false, worse: false, agent: false },
  build,
  layout: "auto",
  theory: {
    picture: "Like a driving test: the same tasks for everyone, and clear rules for pass or fail.",
    ideas: [
      { name: "Test set", what: "Real questions, each with what a good answer must contain. Bad answers from real life are added later.", on: ["cases", "live"] },
      { name: "More than one try", what: "The same question can get a different answer each time. So ask it a few times and count how often it's right.", on: ["run"] },
      { name: "Exact checks", what: "Is the price right? Is the form valid? A simple program can check this: fast, cheap and always the same.", on: ["code", "path"] },
      { name: "Model as judge", what: "Another model reads the rest and answers one yes-or-no question. Compare it with people first: judges often like long answers.", on: ["judge", "calibrate", "unfair"] },
      { name: "Compare", what: "One score says little. Look at the difference from the old version, in total and for each group of users.", on: ["why", "compare", "groups", "gate"] },
    ],
  },
  anti: { title: "Try three and ship", build: buildAnti },
  guide: {
    useWhen: [
      "You change prompts, models or documents, and want to know **before** your users if it got worse.",
      "The answer is text, so *is it equal to this?* doesn't work.",
      "Two people in the team argue about which version is better.",
    ],
    avoidWhen: [
      "There's one right answer, as in a calculation. A normal unit test is better and cheaper.",
      "Don't wait for the perfect test set. Twenty real cases today beat five hundred next quarter.",
      "Don't trust public rankings alone. They say which model is good in general, not which is good for your hotel.",
    ],
    related: [
      { id: "prompts", note: "The thing that changes most often, and needs these tests most." },
      { id: "monitoring", note: "Watching the live system: speed, errors, costs." },
      { id: "canary", note: "Show the new version to a few people first." },
      { id: "hybridSearch", note: "How to test the search on its own." },
    ],
  },
  interview: {
    pitch:
      "I build a set of **real questions**, each with what a good answer must contain. Every change runs through it, several times per question, because the answers vary. What can be checked exactly, I check in **code**. For the rest I use a **model as judge**, with one clear yes-or-no question, and I compare the judge with people first. I look at the difference to the old version, also by group. If it's not worse, it goes live for a few users. Bad answers from real life become new test cases.",
    followUps: [
      {
        level: "beginner",
        q: "Why can't I use normal unit tests?",
        a: "For the normal code around the model, you can and should. But the answer of a model has other words each time, and many answers are right. So you check **properties**: is the price in it, is it based on the page, is it polite? And you count how often that's true.",
      },
      {
        level: "beginner",
        q: "How many test cases do I need?",
        a: "Start with 20 to 50. If a change is big, you'll see it even with a few. For small differences you need hundreds, because two or three cases can be chance. More important than the number is that they're real and that hard ones are among them.",
      },
      {
        level: "experienced",
        q: "How do you make an LLM judge that you can trust?",
        a: "One question per judge, yes or no, with a clear rule and two or three examples. It gives the reason first and then the decision. Then I compare it with people on 50 to 100 cases, and look at both kinds of mistakes: good answers it rejects and bad ones it lets through. For two versions side by side, I also swap the order. I repeat that when the judge's model changes.",
      },
      {
        level: "experienced",
        q: "How do you test RAG?",
        a: "In two parts. **Search**: is the right page among the first few? For that I need questions with their right page. **Answer**: is every sentence supported by the pages, and is the question answered? If an answer is wrong, I know which part to fix. I also test questions whose answer isn't in the documents. It should say so.",
      },
      {
        level: "senior",
        q: "How do you test an agent that takes 30 steps?",
        a: "First the **end result**: did the booking, the file or the fix really come out right? Each test starts in a clean test system. Then a few rules for the way: forbidden actions, number of steps, cost. I don't compare step by step, because there are many good ways. I run each task several times and look at how often **all** tries succeed, since users need it to work every time.",
      },
      {
        level: "senior",
        q: "All your tests are green and the users complain. What now?",
        a: "Then my set doesn't look like real life. I read a sample of live talks, a hundred or so, and sort the mistakes into groups. That gives new cases. I also check if the judge measures what users care about. A test set needs care: remove old cases, add new ones, and keep a part that nobody tunes the prompt on.",
      },
    ],
    tradeoffs: [
      "More cases and more tries give a surer result, and cost money and time with every change.",
      "A judge is quick and cheap compared with people, but it has its own tastes. Check it again and again.",
      "If you tune the prompt on the same 60 questions for months, it gets good at exactly these 60.",
    ],
    numbers: [
      "60 questions × 3 tries = 180 answers for each version",
      "Right 9 times out of 10: three tries in a row are right only 0.9³ ≈ 73% of the time",
      "Lena and the judge agree in 46 of 50 cases = 92%",
    ],
  },
  refactor: [
    {
      title: "Collect real questions",
      narrative: "Sixty questions from guests, each with what a good answer must have.",
      insight: "Fixes the three questions that came to mind: now it's the same exam for each version.",
      code: "cases",
      add: ["set"],
      wire: ["set-app"],
    },
    {
      title: "Check what's exact in code",
      narrative: "Prices, links, length, forbidden words.",
      insight: "Fixes the missing €15. A line of code finds it in a second.",
      code: "code",
      add: ["code"],
      wire: ["app-code"],
    },
    {
      title: "Let a judge read the rest",
      narrative: "One clear question, yes or no. Lena checks a sample.",
      insight: "Now *friendly* and *helpful* have numbers too, and somebody has checked the judge.",
      code: "judge",
      add: ["judge", "person"],
      wire: ["app-judge", "judge-person"],
    },
    {
      title: "Put a gate before the guests",
      narrative: "Worse than before? Then it stays here.",
      insight: "Fixes the nine days and the 31 mails: the mistake is found before anybody sees it.",
      code: "gate",
      cut: ["app-live", "live-boss", "boss"],
      add: ["gate"],
      wire: ["code-gate", "judge-gate", "gate-live"],
    },
  ],
};
