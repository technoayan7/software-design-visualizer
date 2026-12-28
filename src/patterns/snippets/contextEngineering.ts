import type { PatternSnippets } from "../types";

const code = {
  python: `
LIMIT = 6000  # tokens for one question; the window is bigger, but our budget isn't «desk»
RULES = {"text": "You help customers of a bike shop. Never promise a date.", "tokens": 600}
PAGES = [
    {"about": "colour", "year": 2025, "text": "7 days to change the colour", "tokens": 450},
    {"about": "colour", "year": 2027, "text": "colour can change until painting starts", "tokens": 450},
    {"about": "delivery", "year": 2027, "text": "we ship on weekdays", "tokens": 450},
    {"about": "tyres", "year": 2027, "text": "pump them to 4 bar", "tokens": 450}]
CHAT = [f"message {n}" for n in range(1, 85)]
ORDER = {"id": 7731, "colour": "blue", "painting": "14 May", "ships": "20 May", "part_no": "X-1", "shelf": "B7"}

def pages_for(topics):
    newest = {}
    for p in PAGES:  # only what fits the question «fetch»
        if p["about"] in topics and p["year"] > newest.get(p["about"], {"year": 0})["year"]:
            newest[p["about"]] = p  # two pages disagree: the newer one counts «clash»
    return list(newest.values())

def build_desk(question):
    desk = [("rules", RULES["text"], RULES["tokens"])]  # never changes, so it comes first «rules»
    desk += [("handbook", p["text"], p["tokens"]) for p in pages_for({"colour", "delivery"})]
    desk.append(("summary", f"{len(CHAT) - 6} older messages in a few words", 400)) «compact»
    desk.append(("last messages", " / ".join(CHAT[-6:]), 900))
    desk.append(("pinned facts", "small frame, order 7731", 0))  # never summarised «pin»
    few = {k: ORDER[k] for k in ("id", "colour", "painting", "ships")}  # four fields, not all «trim»
    desk.append(("order", str(few), 100))
    desk.append(("question", question, 30))  # what changes comes last «last»
    assert sum(t for _, _, t in desk) <= LIMIT, "too much on the desk"
    return desk

def same_start(a, b):  # the provider reuses everything up to the first difference «cache»
    n = 0
    while n < min(len(a), len(b)) and a[n] == b[n]: n += 1
    return sum(t for _, _, t in a[:n])

one, two = build_desk("Where is my bike?"), build_desk("Can I still change the colour?")
for name, text, tokens in one: print(f"{tokens:5}  {name}: {text}")  # read what the model reads «look»
print(sum(t for _, _, t in one), "tokens; everything would be", 600 + 90_000 + 21_000 + 12_000 + 30)
print("answer: ships on", ORDER["ships"], "- colour can change until", ORDER["painting"]) «answer»
print("next question reuses", same_start(one, two), "tokens; with a clock in line 1:", same_start([("clock", "14:32", 5)] + one, [("clock", "14:33", 5)] + two))
`,
  go: `
package main

import "fmt"

type Piece struct{ Name, Text string; Tokens int }
type Page struct{ About, Text string; Year int }

const limit = 6000 // tokens for one question; the window is bigger, but our budget isn't «desk»
var pages = []Page{{"colour", "7 days to change the colour", 2025}, {"colour", "until painting starts", 2027},
	{"delivery", "we ship on weekdays", 2027}, {"tyres", "pump them to 4 bar", 2027}}
var order = map[string]string{"id": "7731", "painting": "14 May", "ships": "20 May", "colour": "blue", "shelf": "B7"}

func buildDesk(question string) (desk []Piece, sum int) {
	desk = append(desk, Piece{"rules", "You help customers of a bike shop.", 600}) // never changes: first «rules»
	for _, topic := range []string{"colour", "delivery"} { // only what fits the question «fetch»
		best := Page{}
		for _, p := range pages {
			if p.About == topic && p.Year > best.Year { best = p } // two disagree: the newer one counts «clash»
		}
		desk = append(desk, Piece{"handbook", best.Text, 450})
	}
	desk = append(desk, Piece{"summary", "78 older messages in a few words", 400}, Piece{"last 6 messages", "...", 900}) «compact»
	desk = append(desk, Piece{"pinned facts", "small frame, order 7731", 0}) // never summarised «pin»
	few := order["id"] + ", " + order["colour"] + ", painting " + order["painting"] + ", ships " + order["ships"] «trim»
	desk = append(desk, Piece{"order", few, 100}, Piece{"question", question, 30}) // what changes comes last «last»
	for _, p := range desk { sum += p.Tokens }
	if sum > limit { panic("too much on the desk") }
	return
}
func sameStart(a, b []Piece) (n int) { // the provider reuses everything up to the first difference «cache»
	for i := range a { if i >= len(b) || a[i] != b[i] { return }; n += a[i].Tokens }
	return
}
func main() {
	one, sum := buildDesk("Where is my bike?")
	two, _ := buildDesk("Can I still change the colour?")
	for _, p := range one { fmt.Printf("%5d  %s: %s\\n", p.Tokens, p.Name, p.Text) } // read what the model reads «look»
	fmt.Println(sum, "tokens; everything would be", 600+90000+21000+12000+30)
	fmt.Println("answer: ships on", order["ships"], "- colour can change until", order["painting"]) «answer»
	fmt.Println("next question reuses", sameStart(one, two), "tokens")
}
`,
  prompt: `
SYSTEM
You help customers of a bike shop. Be short and friendly. «rules»
Never promise a date that is not in <order>.

<handbook page="colour" date="2027-01"> «fetch»
A colour can be changed until painting starts.
</handbook>
<handbook page="delivery" date="2027-01">
We ship on weekdays.
</handbook>

<summary of="78 older messages"> «compact»
Tara bought a bike and asked about child seats. She decided against one.
</summary>
<facts never_summarised="true"> «pin»
name: Tara, frame: small, order: 7731
</facts>
<last_messages count="6"> ... </last_messages>

<order id="7731"> «trim»
colour: blue, painting: 14 May, ships: 20 May
</order>

USER
Where is my bike, and can I still change the colour? «last»

# Fixed text is on top, so that the next request can reuse it. «cache»
# Date, time and user names belong below, never in line 1.
`,
};

const anti = {
  python: `
HANDBOOK = ["7 days to change the colour (2025)"] + ["a page about something else"] * 178 + ["until painting starts (2027)"]
CHAT = ["RULE: never promise a date"] + [f"message {n}" for n in range(1, 85)]
WINDOW = 200  # lines this small example can hold

def fake_model(lines):  # scripted: it takes the first line that seems to fit
    colour = next((l for l in lines if "colour" in l), "I don't know")  # the old page comes first «old»
    painting = [i for i, l in enumerate(lines) if "14 May" in l]
    return colour, painting

order = [f"field {n}" for n in range(60)] + ["painting: 14 May"] + [f"field {n}" for n in range(60)]
everything = CHAT + HANDBOOK + order  # it all fits somehow, doesn't it? «all»
print("lines to read, with every question:", len(everything)) «cost»
desk = everything[-WINDOW:]  # too long: the start falls off, and the rules were there «full»
print("rules still there:", any("RULE" in l for l in desk))
answer, where = fake_model(everything)
print("model says:", answer)
print("the painting day was in line", where[0], "and nobody noticed") «middle»
`,
  go: `
package main

import ("fmt"; "strings")

func main() {
	lines := []string{"RULE: never promise a date"}
	for i := 1; i < 85; i++ { lines = append(lines, "chat message") }
	lines = append(lines, "7 days to change the colour (2025)")
	for i := 0; i < 178; i++ { lines = append(lines, "a page about something else") }
	lines = append(lines, "until painting starts (2027)")
	for i := 0; i < 60; i++ { lines = append(lines, "some field") }
	lines = append(lines, "painting: 14 May") // it all fits somehow, doesn't it? «all»
	fmt.Println("lines to read, with every question:", len(lines)) «cost»

	desk := lines[len(lines)-200:] // too long: the start falls off, and the rules were there «full»
	fmt.Println("rules still there:", strings.Contains(strings.Join(desk, " "), "RULE"))
	for _, l := range lines {
		if strings.Contains(l, "colour") { fmt.Println("model says:", l); break } // the old page comes first «old»
	}
	fmt.Println("the painting day was in line", len(lines), "and nobody noticed") «middle»
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
