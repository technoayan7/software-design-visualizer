import type { PatternSnippets } from "../types";

const code = {
  python: `
CASES = [  # real questions, and what a good answer must have «cases»
    {"ask": "Can I bring my dog?", "must": "15 euro", "group": "pets"},
    {"ask": "Is the cat welcome too?", "must": "15 euro", "group": "pets"},
    {"ask": "How much is the pool?", "must": "free", "group": "pool"},
    {"ask": "When is breakfast?", "must": "7 to 10", "group": "food"}]
FACTS = {"dog": "Dogs are welcome, 15 euro a night.", "cat": "Cats are welcome, 15 euro a night.",
         "pool": "The pool is free.", "breakfast": "Breakfast is from 7 to 10."}

def app(version, ask, attempt):  # scripted; a real one calls a model, so answers vary «why»
    fact = next(f for word, f in FACTS.items() if word in ask)
    if version == "old": return "No idea." if "cat" in ask else fact
    if version == "friendly" and "15" in fact: return "Of course, we love animals! " * 3
    return "With pleasure! " + fact

def check(case, answer): return case["must"] in answer and len(answer.split()) < 80  # exact things «code»
def judge(case, answer):  # a second model, one question, yes or no «judge»
    return "pleasure" in answer or "are" in answer or "is" in answer
def judge_unfair(case, answer): return len(answer) > 60  # likes long answers «unfair»

def run(version, tries=3):  # once is luck «run»
    good = {}
    for case in CASES:
        answers = [app(version, case["ask"], n) for n in range(tries)]
        good[case["ask"]] = all(check(case, a) and judge(case, a) for a in answers)
    return good

def by_group(good):  # an average hides the people you let down «groups»
    return {g: sum(good[c["ask"]] for c in CASES if c["group"] == g) for g in ("pets", "pool", "food")}
def gate(old, new):  # not worse in any group, or it stays here «gate»
    return sum(new.values()) >= sum(old.values()) and all(by_group(new)[g] >= n for g, n in by_group(old).items())

people = {"Dogs are welcome, 15 euro a night.": True, "No idea.": False}
print("judge and people agree:", sum(judge({}, a) == p for a, p in people.items()), "of", len(people)) «calibrate»
print("unfair judge on nonsense:", judge_unfair({}, "bla " * 30))
old = run("old")
for version in ("friendly", "friendly + price"):  # always against the old one «compare»
    new = run(version)
    print(version, "|", sum(new.values()), "of 4, before", sum(old.values()), "|", by_group(new), "| ship:", gate(old, new))
bookings = [("room 12", 2)]  # an agent: look at the end result, not at its words «path»
print("really booked, once:", bookings.count(("room 12", 2)) == 1)
CASES.append({"ask": "Where can I charge an e-bike?", "must": "garage", "group": "new"})  # from a real guest «live»
`,
  go: `
package main

import ("fmt"; "strings")

type Case struct{ Ask, Must, Group string }
var cases = []Case{ // real questions, and what a good answer must have «cases»
	{"Can I bring my dog?", "15 euro", "pets"}, {"Is the cat welcome too?", "15 euro", "pets"},
	{"How much is the pool?", "free", "pool"}, {"When is breakfast?", "7 to 10", "food"}}
var facts = map[string]string{"dog": "Dogs are welcome, 15 euro a night.", "cat": "Cats are welcome, 15 euro a night.",
	"pool": "The pool is free.", "breakfast": "Breakfast is from 7 to 10."}

func app(version, ask string) string { // scripted; a real one calls a model, so answers vary «why»
	fact := ""
	for word, f := range facts { if strings.Contains(ask, word) { fact = f } }
	if version == "old" && ask == cases[1].Ask { return "No idea." }
	if version == "friendly" && strings.Contains(fact, "15") { return "Of course, we love animals!" }
	return fact
}
func check(c Case, a string) bool { return strings.Contains(a, c.Must) && len(a) < 400 } // exact things «code»
func judge(a string) bool { return a != "No idea." } // a second model, one question, yes or no «judge»
func unfair(a string) bool { return len(a) > 60 } // likes long answers «unfair»

func run(version string) (total int, groups map[string]int) {
	groups = map[string]int{}
	for _, c := range cases {
		good := true
		for range 3 { a := app(version, c.Ask); good = good && check(c, a) && judge(a) } // once is luck «run»
		if good { total++; groups[c.Group]++ } // an average hides the people you let down «groups»
	}
	return
}
func main() {
	fmt.Println("judge and people agree:", judge("Dogs are welcome.") && !judge("No idea.")) «calibrate»
	fmt.Println("unfair judge on nonsense:", unfair(strings.Repeat("bla ", 30)))
	old, before := run("old")
	for _, v := range []string{"friendly", "friendly + price"} { // always against the old one «compare»
		now, groups := run(v)
		ship := now >= old // not worse in any group, or it stays here «gate»
		for g, n := range before { ship = ship && groups[g] >= n }
		fmt.Println(v, "|", now, "of 4, before", old, "|", groups, "| ship:", ship)
	}
	fmt.Println("really booked, once:", map[string]int{"room 12": 1}["room 12"] == 1) // an agent: the end result counts «path»
	cases = append(cases, Case{"Where can I charge an e-bike?", "garage", "new"}) // from a real guest «live»
}
`,
  yaml: `
# Runs with every change to the prompt, the model or the documents. «why»
name: hotel-helper
cases: cases/*.yaml            # 60 real questions «cases»
tries: 3 «run»

checks:
  - { kind: code, rule: contains_must_have } «code»
  - { kind: code, rule: max_words, value: 80 }
  - kind: judge «judge»
    model: another-model
    question: |
      Does the answer really answer the question,
      using only facts from the hotel pages?
      Quote the sentence first. Then: yes or no.
      Length doesn't count. «unfair»
    checked_by_people: { sample: 50, agree_at_least: 0.9 } «calibrate»
  - { kind: end_state, rule: exactly_one_booking } «path»

ship_if: «gate»
  compared_with: live_version «compare»
  total: not_worse
  every_group: not_worse «groups»
  cost_per_answer_cent: { max: 2 }

then:
  live_for: 10%
  add_to_cases: [thumbs_down, asked_a_person] «live»
`,
};

const anti = {
  python: `
def app(ask):
    if "dog" in ask: return "Of course you can bring your dog, we love animals!"  # 15 euro? «quiet»
    return "Hello! How can I help?"

for ask in ("hello?", "are you nice?", "tell me a joke"):  # what came to mind «vibe»
    print("looks good:", app(ask))

live = app  # for everybody, at once «ship»
bills = [live("can I bring my dog?") for _ in range(31)]
print("mails after 9 days:", sum("15 euro" not in b for b in bills)) «complain»

def app_fixed(ask):  # dogs are right now, and the pool is wrong «whack»
    return "That is 15 euro." if "dog" in ask or "pool" in ask else app(ask)
print("dog:", app_fixed("dog?"), "| pool:", app_fixed("pool?"), "(it's free)")
`,
  go: `
package main

import ("fmt"; "strings")

func app(ask string) string {
	if strings.Contains(ask, "dog") { return "Of course you can bring your dog, we love animals!" } // 15 euro? «quiet»
	return "Hello! How can I help?"
}
func appFixed(ask string) string { // dogs are right now, and the pool is wrong «whack»
	if strings.Contains(ask, "dog") || strings.Contains(ask, "pool") { return "That is 15 euro." }
	return app(ask)
}

func main() {
	for _, ask := range []string{"hello?", "are you nice?", "tell me a joke"} { // what came to mind «vibe»
		fmt.Println("looks good:", app(ask))
	}
	live, mails := app, 0 // for everybody, at once «ship»
	for range 31 { if !strings.Contains(live("can I bring my dog?"), "15 euro") { mails++ } }
	fmt.Println("mails after 9 days:", mails) «complain»
	fmt.Println("dog:", appFixed("dog?"), "| pool:", appFixed("pool?"), "(it's free)")
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
