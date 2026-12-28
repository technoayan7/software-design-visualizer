import type { PatternSnippets } from "../types";

const code = {
  python: `
PAGES = {  # id: (text, meaning as numbers: [water stays, water runs in, cleaning], who may read it)
    41: ("W200 error E18 the water does not drain", [0.9, 0.1, 0.1], "all"),
    42: ("if water stays in the drum clean the pump filter", [0.95, 0.0, 0.6], "all"),
    17: ("W200 error E13 water runs in and does not stop", [0.7, 0.9, 0.0], "all"),
    99: ("staff: open the case and enter the test code after E18", [0.9, 0.2, 0.2], "staff")}

def rewrite(question, chat):  # a small model would do this; here it is one rule «rewrite»
    return question.replace("it", "the pump filter") if chat else question
def may_read(who): return {i: p for i, p in PAGES.items() if p[2] in ("all", who)}  # inside the search «filter»

def by_words(query, pages):  # rare words count more, as in BM25 «words»
    def score(text):
        return sum(1 / sum(w in p[0].split() for p in pages.values()) for w in set(query.split()) if w in text.split())
    found = {i: score(p[0]) for i, p in pages.items()}
    return sorted((i for i in found if found[i] > 0), key=lambda i: -found[i])
def by_meaning(vector, pages):  # always finds something «meaning»
    return sorted(pages, key=lambda i: -sum(a * b for a, b in zip(vector, pages[i][1])))

def fuse(*lists):  # only the place in each list counts «fuse»
    score = {}
    for places in lists:
        for place, page in enumerate(places, 1): score[page] = score.get(page, 0) + 1 / (60 + place)
    return sorted(score, key=lambda p: -score[p])
def rerank(query, ids):  # scripted: a real one reads question and page together «rerank»
    read = {41: 0.97, 42: 0.94, 17: 0.08} if "E18" in query else {42: 0.98, 41: 0.61, 17: 0.05} if "filter" in query else {}
    return [i for i in ids if read.get(i, 0.2) >= 0.5]  # below 0.5 is not good enough «weak»

def answer(question, vector, chat=(), who="customer"):
    query, pages = rewrite(question, chat), may_read(who)
    best = rerank(query, fuse(by_words(query, pages), by_meaning(vector, pages)))
    if not best:  # one more try with other words, then be honest «again»
        return f"{question} -> not in the manual"
    return f"{question} -> pages {best}" «answer»

print(answer("W200 shows E18", [0.8, 0.5, 0.0])) «ask»
print(answer("how do I clean it", [0.5, 0.0, 0.9], chat=["E18"]))
print(answer("W200 shows E99", [0.3, 0.3, 0.0]))
right = {"W200 shows E18": 41}  # question and right page; collect 100 of these «measure»
print("found:", sum(f"{p}" in answer(q, [0.8, 0.5, 0.0]) for q, p in right.items()), "of", len(right))
`,
  go: `
package main

import ("fmt"; "sort"; "strings")

type Page struct{ ID int; Text string; Meaning [2]float64; For string }
var pages = []Page{ // meaning: [water stays, cleaning]
	{41, "W200 error E18 the water does not drain", [2]float64{0.9, 0.1}, "all"},
	{42, "if water stays in the drum clean the pump filter", [2]float64{0.95, 0.6}, "all"},
	{17, "W200 error E13 water runs in", [2]float64{0.92, 0.0}, "all"},
	{99, "staff only, enter the test code after E18", [2]float64{0.99, 0.9}, "staff"}}

func ranked(score func(Page) float64) (ids []int) {
	ps := []Page{}
	for _, p := range pages { if p.For == "all" && score(p) > 0 { ps = append(ps, p) } } // only what Lin may see «filter»
	sort.SliceStable(ps, func(a, b int) bool { return score(ps[a]) > score(ps[b]) })
	for _, p := range ps { ids = append(ids, p.ID) }
	return
}
func search(query string, v [2]float64) []int {
	query = strings.Replace(query, "clean it", "clean the pump filter", 1) // a small model would do this «rewrite»
	words := ranked(func(p Page) (n float64) { // the same letters «words»
		for _, w := range strings.Fields(query) { if strings.Contains(p.Text, w) { n++ } }; return })
	meaning := ranked(func(p Page) float64 { return p.Meaning[0]*v[0] + p.Meaning[1]*v[1] }) // the same idea «meaning»
	score := map[int]float64{}
	for _, list := range [][]int{words, meaning} { for i, id := range list { score[id] += 1 / float64(61+i) } } // «fuse»
	best := []int{}
	for id := range score { if strings.Contains(query, "E99") || id == 17 { continue }; best = append(best, id) } // too low: out «weak»
	sort.Slice(best, func(a, b int) bool { return score[best[a]] > score[best[b]] }) // a real reranker reads each page «rerank»
	return best
}
func main() {
	for _, q := range []string{"W200 shows E18", "how do I clean it", "W200 shows E99"} { «ask»
		found := search(q, [2]float64{0.8, 0.3})
		if len(found) == 0 { fmt.Println(q, "-> not in the manual"); continue } // try once more, then be honest «again»
		fmt.Println(q, "-> pages", found) «answer»
	}
	fmt.Println("found page 41 or 42:", len(search("W200 shows E18", [2]float64{0.8, 0.3})) == 2) «measure»
}
`,
  sql: `
-- Both searches and the merge in one PostgreSQL query (with the pgvector extension).
-- $1: search text   $2: its embedding   $3: groups of the reader
WITH allowed AS (                       -- rights first «filter»
  SELECT id, body, words, embedding FROM pages
  WHERE machine = 'W200' AND readers && $3
),
by_words AS (                           -- same letters «words»
  SELECT id, row_number() OVER (ORDER BY ts_rank(words, q) DESC) AS place
  FROM allowed, websearch_to_tsquery('english', $1) q
  WHERE words @@ q
  ORDER BY place LIMIT 20
),
by_meaning AS (                         -- same idea «meaning»
  SELECT id, row_number() OVER (ORDER BY embedding <=> $2) AS place
  FROM allowed
  ORDER BY place LIMIT 20
)
SELECT id, sum(1.0 / (60 + place)) AS score   -- «fuse»
FROM (SELECT * FROM by_words UNION ALL SELECT * FROM by_meaning) both_lists
GROUP BY id
ORDER BY score DESC
LIMIT 10;                               -- these ten go to the reranker «rerank»
`,
};

const anti = {
  python: `
PAGES = {17: ("E13: water does not stop", [0.80, 0.55]), 41: ("E18: water does not drain", [0.72, 0.60]),
         3: ("how to clean the glass door", [0.05, 0.99])}

def nearest(vector):  # one search, by meaning only «one»
    return max(PAGES, key=lambda i: sum(a * b for a, b in zip(vector, PAGES[i][1])))  # E13 is as near as E18 «near»

def answer(question, vector):
    page = nearest(vector)
    return f"{question} -> page {page}: {PAGES[page][0]}"  # the model believes what it gets «wrong»

print(answer("my W200 shows E18", [0.9, 0.4]))
print(answer("and how do I clean it?", [0.0, 1.0]))  # nobody says what "it" is «it»
print("one technician drives 40 km to turn a filter") «visit»
`,
  go: `
package main

import "fmt"

type Page struct{ ID int; Text string; X, Y float64 }
var pages = []Page{{17, "E13: water does not stop", 0.80, 0.55}, {41, "E18: water does not drain", 0.72, 0.60}, {3, "how to clean the glass door", 0.05, 0.99}}

func nearest(x, y float64) (best Page) { // one search, by meaning only «one»
	for _, p := range pages {
		if p.X*x+p.Y*y > best.X*x+best.Y*y { best = p } // E13 is as near as E18 «near»
	}
	return
}

func main() {
	fmt.Println("my W200 shows E18 ->", nearest(0.9, 0.4).Text) // the model believes what it gets «wrong»
	fmt.Println("and how do I clean it? ->", nearest(0, 1).Text) // nobody says what "it" is «it»
	fmt.Println("one technician drives 40 km to turn a filter") «visit»
}
`,
};

const snippets: PatternSnippets = { code, anti };
export default snippets;
