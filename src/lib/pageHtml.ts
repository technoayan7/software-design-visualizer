import { loadCourse } from "../courses";
import { COURSES } from "../courses/catalog";
import type { CourseInfo } from "../courses/types";
import type { JourneyGuide } from "../journey/guide";
import type { Chapter } from "../journey/clock";
import type { Part } from "../journey/parts";
import { loadLesson } from "../patterns";
import { lessonInfo } from "../patterns/catalog";
import { TRACKS, type PatternId } from "../patterns/types";
import { MARKS } from "./marks";
import { ALL_PAGES, VIEWS, VIEW_INFO, coursePage, lessonPage, pageAt, type PageInfo, type View } from "./pages";
import { PATHS } from "./paths";
import { ABOUT, AUTHOR, PERKS, canSupport } from "./support";
import { SITE_NAME, courseUrl, coursesUrl, lessonUrl, lessonsUrl } from "./site";
import { TRACK_META } from "./theme";
import { lessonsIn } from "./tracks";

/**
 * What is in a page's HTML before the app starts: its title and tags, facts for search engines, and its text.
 * Search engines, AI assistants and link previews often read only this. Everyone else sees the app, which takes its place.
 * Only the build and the dev server use this file: it can load every lesson.
 */

export const PATHS_OF_PAGES = ALL_PAGES.map((p) => p.path);

/** The marks in index.html that this file fills in. */
const HEAD = "<!--page-->";
const TEXT = "<!--text-->";

/** The finished HTML of one address. `site` is where the site lives, such as `https://example.com`, or "" when that isn't known. */
export async function pageHtml(template: string, path: string, site: string): Promise<string> {
  for (const mark of [HEAD, TEXT]) if (!template.includes(mark)) throw new Error(`index.html has lost its ${mark} mark`);
  const page = pageAt(path);
  if (!page) return template.replace(HEAD, `<title>Page not found · ${SITE_NAME}</title>\n    <meta name="robots" content="noindex" />`).replace(TEXT, "");
  const info = "lesson" in page ? lessonPage(page.lesson) : "course" in page ? coursePage(page.course) : VIEW_INFO[page.view];
  const facts = site ? [`<script type="application/ld+json">${JSON.stringify(factsOf(page, info, site)).replace(/</g, "\\u003c")}</script>`] : [];
  const text = "lesson" in page ? await lessonText(page.lesson) : "course" in page ? await courseText(page.course) : await viewText(page.view);
  const head = [...tagsOf(info, site), ...facts].join("\n    ");
  return template.replace(HEAD, () => head).replace(TEXT, () => `<div class="page-text">\n${text}\n${SITE_LINKS}\n</div>`);
}

/** The app without the text of any page. It opens every address when there is no internet. */
export const shellHtml = (template: string) => template.replace(HEAD, `<title>${SITE_NAME}</title>\n    <meta name="robots" content="noindex" />`).replace(TEXT, "");

/** The file a page's words come from, to say when they last changed. The other pages are made of many files. */
export function sourceOf(path: string): string | null {
  const page = pageAt(path);
  if (!page || "view" in page) return null;
  return "lesson" in page ? `src/patterns/${page.lesson}.ts` : `src/courses/content/${page.course.id}.ts`;
}

type Page = NonNullable<ReturnType<typeof pageAt>>;

/* ── the head ─────────────────────────────────────────────────────── */

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The name of a page: its title without what comes after it. */
const nameOf = (page: PageInfo) => page.title.split(" · ")[0];

function tagsOf(page: PageInfo, site: string): string[] {
  const meta = (key: "name" | "property", id: string, content: string) => `<meta ${key}="${id}" content="${escape(content)}" />`;
  const picture = page.image === "/og.jpg" ? "Watch software design work: a diagram of a link shortener, with its service, cache and database" : `Diagram from the lesson: ${nameOf(page)}`;
  return [
    `<title>${escape(page.title)}</title>`,
    meta("name", "description", page.description),
    ...(site ? [`<link rel="canonical" href="${site}${page.path}" />`, meta("property", "og:url", site + page.path)] : []),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    meta("property", "og:image", site + page.image),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", picture),
    meta("name", "twitter:card", "summary_large_image"),
  ];
}

/** The page in the words of schema.org, so a search engine knows what kind of thing it is and where it belongs. */
function factsOf(page: Page, info: PageInfo, site: string): object {
  const url = site + info.path;
  const about = { name: nameOf(info), description: info.description, url, image: site + info.image, inLanguage: "en", isAccessibleForFree: true };
  const home = { "@type": "WebSite", "@id": `${site}/#site`, name: SITE_NAME, url: `${site}/` };
  const graph = (...things: object[]) => ({ "@context": "https://schema.org", "@graph": things });
  /** The way from the home page to this one. */
  const trail = (...between: View[]) => ({
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", item: `${site}/` }, ...between.map((v) => ({ name: nameOf(VIEW_INFO[v]), item: site + VIEW_INFO[v].path })), { name: about.name, item: url }].map((step, i) => ({ "@type": "ListItem", position: i + 1, ...step })),
  });

  if ("lesson" in page) {
    const { name, keywords } = lessonInfo(page.lesson);
    return graph({ "@type": "LearningResource", ...about, learningResourceType: "Animated lesson", teaches: name, keywords, isPartOf: home }, trail("lessons"));
  }
  if ("course" in page) return graph({ "@type": "Course", ...about, provider: { "@type": "Organization", name: SITE_NAME, url: `${site}/` }, isPartOf: home }, trail("courses"));
  if (page.view === "home") {
    const app = { "@type": "WebApplication", ...about, name: SITE_NAME, applicationCategory: "EducationalApplication", operatingSystem: "Any", isPartOf: { "@id": home["@id"] } };
    return graph({ ...home, description: info.description, inLanguage: "en" }, app);
  }
  return graph({ "@type": "WebPage", ...about, isPartOf: home }, trail(...(info.path.startsWith("/journeys/") ? (["journeys"] as const) : [])));
}

/* ── the text ─────────────────────────────────────────────────────── */

/** `code`, **bold** and *emphasis* as HTML. */
function rich(text: string): string {
  return text
    .split(MARKS)
    .map((part) => {
      const inside = (n: number) => part.slice(n, -n);
      if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return `<code>${escape(inside(1))}</code>`;
      if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return `<strong>${rich(inside(2))}</strong>`;
      if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) return `<em>${escape(inside(1))}</em>`;
      return escape(part);
    })
    .join("");
}

const el = (tag: string, text: string) => `<${tag}>${rich(text)}</${tag}>`;
const list = (items: string[], tag: "ul" | "ol" = "ul") => (items.length > 0 ? `<${tag}>\n${items.map((item) => `<li>${item}</li>`).join("\n")}\n</${tag}>` : "");
const link = (href: string, name: string, note = "") => `<a href="${escape(href)}">${escape(name)}</a>${note && `: ${rich(note)}`}`;
/** Joins the parts that are there. */
const lines = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join("\n");

const lessonLink = (id: PatternId, note = lessonInfo(id).tagline) => link(lessonUrl(id), lessonInfo(id).name, note);
const pageLink = (view: View) => link(VIEW_INFO[view].path, nameOf(VIEW_INFO[view]), VIEW_INFO[view].description);

const SITE_LINKS = `<nav>${el("h2", SITE_NAME)}\n${list(VIEWS.map((v) => link(VIEW_INFO[v].path, nameOf(VIEW_INFO[v]))))}</nav>`;

async function lessonText(id: PatternId): Promise<string> {
  const lesson = await loadLesson(id);
  const { guide, interview, theory } = lesson;
  const steps = lesson.build(lesson.defaultConfig);
  return lines(
    `<p>${link("/", "Home")} / ${link(lessonsUrl(), "All lessons")}</p>`,
    el("h1", lesson.name),
    el("p", `${lesson.tagline}.`),
    el("p", lesson.intent),
    theory && lines(el("h2", "The idea"), el("p", theory.picture), list(theory.ideas.map((i) => `${el("strong", i.name)}: ${rich(i.what)}`))),
    el("h2", "Step by step"),
    list(steps.map((s) => `${el("strong", s.title)}. ${rich(s.narrative)} ${rich(s.insight)}`), "ol"),
    guide && lines(el("h2", "Use it when"), list(guide.useWhen.map(rich)), el("h2", "Avoid it when"), list(guide.avoidWhen.map(rich))),
    interview &&
      lines(
        el("h2", "Interview questions and answers"),
        el("p", interview.pitch),
        ...interview.followUps.flatMap((f) => [el("h3", f.q), el("p", f.a)]),
        el("h2", "Trade-offs to name"),
        list(interview.tradeoffs.map(rich)),
      ),
    guide && lines(el("h2", "Related lessons"), list(guide.related.map((r) => lessonLink(r.id, r.note)))),
  );
}

async function courseText(course: CourseInfo): Promise<string> {
  const content = await loadCourse(course.id);
  return lines(
    `<p>${link("/", "Home")} / ${link(coursesUrl(), "Courses")}</p>`,
    el("h1", course.name),
    el("p", course.intro),
    ...course.sections.flatMap((section) => [
      el("h2", section.name),
      ...section.topics.map((topic) => {
        const { points, mixup, ask } = content[topic.id];
        return lines(
          el("h3", topic.name),
          list(points.map(rich)),
          mixup && el("p", mixup),
          ask && lines(el("p", `**${ask.q}**`), el("p", ask.a)),
          topic.lessons && list(topic.lessons.map((id) => lessonLink(id))),
        );
      }),
    ]),
  );
}

const lessonLists = () => TRACKS.map((track) => lines(el("h2", TRACK_META[track].label), list(lessonsIn(track).map((l) => lessonLink(l.id))))).join("\n");
const courseList = () => list(COURSES.map((c) => link(courseUrl(c.id), c.name, c.tagline)));
const chapterList = (chapters: Chapter[]) => list(chapters.map((c) => `${el("strong", c.title)}. ${rich(c.text)}`), "ol");

const partsText = (parts: Part[], guide: JourneyGuide) =>
  parts
    .map((part) =>
      lines(
        el("h2", part.name),
        el("p", part.question),
        chapterList(part.chapters),
        ...(guide.theory[part.id] ?? []).flatMap((t) => [el("h3", t.name), el("p", t.what), t.why && el("p", t.why)]),
      ),
    )
    .join("\n");

/** Only what the page itself shows: the part about tips needs a way to give one. */
const aboutText = () => lines(el("h2", AUTHOR), ...ABOUT.map((text) => el("p", text)), canSupport && lines(el("h2", "Light a star"), list(PERKS.map((p) => `${el("strong", p.title)}. ${rich(p.text)}`))));

/** What is on a page that is neither a lesson nor a course, under its name and description. */
const VIEW_TEXT: Partial<Record<View, () => string | Promise<string>>> = {
  home: () => lines(el("h2", "Journeys"), list((["foodOrder", "aiAssistant", "production", "zoom"] as const).map(pageLink)), el("h2", "Courses"), courseList(), lessonLists()),
  journeys: () => list((["foodOrder", "aiAssistant", "production", "zoom"] as const).map(pageLink)),
  lessons: lessonLists,
  courses: courseList,
  about: aboutText,
  foodOrder: async () => chapterList((await import("../journey/foodOrder")).chaptersOf(false)),
  production: async () => partsText((await import("../journey/production")).PARTS, (await import("../journey/productionGuide")).GUIDE),
  aiAssistant: async () => partsText((await import("../journey/ai")).PARTS, (await import("../journey/aiGuide")).GUIDE),
  roadmap: () => PATHS.map((p) => lines(el("h2", p.name), el("p", `${p.goal} ${p.time}.`), ...p.chapters.flatMap((c) => [el("h3", c.title), el("p", c.why), list(c.lessons.map((id) => lessonLink(id)))]))).join("\n"),
};

async function viewText(view: View): Promise<string> {
  const name = view === "home" ? "Watch software design work" : nameOf(VIEW_INFO[view]);
  return lines(el("h1", name), el("p", VIEW_INFO[view].description), await VIEW_TEXT[view]?.());
}
