import type { PatternSnippets } from "../types";

const code = {
  python: `
FORM = {"size": ("small", "large"), "qty": int, "address": str}  # which fields, and what is allowed «schema»
MENU_LIMIT, orders, fixed = 10, {}, 0

def fake_model(messages):  # scripted: a real one reads the text and the form
    last = messages[-1]
    if last.startswith("order "): return f"Done! Two large pizzas, {last}." «say»
    if last.startswith("error: qty"): return {"size": "large", "qty": 2, "address": None}
    if last.startswith("address:"): return {"size": "large", "qty": 2, "address": last[9:]}
    return {"size": "large", "qty": 22, "address": None}  # the right shape, but not the right values «fill»

def check(form):  # a form is about the shape; these rules are about the truth
    if form["size"] not in FORM["size"] or not isinstance(form["qty"], FORM["qty"]): return "error: wrong shape"
    if not 1 <= form["qty"] <= MENU_LIMIT: return f"error: qty must be 1 to {MENU_LIMIT}" «check»
    return "missing address" if not form["address"] else "fine"

def place_order(key, form, lose_answer):  # the kitchen system
    number = orders.setdefault(key, 52 + len(orders))  # the same key never makes a second order «key»
    if lose_answer: raise TimeoutError("no answer for 5 seconds") «timeout»
    return f"order {number}, ready in 25 minutes"

messages = ["2 large veg pizzas, no onions"] «ask»
for attempt in range(4):  # never try forever
    form = fake_model(messages)
    problem = check(form)
    print("model:", form, "->", problem)
    if problem == "fine": break
    if problem == "missing address": messages.append("address: 12 Park Street")  # ask Omar, don't guess «missing»
    else:
        messages.append(problem)  # say what is wrong, so the model can fix it «retry»
        fixed += 1

for lose_answer in (True, False):
    try: result = place_order("chat-81-order-1", form, lose_answer)  # our code acts, not the model «run»
    except TimeoutError as e: print("kitchen:", e)
print("kitchen:", result, "| orders made:", len(orders))
print("Omar reads:", fake_model(messages + [result]))
print("forms sent back:", fixed) «count»
`,
  go: `
package main

import ("errors"; "fmt"; "strings")

type Form struct { // the fields, and their types «schema»
	Size, Address string
	Qty           int
}

func fakeModel(last string) Form { // scripted: a real one reads the text and the form
	switch {
	case strings.HasPrefix(last, "error"): return Form{"large", "", 2}
	case strings.HasPrefix(last, "address: "): return Form{"large", last[9:], 2}
	}
	return Form{"large", "", 22} // the right shape, but not the right values «fill»
}
func check(f Form) string { // a form is about the shape; these rules are about the truth
	if f.Qty < 1 || f.Qty > 10 { return "error: qty must be 1 to 10" } «check»
	if f.Address == "" { return "missing address" }
	return "fine"
}
var orders = map[string]int{}

func placeOrder(key string, lost bool) (string, error) { // the kitchen system
	if _, ok := orders[key]; !ok { orders[key] = 52 + len(orders) } // the same key, no second order «key»
	if lost { return "", errors.New("no answer for 5 seconds") } «timeout»
	return fmt.Sprintf("order %d, ready in 25 minutes", orders[key]), nil
}
func main() {
	last, fixed, form := "2 large veg pizzas, no onions", 0, Form{} «ask»
	for try := 0; try < 4; try++ { // never try forever
		form = fakeModel(last)
		last = check(form)
		fmt.Printf("model: %+v -> %s\\n", form, last)
		if last == "fine" { break }
		if last == "missing address" { last = "address: 12 Park Street"; continue } // ask Omar, don't guess «missing»
		fixed++ // the error goes back, so the model can fix it «retry»
	}
	result, err := placeOrder("chat-81-order-1", true) // our code acts, not the model «run»
	if err != nil { fmt.Println("kitchen:", err); result, _ = placeOrder("chat-81-order-1", false) }
	fmt.Println("kitchen:", result, "| orders made:", len(orders))
	fmt.Println("Omar reads: Done! Two large pizzas,", result) «say»
	fmt.Println("forms sent back:", fixed) «count»
}
`,
  yaml: `
# The form, as most model providers want it (JSON Schema, written as YAML). «schema»
name: place_order
description: >
  Places a pizza order. Use it only when the customer clearly wants to order.
  Do not use it for questions about the menu.
input_schema:
  type: object
  properties:
    size:
      type: string
      enum: [small, large]          # a list leaves no room for "medium"
    qty:
      type: integer
      description: How many pizzas. Never a house number.
    address:
      type: [string, "null"]        # may be empty: then we ask «missing»
      description: Street and house number. null if the customer didn't say it.
    note:
      type: string
      description: Wishes in the customer's own words, such as "no onions".
  required: [size, qty, address, note]
  additionalProperties: false       # no invented fields
`,
};

const anti = {
  python: `
import re

def fake_model(prompt, version):  # writes what it likes
    if version == 1: return "Sure! For 12 Park Street: 2 large veg pizzas, no onions. Yum!" «text»
    return "Of course. Two large veg pizzas are on the way."

def order(version):
    answer = fake_model("What does the customer want?", version)  # nothing about the shape «ask»
    print("model:", answer)
    first_number = re.search(r"[0-9]+", answer)  # the first number must be the quantity, right? «cut»
    if not first_number:
        return "ERROR: can't read the order"  # another model, other words «break»
    return f"kitchen bakes {first_number.group()} pizzas"  # nobody asks if that makes sense «send»

print(order(1))
print(order(2))
`,
  go: `
package main

import ("fmt"; "regexp")

func fakeModel(prompt string, version int) string { // writes what it likes
	if version == 1 { return "Sure! For 12 Park Street: 2 large veg pizzas, no onions. Yum!" } «text»
	return "Of course. Two large veg pizzas are on the way."
}

func order(version int) string {
	answer := fakeModel("What does the customer want?", version) // nothing about the shape «ask»
	fmt.Println("model:", answer)
	number := regexp.MustCompile("[0-9]+").FindString(answer) // the first number is the quantity, right? «cut»
	if number == "" { return "ERROR: can't read the order" } // another model, other words «break»
	return "kitchen bakes " + number + " pizzas" // nobody asks if that makes sense «send»
}

func main() {
	fmt.Println(order(1))
	fmt.Println(order(2))
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
