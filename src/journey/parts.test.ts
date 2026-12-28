import { describe, expect, it } from "vitest";
import { isPatternId } from "../patterns/catalog";
import { JOURNEYS } from "../lib/journeys";
import { aiAssistantUrl, productionUrl } from "../lib/site";
import * as ai from "./ai";
import { GUIDE as AI_GUIDE } from "./aiGuide";
import { partOfFile, type JourneyGuide } from "./guide";
import { chaptersOf, partClock, type Part } from "./parts";
import * as production from "./production";
import { GUIDE as PRODUCTION_GUIDE } from "./productionGuide";

/** `streams`: customers come all the time, so its lines carry many small lights, not single ones. */
const LONG: Array<{ name: string; parts: Part[]; guide: JourneyGuide; urlOf: (part?: string) => string; streams: string[] }> = [
  { name: "production", parts: production.PARTS, guide: PRODUCTION_GUIDE, urlOf: productionUrl, streams: ["release"] },
  { name: "AI assistant", parts: ai.PARTS, guide: AI_GUIDE, urlOf: aiAssistantUrl, streams: [] },
];

describe.each(LONG)("journey: $name", ({ parts, guide, urlOf, streams }) => {
  const stories = parts.flatMap((part) => (part.broken ? [false, true] : [false]).map((broken): [string, Part, boolean] => [`${part.id}${broken ? ", broken" : ""}`, part, broken]));

  describe.each(stories)("%s", (_, part, broken) => {
    const chapters = chaptersOf(part, broken);
    const clock = partClock(part, broken);

    it("gives enough time to read every chapter", () => {
      for (const { title, text, seconds } of chapters) expect(seconds, title).toBeGreaterThanOrEqual(`${title} ${text}`.split(/\s+/).length / 4);
    });

    it("has its own name for every chapter", () => {
      expect(new Set(chapters.map((c) => c.id)).size).toBe(chapters.length);
      expect(new Set(chapters.map((c) => c.title)).size).toBe(chapters.length);
    });

    it("only looks at machines and lines that exist", () => {
      for (const [from, , to] of Object.values(part.edges)) {
        expect(part.spots).toHaveProperty(from);
        expect(part.spots).toHaveProperty(to);
      }
      for (const { id, see, then, go } of chapters) {
        const seen = [see, then?.see ?? []].flat().filter((name) => name !== "all");
        for (const name of seen) expect(part.spots, id).toHaveProperty(name);
        for (const { edge } of go ?? []) expect(part.edges, id).toHaveProperty(edge);
      }
    });

    it("moves every light inside its own chapter", () => {
      for (const { id, seconds, then, go } of chapters) {
        if (then) expect(then.at, id).toBeLessThan(seconds);
        for (const { from, to } of go ?? []) {
          expect(from, id).toBeGreaterThanOrEqual(0);
          expect(to, id).toBeGreaterThan(from);
          expect(to, id).toBeLessThanOrEqual(seconds);
        }
      }
    });

    it("links to lessons and files that exist", () => {
      for (const { lesson, file } of chapters) {
        if (lesson) expect(isPatternId(lesson), lesson).toBe(true);
        if (file) expect(partOfFile(guide, file), file).toBeDefined();
      }
    });

    it("goes on from a chapter that exists", () => {
      if (part.broken) expect(clock.chapters.map((c) => c.id)).toContain(broken ? part.broken.from.broken : part.broken.from.well);
    });
  });

  it("uses every line of a part in its story", () => {
    for (const part of parts.filter((p) => !streams.includes(p.id))) {
      const used = new Set([false, true].flatMap((broken) => chaptersOf(part, broken)).flatMap((c) => (c.go ?? []).map((m) => m.edge)));
      expect(Object.keys(part.edges).filter((edge) => !used.has(edge)), part.id).toEqual([]);
    }
  });

  it("tells every chapter only once", () => {
    const ids = parts.flatMap((p) => [...p.chapters, ...(p.broken?.chapters ?? [])]).map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("can find every part in the search box", () => {
    const found = JOURNEYS.map((j) => j.href);
    for (const { id } of parts) expect(found).toContain(urlOf(id));
  });

  describe("guide", () => {
    const files = Object.values(guide.parts).flatMap((g) => g.files);

    it("covers every part but the last, which shows all of them together", () => {
      expect(Object.keys(guide.parts)).toEqual(parts.slice(0, -1).map((p) => p.id));
      expect(guide.steps.list.length).toBeGreaterThan(5);
    });

    it("explains the theory of every part", () => {
      expect(Object.keys(guide.theory)).toEqual(Object.keys(guide.parts));
      const ideas = Object.values(guide.theory).flat();
      expect(new Set(ideas.map((i) => i.name)).size).toBe(ideas.length);
      for (const { name, why, wrong, compare } of ideas) {
        expect(why ?? wrong ?? compare, name).toBeDefined();
        for (const row of compare?.rows ?? []) expect(row.length, `${name}: ${row[0]}`).toBe(compare!.heads.length + 1);
      }
    });

    it("has its own address and name for every file", () => {
      expect(new Set(files.map((f) => f.id)).size).toBe(files.length);
      expect(new Set(files.map((f) => f.name)).size).toBe(files.length);
    });

    // A note starts with words from the file. Some name two of them ("port 9000").
    it("explains only what is in the file", () => {
      for (const { id, text, notes } of files) {
        for (const [code] of notes) for (const word of code.split(/[\s.:]+/)) if (word !== "no") expect(text.toLowerCase(), `${id}: ${code}`).toContain(word.toLowerCase());
      }
    });

    it("uses made-up names only", () => {
      const text = JSON.stringify([parts, guide]);
      for (const [host] of text.matchAll(/https?:\/\/[^/\s"`\\:\],]+/g)) expect(host).toMatch(/example\.(com|internal)$|\.example$|\.svc\.cluster\.local$|\$\(HOST_IP\)$|github\.com$|kubernetes\.default\.svc$|prometheus\.monitoring$/);
      for (const [account] of text.matchAll(/\b\d{12}\b/g)) expect(account).toBe("123456789012");
    });
  });
});
