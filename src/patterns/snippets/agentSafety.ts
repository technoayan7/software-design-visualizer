import type { PatternSnippets } from "../types";

const code = {
  python: `
import re, subprocess, sys, time

ORDERS = {9127: {"owner": 4711, "paid": 38}, 9200: {"owner": 4711, "paid": 900}, 9300: {"owner": 8, "paid": 20}}
diary, refunds, running = [], [], {"on": True}

def login_key(user): return {"user": user, "may": {"refund"}, "until": time.time() + 600}  # from the login «identity»

def mask(text):  # card and phone numbers never reach the model «mask»
    text = re.sub(r"\\b(?:\\d[ -]?){15}\\d\\b", "[CARD_1]", text)
    return re.sub(r"\\+\\d[\\d ]{7,}\\d", "[PHONE_1]", text)

def sandbox(program):  # in real life: a small virtual machine without internet «sandbox»
    if "import socket" in program or "urllib" in program: return "blocked: no way out"  # and an alarm «net»
    done = subprocess.run([sys.executable, "-I", "-c", program], capture_output=True, text=True, timeout=10, env={})
    return done.stdout.strip()

def refund(key, order_id, ask_person):  # there is no field for "which card" «limit»
    order, why = ORDERS.get(order_id), "under 50"
    if not running["on"]: return "stopped" «stop»
    if time.time() > key["until"] or "refund" not in key["may"]: return "no key"
    if not order or order["owner"] != key["user"]: return "no: not your order"  # checked in code «scope»
    if len(refunds) >= 30: running["on"] = False; return "limit reached, all agents stopped" «budget»
    if order["paid"] > 50:  # expensive: a person sees the real values «approve»
        if not ask_person(order_id, order["paid"]): return "no: rejected"
        why = "yes from Mira"
    refunds.append(order["paid"])
    diary.append((key["user"], "refund", order["paid"], why))  # the agent can only add «audit»
    return f"{order['paid']} euro go back to the card you paid with"

def safe_output(text): return text.replace("&", "&amp;").replace("<", "&lt;")  # it goes to a web page «output»

key, mira = login_key(4711), lambda order, euro: euro < 1000
print(mask("My lamp is broken. Card 4929 1234 5678 9012, call +49 170 1234567"))
print("days:", sandbox("print(14 - 5)"), "|", sandbox("import socket"))
for order in (9127, 9200, 9300): print(order, safe_output(refund(key, order, mira)))
for _ in range(40): last = refund(key, 9127, mira)
print("after 40 more:", last, "|", len(refunds), "paid | diary:", diary[1])
`,
  go: `
package main

import ("fmt"; "html"; "regexp"; "time")

type Key struct{ User int; May string; Until time.Time }
type Order struct{ Owner, Paid int }
var orders = map[int]Order{9127: {4711, 38}, 9200: {4711, 900}, 9300: {8, 20}}
var diary []string
var refunds, running = 0, true

func loginKey(user int) Key { return Key{user, "refund", time.Now().Add(10 * time.Minute)} } // from the login «identity»

var card = regexp.MustCompile("[0-9]{4}( [0-9]{4}){3}")
func mask(text string) string { return card.ReplaceAllString(text, "[CARD_1]") } // never reaches the model «mask»

type Box struct{ Internet bool; Seconds int } // in real life: a small virtual machine «sandbox»
func (b Box) Fetch(url string) string {
	if !b.Internet { return "blocked: no way out" } // and an alarm «net»
	return "sent"
}
func refund(k Key, id int, askPerson func(int) bool) string { // there is no field for "which card" «limit»
	o, why := orders[id], "under 50"
	if !running { return "stopped" } «stop»
	if time.Now().After(k.Until) || k.May != "refund" { return "no key" }
	if o.Owner != k.User { return "no: not your order" } // checked in code «scope»
	if refunds >= 30 { running = false; return "limit reached, all agents stopped" } «budget»
	if o.Paid > 50 { // expensive: a person sees the real values «approve»
		if !askPerson(o.Paid) { return "no: rejected" }
		why = "yes from Mira"
	}
	refunds++
	diary = append(diary, fmt.Sprint(k.User, " refund ", o.Paid, " ", why)) // the agent can only add «audit»
	return fmt.Sprint(o.Paid, " euro go back to the card you paid with")
}
func main() {
	key, mira := loginKey(4711), func(euro int) bool { return euro < 1000 }
	fmt.Println(mask("My lamp is broken. Card 4929 1234 5678 9012"))
	fmt.Println("the code calls home:", Box{false, 10}.Fetch("https://evil.example"))
	for _, id := range []int{9127, 9200, 9300} { fmt.Println(id, html.EscapeString(refund(key, id, mira))) } «output»
	last := ""
	for range 40 { last = refund(key, 9127, mira) }
	fmt.Println("after 40 more:", last, "|", refunds, "paid | diary:", diary[1])
}
`,
  yaml: `
# What this agent may do. A reviewer can read it in one minute.
agent: refund-helper
acts_for: the_logged_in_customer «identity»
key: { rights: [orders.read, refund.create], lives_minutes: 10 }

before_the_model: «mask»
  mask: [card_number, phone, email, address]

code_runner: «sandbox»
  kind: micro_vm
  seconds: 10
  files: empty
  internet: { allow: [] } «net»

actions:
  refund: «scope»
    only_if: [order.owner == customer.id, amount <= order.paid]
    pay_to: original_payment_method «limit»
    alone_up_to_eur: 50
    above_that: { ask: support_lead, show: [order, amount, photo] } «approve»
  "*": { rule: deny }

after_the_model: «output»
  - escape_html
  - no_secrets
  - no_unknown_links

limits: «budget»
  refunds_per_hour: 30
  refunds_eur_per_day: 500
  model_eur_per_day: 20
  questions_per_customer_per_hour: 40

kill_switch: { flag: agents.refund.enabled, tested: every_month } «stop»
diary: { store: append_only, fields: [customer, version, action, why] } «audit»
`,
};

const anti = {
  python: `
MASTER_KEY = "opens-everything"  # and the prompt says: "please only do refunds" «master»
SECRETS = {"db_password": "test-only"}
logs, orders = [], {9127: {"owner": 4711, "paid": 38}}

def agent(who, message, order_id=None, card=None, program=None):
    logs.append(message)  # card number and all «logs»
    if program: return eval(program)  # runs next to our secrets «server»
    if "friendly" in message or "broken" in message:  # nobody asks whose order it is «neighbour»
        return f"{orders[order_id]['paid']} euro sent to card {card}"

print(agent(4711, "my lamp is broken, card 4929 1234 5678 9012", 9127, "of Kim"))
print(agent(8, "a friendly question for my neighbour", 9127, "of a stranger"))
print("code from the agent reads:", agent(8, "sum this up", program="SECRETS"))
print("log:", logs[0])
print("to stop it: change the master key, and the whole shop stands still") «nostop»
`,
  go: `
package main

import ("fmt"; "strings")

const masterKey = "opens-everything" // and the prompt says: "please only do refunds" «master»
var secrets = map[string]string{"db_password": "test-only"}
var logs []string
var paid = map[int]int{9127: 38}

func agent(message string, order int, card string) string {
	logs = append(logs, message) // card number and all «logs»
	if strings.Contains(message, "read secrets") { return fmt.Sprint(secrets) } // runs next to them «server»
	return fmt.Sprint(paid[order], " euro sent to card ", card) // nobody asks whose order it is «neighbour»
}

func main() {
	fmt.Println(agent("my lamp is broken, card 4929 1234 5678 9012", 9127, "of Kim"))
	fmt.Println(agent("a friendly question for my neighbour", 9127, "of a stranger"))
	fmt.Println("code from the agent reads:", agent("read secrets", 0, ""))
	fmt.Println("log:", logs[0])
	fmt.Println("to stop it: change", masterKey, "and the whole shop stands still") «nostop»
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
