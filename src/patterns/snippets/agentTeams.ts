import type { PatternSnippets } from "../types";

const code = {
  python: `
from concurrent.futures import ThreadPoolExecutor
import time

SITES = {"town hall": "300 euro per day, 120 seats", "boat house": None,  # this website is down
         "old school": "200 euro per day, 150 seats, kitchen. Plus 50 euro for cleaning."}
TOWN_LIST = {"boat house": "450 euro per day, 80 seats, kitchen"}

def helper(task):  # scripted; a real one is an agent with its own clean context «parallel»
    time.sleep(0.1)  # reads 40,000 tokens
    page = task["source"].get(task["hall"])
    if "find" not in task: return {"hall": task["hall"], "text": "built in 1902"}  # a lazy task «vague»
    if not page: return {"hall": task["hall"], "text": None}  # honest: found nothing
    price, seats = page.split(" euro")[0], page.split(", ")[1].split()[0]
    return {"hall": task["hall"], "price": int(price), "seats": int(seats), "kitchen": "kitchen" in page, "text": page}  # short «report»

def lead(question):  # an agent plans here; with known steps, this is just code «chain»
    halls = ["town hall", "boat house", "old school"]  # parts that don't need each other «split»
    tasks = [{"hall": h, "goal": "100 guests, one day in May", "find": ["price per day", "seats", "kitchen"], «brief»
              "source": SITES, "stop after": "10 pages"} for h in halls]
    with ThreadPoolExecutor() as pool: found = list(pool.map(helper, tasks))
    for i, f in enumerate(found):
        if f["text"] is None:  # one more try with another source «fail»
            found[i] = helper({**tasks[i], "source": TOWN_LIST})
    good = [f for f in found if f["seats"] >= 100 and f["kitchen"]]  # only one writes the result «join»
    return min(good, key=lambda f: f["price"])

def checker(draft):  # sees the draft and the page, not the way there «check»
    return 50 if "cleaning" in SITES[draft["hall"]] else 0

start = time.time()
best = lead("Which hall for a school party with 100 guests?") «ask»
total = best["price"] + checker(best)
print(f"{best['hall']}: {total} euro, {best['seats']} seats") «cost»
print("side by side:", "yes" if time.time() - start < 0.28 else "no", "| tokens: about", 3 * 40_000 + 20_000)
print("lazy task:", helper({"hall": "town hall", "source": SITES})["text"])
`,
  go: `
package main

import ("fmt"; "strings"; "sync")

type Task struct{ Hall, Goal, Find string; Source map[string]string }
type Found struct{ Hall, Text string; Price, Seats int; Kitchen bool }
var sites = map[string]string{"town hall": "300 euro, 120 seats", "old school": "200 euro, 150 seats, kitchen, plus 50 euro for cleaning"}
var townList = map[string]string{"boat house": "450 euro, 80 seats, kitchen"}

func helper(t Task) Found { // scripted; a real one is an agent with its own clean context
	f := Found{Hall: t.Hall, Text: t.Source[t.Hall]}
	if t.Find == "" { f.Text = "built in 1902"; return f } // a lazy task «vague»
	fmt.Sscanf(f.Text, "%d euro, %d seats", &f.Price, &f.Seats)
	f.Kitchen = strings.Contains(f.Text, "kitchen")
	return f // a few fields, not the whole website «report»
}
func lead(question string) (best Found) { // an agent plans here; with known steps, this is just code «chain»
	halls := []string{"town hall", "boat house", "old school"} // parts that don't need each other «split»
	found := make([]Found, len(halls))
	var wg sync.WaitGroup
	for i, h := range halls {
		task := Task{h, "100 guests, one day in May", "price per day, seats, kitchen", sites} «brief»
		wg.Go(func() { // all at the same time «parallel»
			if found[i] = helper(task); found[i].Text == "" { // one more try with another source «fail»
				task.Source = townList
				found[i] = helper(task)
			}
		})
	}
	wg.Wait()
	for _, f := range found { // only one writes the result «join»
		if f.Seats >= 100 && f.Kitchen && (best.Hall == "" || f.Price < best.Price) { best = f }
	}
	return
}
func main() {
	best := lead("Which hall for a school party with 100 guests?") «ask»
	if strings.Contains(sites[best.Hall], "cleaning") { best.Price += 50 } // fresh eyes find it «check»
	fmt.Printf("%s: %d euro, %d seats | tokens: about %d\\n", best.Hall, best.Price, best.Seats, 3*40000+20000) «cost»
	fmt.Println("lazy task:", helper(Task{Hall: "town hall", Source: sites}).Text)
}
`,
  prompt: `
# The lead agent
You plan and decide. You don't read websites yourself. «split»
Make a helper only for parts that don't need each other.
Simple question: no helper. Comparison: one for each thing, at most five. «cost»
If a helper finds nothing, try one other source, then say so. «fail»

# A lazy task (don't do this)
"Look into the town hall." «vague»

# A good task
Goal: Ben needs a hall for a school party, 100 guests, one day in May. «brief»
Your part: only the town hall. Two others look at the other halls. «parallel»
Find: price per DAY, number of seats, kitchen yes or no.
Sources: the hall's own website first, then the town's list.
Answer: three lines and the link. "Not found" is a fine answer. «report»
Stop: when you have all three, or after 10 pages.

# The checker
Here is a draft and three links. Open the links. «check»
List every number in the draft that the pages don't say.
Don't change the style. If all is right, answer "OK".

# With known steps you don't need a lead agent:
# fetch -> fill in the form -> compare -> check, in plain code «chain»
`,
};

const anti = {
  python: `
agents = ["researcher", "planner", "writer"]  # job titles, but nobody leads «talk»
chat, tokens = ["Ben: which hall?"], 0
LIMIT = 1_900_000

while tokens < LIMIT:  # the money limit is the only thing that ends it «stuck»
    who = agents[len(chat) % 3]
    if len(chat) == 47: line = "about 450 euro?"  # a guess
    elif len(chat) > 47: line = "450 euro, my colleague confirmed it" «echo»
    else: line = "great idea!" «polite»
    chat.append(f"{who}: {line}")
    tokens += len(chat) * 160 * 3  # everybody reads everything again

print(len(chat), "messages,", f"{tokens:,}", "tokens")
print("answer:", chat[-1])
print("which step was wrong? there are no steps") «debug»
`,
  go: `
package main

import "fmt"

func main() {
	agents := []string{"researcher", "planner", "writer"} // job titles, but nobody leads «talk»
	chat, tokens := []string{"Ben: which hall?"}, 0

	for tokens < 1900000 { // the money limit is the only thing that ends it «stuck»
		line := "great idea!" «polite»
		if len(chat) == 47 { line = "about 450 euro?" } // a guess
		if len(chat) > 47 { line = "450 euro, my colleague confirmed it" } «echo»
		chat = append(chat, agents[len(chat)%3]+": "+line)
		tokens += len(chat) * 160 * 3 // everybody reads everything again
	}

	fmt.Println(len(chat), "messages,", tokens, "tokens")
	fmt.Println("answer:", chat[len(chat)-1])
	fmt.Println("which step was wrong? there are no steps") «debug»
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
