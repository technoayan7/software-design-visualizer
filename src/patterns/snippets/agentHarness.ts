import type { PatternSnippets } from "../types";

const code = {
  python: `
import json, os, tempfile
SAVE = os.path.join(tempfile.mkdtemp(), "checkpoint.json")
RULES = {"find_order": "allow", "pay": "ask"}  # everything else is forbidden
paid = {}  # the invoice system; "pay-18" counts only once
answers = {"tries": 0}

def tool(name, arg):
    if name == "pay": paid.setdefault(f"pay-{arg}", True); return "paid"
    answers["tries"] += 1
    if answers["tries"] == 2: raise TimeoutError  # the system hangs once
    return "not found" if arg == 3 else f"order {arg}: 240 euro"

def call(name, arg, tries=3):
    for n in range(tries):
        try: return tool(name, arg)
        except TimeoutError: print("  no answer, trying again")  # wait 1 s, 2 s, 4 s «retry»
    return "tool is down"

def model(context):  # scripted: what does it want next? «ask»
    n = context["done"] + 1
    if n > 5: return ("finish", None)
    return ("find_order", n) if context["last"] in (None, "not found") else ("pay", n)

def run(state, approve, max_rounds=30, crash_at=None):
    recent = []
    while state["round"] < max_rounds:  # limits for rounds, time and money «start»
        state["round"] += 1
        if state["round"] == crash_at: return "crashed"
        name, arg = model({"done": state["done"], "last": state["last"]})  # a clean desk each round «context»
        trace.append((state["round"], name, arg)) «trace»
        if name == "finish": return f"{len(paid)} paid, for Nora: {state['skipped']}" if state["done"] == 5 else "not done!" «done»
        recent = (recent + [(name, arg)])[-3:]
        if recent.count((name, arg)) == 3:  # the same wish three times «loop»
            state.update(done=arg, last=None, skipped=state["skipped"] + [arg]); continue
        rule = RULES.get(name, "deny")  # a rule in code, not in the prompt «permit»
        if rule == "ask" and not approve: state["round"] -= 1; return "waiting for Nora"  # nothing runs meanwhile «pause»
        state["last"] = "forbidden" if rule == "deny" else call(name, arg)
        if name == "pay": state.update(done=arg, last=None)
        json.dump(state, open(SAVE, "w"))  # after every step «save»

trace, fresh = [], {"round": 0, "done": 0, "last": None, "skipped": []}
print(run(fresh, approve=False))
print(run(json.load(open(SAVE)), approve=True, crash_at=6))
print(run(json.load(open(SAVE)), approve=True), "|", len(trace), "rounds in the diary")  # goes on, not from 1 «resume»
`,
  go: `
package main

import ("encoding/json"; "errors"; "fmt")
type State struct{ Round, Done int; Last string; Skipped []int }
type Wish struct{ Tool string; Arg int }
var rules = map[string]string{"find_order": "allow", "pay": "ask"} // everything else is forbidden
var paid, calls, disk, trace = map[string]bool{}, 0, []byte("{}"), []Wish{}

func tool(w Wish) (string, error) {
	if w.Tool == "pay" { paid[fmt.Sprint("pay-", w.Arg)] = true; return "", nil } // the same number counts once
	if calls++; calls == 2 { return "", errors.New("no answer") } else if w.Arg == 3 { return "not found", nil }
	return "240 euro", nil
}
func model(s State) Wish { // scripted: what does it want next? «ask»
	if s.Done == 5 { return Wish{"finish", 0} }
	if s.Last == "" || s.Last == "not found" { return Wish{"find_order", s.Done + 1} }
	return Wish{"pay", s.Done + 1}
}
func run(approve bool, crashAt int) string {
	var s State; same, before := 0, Wish{}
	json.Unmarshal(disk, &s) // goes on where it stopped, not from 1 «resume»
	for s.Round < 30 { // limits for rounds, time and money «start»
		if s.Round++; s.Round == crashAt { return "crashed" }
		w := model(s) // a clean desk each round «context»
		trace = append(trace, w) «trace»
		if w.Tool == "finish" { return fmt.Sprint(len(paid), " paid, for Nora: ", s.Skipped) } // 5 of 5 «done»
		if w == before { same++ } else { same, before = 1, w }
		if same == 3 { s.Done, s.Last, s.Skipped = w.Arg, "", append(s.Skipped, w.Arg); continue } // a circle «loop»
		if rules[w.Tool] == "" { s.Last = "forbidden"; continue } // a rule in code, not in the prompt «permit»
		if rules[w.Tool] == "ask" && !approve { return "waiting for Nora" } // nothing runs meanwhile «pause»
		var err error
		for try := 0; try < 3; try++ { if s.Last, err = tool(w); err == nil { break }; fmt.Println("  again") } «retry»
		if w.Tool == "pay" { s.Done, s.Last = w.Arg, "" }
		disk, _ = json.Marshal(s) // after every step «save»
	}
	return "limit reached"
}
func main() {
	fmt.Println(run(false, 0))
	fmt.Println(run(true, 6))
	fmt.Println(run(true, 0), "|", len(trace), "rounds in the diary")
}
`,
  yaml: `
# The harness is mostly rules like these. Code enforces them, not the prompt.
agent: invoice-checker
model: { name: a-mid-size-model, effort: medium } «ask»

limits: «start»
  rounds: 200
  money_eur: 5
  until: "06:00"
  same_call_in_a_row: 3 «loop»

context: «context»
  always: [task, rules, progress]
  keep_last_tool_results: 5
  summarise_above_tokens: 60000

tools:
  find_order: { rule: allow, timeout_s: 30, retries: 3 } «retry»
  pay: «permit»
    rule: ask
    show: [amount, receiver, invoice]
    idempotency_key: "pay-{invoice}"
  "*": { rule: deny }

approval: «pause»
  who: nora
  while_waiting: save_and_stop
  give_up_after: 48h

checkpoint: { after: every_step, store: postgres } «save»
on_restart: continue_from_last_checkpoint «resume»

done_when: "every invoice has a result" «done»
trace: { to: opentelemetry, keep_days: 30 } «trace»
`,
};

const anti = {
  python: `
paid, spent = [], 0

def model(n, tries):  # scripted
    if n == 3 and tries < 400: return "find_order", 0  # it doesn't exist, so it asks again
    return "pay", 9400 if n == 4 else 240

def night(crash_after=None):
    global spent
    n, tries, rounds = 1, 0, 0
    while n <= 5:  # ask, do it, repeat «loop»
        rounds += 1; spent += 0.15
        wish, amount = model(n, tries)
        if wish == "find_order": tries += 1; continue  # nobody counts «circle»
        paid.append((n, amount))  # nobody asks «act»
        n += 1
        if crash_after == len(paid): return None

night(crash_after=2)
night()  # starts at invoice 1 again «again»
print("All done!")  # says the script «blind»
print("paid:", paid, "| spent: about", round(spent), "euro")
`,
  go: `
package main

import "fmt"

type Payment struct{ Invoice, Euro int }
var paid []Payment
var spent float64

func night(crashAfter int) {
	tries := 0
	for n := 1; n <= 5; { // ask, do it, repeat «loop»
		spent += 0.15
		if n == 3 && tries < 400 { tries++; continue } // order not found; nobody counts «circle»
		euro := 240
		if n == 4 { euro = 9400 }
		paid = append(paid, Payment{n, euro}) // nobody asks «act»
		n++
		if len(paid) == crashAfter { return }
	}
}

func main() {
	night(2)
	night(0) // starts at invoice 1 again «again»
	fmt.Println("All done!") // says the script «blind»
	fmt.Println("paid:", paid, "| spent: about", int(spent), "euro")
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
