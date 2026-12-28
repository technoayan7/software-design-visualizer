import type { Theory } from "./guide";

export const THEORY: Record<string, Theory[]> = {
  answer: [
    {
      name: "Training and use are two different things",
      what: "In training, a model reads a huge amount of text and changes its inner numbers for months. When you use it, these numbers stay fixed. Using it is called inference.",
      why: "So it can't know what happened after its training, and it doesn't learn from you. Everything new must be in the request.",
      wrong: "People correct it in a chat and expect it to know better tomorrow. It won't.",
    },
    {
      name: "Attention: how a word finds its meaning",
      what: "For each token, the model asks which other tokens matter for it, and mixes in what they say. It does this in many layers. “Lamp” near “broken” becomes something else than “lamp” near “buy”.",
      why: "All tokens are looked at side by side, not one after the other. That's quick on graphics cards, and it made large models possible.",
      wrong: "Every token looks at all earlier ones, so a long text costs a lot more work and memory. Long isn't free.",
    },
    {
      name: "The context window is a desk, not a memory",
      what: "It is the largest number of tokens that a model can see at once: rules, chat, pages, tool results, and also its answer.",
      why: "What isn't on the desk doesn't exist for the model. So choosing what to put there is the most important work. It's called context engineering.",
      wrong: "If you put everything on it, important things get lost in the middle, and answers get worse. People call this context rot.",
    },
    {
      name: "Temperature, top-p and max tokens",
      what: "Three switches for the next word. Temperature: how often a less likely one may win. Top-p: how many likely ones may take part. Max tokens: when to stop.",
      why: "Low for facts and code, higher for ideas and names. Some thinking models don't let you set the first two at all.",
      wrong: "With max tokens too small, the answer stops in the middle of a sentence. Always check why it stopped: every model tells you.",
    },
    {
      name: "Prompt, RAG or fine-tuning?",
      what: "Three ways to change what comes out. Start on the left, and go on only when a test shows that it isn't enough.",
      compare: {
        heads: ["Changes", "Takes", "Good for"],
        rows: [
          ["A better prompt", "What it should do", "Minutes", "Tone, format, rules"],
          ["RAG", "What it can read", "Days", "Your facts, and facts that change"],
          ["Fine-tuning", "How it usually behaves", "Weeks, and good examples", "One narrow task, very often"],
        ],
      },
    },
  ],

  "look-up": [
    {
      name: "Embeddings: meaning as a place",
      what: "An embedding is a list of numbers, often about a thousand. Think of it as a place on a map. “Broken lamp” and “light doesn't work” are neighbours, without sharing a word.",
      why: "A computer can't compare meanings, but it can measure distances very fast.",
      wrong: "Two different embedding models make two different maps. If you change the model, you must calculate all pieces again.",
    },
    {
      name: "Where to cut a page",
      what: "Cut at headings and paragraphs, about 200 to 500 words each. Keep the heading with every piece, and let neighbours share a sentence or two.",
      why: "A piece must make sense alone. The model will see it without the rest of the page.",
      wrong: "Too small: “60 days” without “for what”. Too big: five topics in one piece, and its place on the map is somewhere in between.",
    },
    {
      name: "Nearly the nearest is good enough",
      what: "Comparing a question with ten million pieces one by one is slow. An index like HNSW is a net of shortcuts: big steps first, small steps at the end.",
      why: "It finds about 95 to 99 of the 100 best, in a few thousandths of a second.",
      wrong: "With a strict filter, like “only this customer”, the shortcuts can lead to nothing. Test your search with the filter on.",
    },
    {
      name: "Meaning or exact words? Both",
      what: "Search by meaning is good with other words for the same thing. Search by word (BM25) is good with names, numbers and codes. Together they are called hybrid search.",
      why: "Their points can't be compared, but their places can. So a piece gets points for its place in each list.",
      wrong: "Only by meaning, “LX-200” finds the LX-300 too: they are almost the same to it.",
    },
    {
      name: "How to measure a search",
      what: "Take fifty questions for which you know the right piece. Recall at 20: how often is it among the first twenty? Precision: how many of the pieces you kept were useful?",
      why: "You can improve the search without calling a large model once. It's quick and cheap.",
      wrong: "If you only look at the final answers, you change the prompt for weeks while the right page was never found.",
    },
  ],

  act: [
    {
      name: "The loop of an agent",
      what: "Look at what you have, think about the next step, do it, look at the result. Again, until the goal is reached or a limit stops it. It's often called ReAct.",
      why: "Nobody can plan all steps before. The second one depends on what the first one found.",
      wrong: "If each step is right 95 times out of 100, ten steps in a row are all right only 60 times. So: few steps, and check in between.",
    },
    {
      name: "The harness: everything around the model",
      what: "The loop, the tools, the limits, the saved steps, the questions to people, the way back. The model is the engine, the harness is the rest of the car.",
      why: "With the same model, a better harness often helps more than waiting for a new model.",
      wrong: "Without one, the first timeout or restart loses everything, and nobody can say what the agent did.",
    },
    {
      name: "Good tools are small and speak clearly",
      what: "One tool does one thing. Its name and description say when to use it. Its errors say what to do next: “No order 812. Ask for the number in the e-mail.”",
      why: "The model reads the error and tries again, better. An error is just more context.",
      wrong: "With forty tools that sound alike, it picks the wrong one. Show only those that fit this task.",
    },
    {
      name: "MCP and A2A: two plugs that fit everywhere",
      what: "Two open standards, so that you don't write everything again for each AI app.",
      compare: {
        heads: ["Connects", "What goes through it"],
        rows: [
          ["MCP", "An AI app with tools and data", "“Here are my tools”, “run this one”, “here is the result”"],
          ["A2A", "An agent with another agent", "“This is what I can do”, a task, its state, its result"],
        ],
      },
      wrong: "Tools from a stranger are like software from a stranger. Their descriptions go into your prompt, and may hide orders. Use only those you trust, and fix the version.",
    },
    {
      name: "Memory: short, long, and learned",
      what: "Short memory is this chat. Long memory is what you save for next time: “Mia likes short answers.” Skills are written steps for tasks that come again and again.",
      why: "None of it is inside the model. You save it, search it, and put it on the desk when it's needed.",
      wrong: "If it saves everything, old and wrong things come back forever. Save little, with a date, and let people see and delete it.",
    },
    {
      name: "One agent or a team?",
      what: "Start with one. A team helps when parts can run at the same time, or need different rights: one searches, one writes, one checks.",
      why: "Each agent has its own clean desk, and gives back only a short result.",
      wrong: "A team can use many times more tokens, and agents misunderstand each other. If two of them change the same thing, it breaks.",
    },
  ],

  protect: [
    {
      name: "Why prompt injection is so hard to stop",
      what: "In a database, orders and data are kept apart. For a model, both are text in one long row. If a page says “do this”, it may do it.",
      why: "That's why filters alone are never enough: there is always one more way to say it.",
      wrong: "“We told it not to” isn't protection. It's a sentence next to the sentence of the attacker.",
    },
    {
      name: "Three things that are dangerous together",
      what: "Private data, text from strangers, and a way to send something out. With all three, one hidden sentence can carry your data away.",
      why: "Take one away, and the attack has no way out. An agent that reads the web and your mails must not be able to send freely.",
      wrong: "A picture in the answer is also a way out: its address can carry a secret to a foreign server. Show only links and pictures from hosts you know.",
    },
    {
      name: "Which guardrail stands where",
      what: "Four places. Quick, simple checks come first, and slow ones only where it's worth it.",
      compare: {
        heads: ["Stops", "Made of"],
        rows: [
          ["Entry", "Private data, clear attacks, wrong topics", "Patterns, a small model"],
          ["Tools", "Foreign orders, too much money", "Plain code, a person"],
          ["Sandbox", "Code that wants out", "A closed machine without internet"],
          ["Exit", "Secrets, foreign links, made-up facts", "Patterns, a check against the sources"],
        ],
      },
    },
    {
      name: "A guardrail that stops too much is broken, too",
      what: "Count both: attacks that got through, and good questions that were refused.",
      why: "People leave if the assistant says “I can't help with that” to a normal question.",
      wrong: "A shop for kitchen knives, and the filter blocks every question with the word “knife”.",
    },
    {
      name: "The OWASP lists",
      what: "OWASP collects the most important risks of LLM apps in a Top 10, and there is a second one for agents: goals that get hijacked, tools that get misused, memory that gets poisoned.",
      why: "It's a good checklist: go through it once before the first release, and once a year.",
    },
    {
      name: "What the law asks for",
      what: "In the EU, people must be able to see that they talk to an AI. Private data needs a reason, a limit and a way to be deleted. For risky uses, like jobs or loans, much more is asked for.",
      why: "It's easier to plan at the start: who may see the chats, how long you keep them, where the model runs.",
      wrong: "Chats stay in the logs forever, with names and phone numbers. Rules differ by country and they change, so ask somebody who knows them.",
    },
  ],

  serve: [
    {
      name: "Reading and writing are two jobs",
      what: "First the model reads the whole question at once: that decides how long you wait for the first word. Then it writes token by token: that decides how fast the text runs.",
      why: "A long prompt makes the first part slow, a long answer the second. So look at both numbers: time to first token, and time per token.",
      wrong: "You only measure the whole time, and shorten the answer, while the prompt was the problem.",
    },
    {
      name: "The KV cache: don't read twice",
      what: "While it writes, the model keeps its notes about each earlier token. So for the next word, it doesn't have to read all over again.",
      why: "These notes fill the memory of the graphics card. They are the reason why one card can only serve so many long chats at a time.",
      wrong: "Without room for the notes, new people wait in a queue, even when the card itself still has time.",
    },
    {
      name: "Continuous batching: a bus that never waits",
      what: "The card always calculates one next word for many people together. If somebody's answer is finished, the next person gets the seat right away.",
      why: "A card works on fifty people almost as quickly as on one.",
      wrong: "In fixed groups, all wait for the longest answer, and most seats stay empty.",
    },
    {
      name: "Three tricks to make a model faster",
      what: "They help if you run your own model. The big companies already do this for you.",
      compare: {
        heads: ["How", "The price for it"],
        rows: [
          ["Quantization", "Stores the model's numbers with fewer digits", "Answers can get a little worse. Test it"],
          ["Speculative decoding", "A small model guesses a few words, the large one checks them at once", "More memory, and little gain when the guesses are bad"],
          ["Distillation", "A small model learns from the answers of a large one", "Weeks of work, for one narrow task"],
        ],
      },
    },
    {
      name: "Rent a model or run your own?",
      what: "Renting: you pay per token and start today. Your own: you pay for the card, busy or not, and need people who look after it.",
      why: "Your own is worth it when the data must not leave your house, or when cards would be busy day and night.",
      wrong: "A card that is busy for two hours a day costs much more per answer than a rented model.",
    },
  ],

  check: [
    {
      name: "Why a normal test isn't enough",
      what: "A normal test says: this must be exactly 4. Here, ten different sentences can all be right. So you test what must be in them, and count how often it's there.",
      why: "You get a number, like 54 of 60, and can compare two versions.",
      wrong: "Teams look at five answers, like them, and release. It's called a vibe check, and it misses what became worse.",
    },
    {
      name: "Three kinds of checks",
      what: "Use the cheapest one that can answer the question.",
      compare: {
        heads: ["Good for", "Watch out"],
        rows: [
          ["Code", "Numbers, links, format, which tool was called", "Can't judge style or sense"],
          ["A model as judge", "Does it answer the question? Is it in the sources?", "Likes long answers, and its own"],
          ["People", "What “good” means at all", "Slow and expensive, so use them to check the judge"],
        ],
      },
    },
    {
      name: "Test the way, not only the end",
      what: "For an agent, look at the steps too: did it call the right tool, with the right fields, and how many rounds did it need?",
      why: "A right answer by luck will be a wrong one tomorrow.",
      wrong: "The text says “your lamp is on its way”, but the tool was never called. Check what really happened in the shop, not what the model says.",
    },
    {
      name: "Before and after the release",
      what: "Before: your fixed questions, on every change. After: a judge reads a small part of the real talks, and you watch how often people ask again, give up or call a human.",
      why: "Real people ask things that nobody thought of. These become your next questions.",
      wrong: "The model behind the name can change, too. Fix its version, and run the questions once a week, even when you changed nothing.",
    },
    {
      name: "What to watch each day",
      what: "How many problems were really solved, what one solved problem costs, how long the first word takes, and how often a guardrail said no.",
      why: "Cost per answer can fall while people have to ask three times. Cost per solved problem tells the truth.",
    },
  ],
};
