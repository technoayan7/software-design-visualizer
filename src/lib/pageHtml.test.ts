import { describe, expect, it } from "vitest";
import template from "../../index.html?raw";
import { PATHS_OF_PAGES, pageHtml, sourceOf } from "./pageHtml";

const SITE = "https://example.com";
const factsIn = (html: string) => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1])["@graph"] as Array<Record<string, unknown>>;
const textIn = (html: string) => html.match(/<div class="page-text">([\s\S]*?)\n<\/div>/)![1];

describe("the HTML of a page", () => {
  it.each(PATHS_OF_PAGES)("%s has a heading, text, links that work, and facts", async (path) => {
    const html = await pageHtml(template, path, SITE);
    const text = textIn(html);
    expect(text.match(/<h1>/g)).toHaveLength(1);
    expect(text).not.toMatch(/undefined|\[object|<li><\/li>|<p><\/p>/);
    for (const [, href] of text.matchAll(/href="([^"]*)"/g)) expect(PATHS_OF_PAGES).toContain(href);
    expect(html).toContain(`<link rel="canonical" href="${SITE}${path}" />`);
    expect(html).toContain('property="og:image:alt"');
    const trail = factsIn(html).find((f) => f["@type"] === "BreadcrumbList");
    if (path === "/") expect(trail).toBeUndefined();
    else expect((trail!.itemListElement as Array<{ item: string }>).at(-1)!.item).toBe(SITE + path);
  });

  it("tells a lesson from start to end", async () => {
    const html = await pageHtml(template, "/lessons/observer", SITE);
    for (const part of ["Step by step", "Use it when", "Avoid it when", "Interview questions and answers", 'href="/lessons/command"', "<code>"]) expect(html).toContain(part);
    expect(factsIn(html).map((f) => f["@type"])).toEqual(["LearningResource", "BreadcrumbList"]);
    expect(factsIn(await pageHtml(template, "/courses/kafka", SITE))[0]["@type"]).toBe("Course");
  });

  it("shows code signs as text, and not as tags", async () => {
    const all = await Promise.all(PATHS_OF_PAGES.map((path) => pageHtml(template, path, SITE)));
    const tags = new Set(all.flatMap((html) => [...textIn(html).matchAll(/<\/?([^\s>]+)/g)].map((m) => m[1])));
    expect([...tags].sort()).toEqual(["a", "code", "em", "h1", "h2", "h3", "li", "nav", "ol", "p", "strong", "ul"]);
  });

  it("keeps an unknown address out of search results", async () => {
    const html = await pageHtml(template, "/nope", SITE);
    expect(html).toContain("noindex");
    expect(html).not.toContain('<div class="page-text">');
  });

  it("leaves out full addresses when the site's own is not known", async () => {
    const html = await pageHtml(template, "/", "");
    expect(html).not.toContain("canonical");
    expect(html).not.toContain("ld+json");
  });

  it("knows which file a lesson or a course comes from", () => {
    const files = Object.keys(import.meta.glob(["/src/patterns/*.ts", "/src/courses/content/*.ts"]));
    for (const path of PATHS_OF_PAGES) {
      const file = sourceOf(path);
      if (file) expect(files).toContain(`/${file}`);
    }
    expect(sourceOf("/")).toBeNull();
  });
});
