import type { PatternSnippets } from "../types";

const code = {
  python: `
MODELS = {"easy": ["small", "backup"], "hard": ["large", "backup"]}  # a new model is one changed line «swap»
CENT = {"small": 0.1, "large": 2.0, "backup": 2.4}
LIMIT = {"support": 4000, "reports": 1000}  # cents a day for each app «budget»
down, spent, book, answers = set(), {"support": 0, "reports": 0}, [], {}

def alike(a, b):  # a real one compares embeddings
    a, b = set(a.lower().split()), set(b.lower().split())
    return len(a & b) / len(a | b)

def from_cache(question):  # an answer we already have «cache»
    if any(c.isdigit() for c in question) or "my " in question: return None  # orders, accounts: never «danger»
    best = max(answers, key=lambda q: alike(q, question), default=None)
    return answers[best] if best and alike(best, question) > 0.6 else None  # nearly the same question «same»

def provider(model, question):  # scripted; a real one streams word by word «call»
    if model in down: raise ConnectionError
    return f"[{model}] answer"

def ask(app, question, task="easy", batch=False):  # the only door; no app knows a provider «door»
    if hit := from_cache(question): return hit + " (saved)"
    if spent[app] >= LIMIT[app]: return "limit reached, please wait"
    if spent[app] >= 0.8 * LIMIT[app]: task = "easy"  # nearly empty: only the small model «over»
    for model in MODELS[task]:  # easy to small, hard to large «route»
        try: text = provider(model, question)
        except ConnectionError: continue  # the next provider «fallback»
        cent = CENT[model] * (0.5 if batch else 1)  # what can wait is often half price «batch»
        spent[app] += cent
        book.append((app, model, cent))  # who, what, how much «log»
        answers[question] = text
        return text
    return "sorry, please try again later"

print(ask("support", "how long does delivery take"))
print(ask("support", "how long does a delivery take"))
print(ask("support", "cancel order 12"), "|", ask("support", "cancel order 13"))
print(ask("support", "is this allowed in our contract", "hard"))
down.add("large")
print(ask("support", "what does page nine of the contract say", "hard"), "<- provider A is down")
spent["support"] = 3900
print(ask("support", "one more hard thing", "hard"), "<- the limit is close")
for n in range(400): ask("reports", f"text {n}", batch=True)
print("the night job:", round(sum(c for a, _, c in book if a == "reports"), 1), "cents for 400 texts")
`,
  go: `
package main

import ("errors"; "fmt"; "strings")

var models = map[string][]string{"easy": {"small", "backup"}, "hard": {"large", "backup"}} // one changed line «swap»
var cent = map[string]float64{"small": 0.1, "large": 2, "backup": 2.4}
var limit = map[string]float64{"support": 4000, "reports": 1000} // cents a day for each app «budget»
var down, spent, answers = map[string]bool{}, map[string]float64{}, map[string]string{}
var book []string

func key(q string) string { return strings.ReplaceAll(strings.ToLower(q), " a ", " ") } // real: embeddings «same»
func fromCache(q string) (string, bool) { // an answer we already have «cache»
	if strings.ContainsAny(q, "0123456789") { return "", false } // orders, accounts: never «danger»
	return answers[key(q)], answers[key(q)] != ""
}
func provider(model, q string) (string, error) { // scripted; a real one streams word by word «call»
	if down[model] { return "", errors.New("no answer") }
	return "[" + model + "] answer", nil
}
func ask(app, q, task string, batch bool) string { // the only door; no app knows a provider «door»
	if a, ok := fromCache(q); ok { return a + " (saved)" }
	if spent[app] >= limit[app] { return "limit reached, please wait" }
	if spent[app] >= 0.8*limit[app] { task = "easy" } // nearly empty: only the small model «over»
	for _, m := range models[task] { // easy to small, hard to large «route»
		text, err := provider(m, q)
		if err != nil { continue } // the next provider «fallback»
		price := cent[m]
		if batch { price /= 2 } // what can wait is often half price «batch»
		spent[app] += price
		book = append(book, app+" "+m) // who, what, how much «log»
		answers[key(q)] = text
		return text
	}
	return "sorry, please try again later"
}
func main() {
	for _, q := range []string{"how long does delivery take", "how long does a delivery take", "cancel order 12", "cancel order 13"} { fmt.Println(ask("support", q, "easy", false)) }
	fmt.Println(ask("support", "is this allowed in our contract", "hard", false))
	down["large"] = true
	fmt.Println(ask("support", "what does page nine say", "hard", false), "<- provider A is down")
	for i := range 400 { ask("reports", fmt.Sprint("text ", i), "easy", true) }
	fmt.Printf("the night job: %.1f cents for 400 texts, %d calls in the book\\n", spent["reports"], len(book))
}
`,
  yaml: `
# The apps ask for "easy" or "hard". Only this file knows real models.
routes:
  easy: «route»
    first: provider-a/small «swap»
    then: [provider-b/medium] «fallback»
  hard:
    first: provider-a/large «call»
    then: [provider-b/large]

fallback_on: [timeout_2s_to_first_word, 429, 500, 503]

apps: «door»
  support:
    key: { from: vault }
    money_per_day_eur: 40 «budget»
    at_80_percent: { use: easy, tell: "#support-team" } «over»
  reports:
    money_per_day_eur: 10
    calls_per_minute: 60
    mode: batch «batch»

cache: «cache»
  answers:
    alike_at_least: 0.92 «same»
    keep_hours: 24
    never_for: [orders, accounts, actions, personal_data] «danger»

log: «log»
  each_call: [app, task, model, tokens_in, tokens_out, price, seconds]
  texts: masked
`,
};

const anti = {
  python: `
calls, LIMIT_PER_MINUTE = 0, 500
provider_a_up = True

def large_model(question):  # each app has a copy of this, 40 places in all «rename»
    global calls
    calls += 1
    if not provider_a_up: return "no answer" «down»
    return "429 too many calls" if calls > LIMIT_PER_MINUTE else "answer for 2 cents"

print("easy question:", large_model("how long does delivery take?")) «direct»
for n in range(500): large_model(f"text {n}")  # the night job
print("a customer in the chat:", large_model("hello?")) «crowd»
provider_a_up = False
print("chat, search and reports:", large_model("hello?"))
print("bill:", round(395_000 * 0.02), "euro, and nobody knows for which app") «bill»
`,
  go: `
package main

import "fmt"

const limitPerMinute = 500
var calls, up = 0, true

func largeModel(question string) string { // each app has a copy of this, 40 places in all «rename»
	calls++
	if !up { return "no answer" } «down»
	if calls > limitPerMinute { return "429 too many calls" }
	return "answer for 2 cents"
}

func main() {
	fmt.Println("easy question:", largeModel("how long does delivery take?")) «direct»
	for i := range 500 { largeModel(fmt.Sprint("text ", i)) } // the night job
	fmt.Println("a customer in the chat:", largeModel("hello?")) «crowd»
	up = false
	fmt.Println("chat, search and reports:", largeModel("hello?"))
	fmt.Println("bill:", 395000*2/100, "euro, and nobody knows for which app") «bill»
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
