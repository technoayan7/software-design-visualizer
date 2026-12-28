import { COURSES, courseInfo, topicsOf } from "../courses/catalog.ts";
import type { CourseInfo } from "../courses/types.ts";
import { LESSONS, isPatternId, lessonInfo } from "../patterns/catalog.ts";
import type { LessonInfo, PatternId } from "../patterns/types.ts";
import { SITE_DESCRIPTION, SITE_NAME, aboutUrl, aiAssistantUrl, courseUrl, coursesUrl, drawUrl, foodOrderUrl, idOf, journeysUrl, lessonUrl, lessonsUrl, mapUrl, mockUrl, practiceUrl, productionUrl, roadmapUrl, slugOf, zoomUrl } from "./site.ts";
import { CATEGORY_META } from "./theme.ts";

/** What search engines and link previews show for a page. */
export interface PageInfo {
  path: string;
  title: string;
  description: string;
  /** Preview picture, in `public/`. */
  image: string;
}

export const VIEWS = ["home", "journeys", "lessons", "courses", "foodOrder", "production", "aiAssistant", "zoom", "map", "roadmap", "practice", "mock", "draw", "about"] as const;
export type View = (typeof VIEWS)[number];

const info = (path: string, title: string, description: string): PageInfo => ({ path, title: `${title} · ${SITE_NAME}`, description, image: "/og.jpg" });

export const VIEW_INFO: Record<View, PageInfo> = {
  home: { path: "/", title: `${SITE_NAME}: design patterns & system design`, description: SITE_DESCRIPTION, image: "/og.jpg" },
  journeys: info(journeysUrl(), "Journeys: how software works, end to end", "Follow one thing from start to end: a food order, a question to an AI, a code change, a payment. Animated, in simple words, nothing to read first."),
  lessons: info(lessonsUrl(), "All lessons on design patterns, system design and AI", `All ${LESSONS.length} animated lessons in one list: software design, system design, AI and infrastructure. With a few good ones to start with, and a map of them all.`),
  courses: info(coursesUrl(), "Short courses for software engineers", "Eleven short courses for work: AI engineering, Go, Java and Spring Boot, Kafka, MySQL, Redis, Docker, Kubernetes, AWS, Prometheus and Grafana."),
  foodOrder: info(foodOrderUrl(), "What happens when you order food", "Follow one food order from your phone to the kitchen and back. An animated journey through a gateway, a service, a database and a queue, in simple words."),
  production: info(productionUrl(), "How real software runs", "From a code change to a customer's answer: Docker, Helm, Kubernetes, secrets, gateways, canary releases and monitoring. One animated journey, in simple words."),
  aiAssistant: info(aiAssistantUrl(), "How an AI assistant works", "One question to a shop's AI, followed step by step: tokens, search, tools, an agent that asks first, guardrails, costs and tests. Animated, in simple words."),
  zoom: info(zoomUrl(), "Zoom into a payment system", "Fly from a whole payment system into one service, then into the design pattern inside it, and down to the code. Animated, in simple words."),
  map: info(mapUrl(), "Map of software design", "All lessons as one living map: see how design patterns, system design, AI and the cloud fit together. Lessons light up as you learn them."),
  roadmap: info(roadmapUrl(), "System design and interview roadmap", "Learning paths for your first job, for mid-level, senior and staff interviews, for Kubernetes and the cloud, and for AI. Each one lists what to learn, in order."),
  practice: info(practiceUrl(), "Software design interview questions and answers", "Software design interview questions with short answers, for beginners, experienced engineers and senior or staff engineers. Missed questions come back later."),
  mock: info(mockUrl(), "Mock system design interview", "Practise a system design or low-level design interview: one question, 45 minutes and six timed parts. Then compare your notes with a worked answer."),
  draw: info(drawUrl(), "Draw a system design, then defend it", "Draw a system from memory. Then watch it run, see it break, and answer the question every interviewer asks: what happens now?"),
  about: info(aboutUrl(), "About this site and who makes it", "Who makes Software Design Visualizer, and why every lesson is free. If a lesson helped you, here is how you can help to keep the site online."),
};

/** For lessons that some people look for by the long name. */
const LONG_NAMES: Partial<Record<PatternId, string>> = {
  rag: "RAG (Retrieval-Augmented Generation)",
  mcp: "MCP (Model Context Protocol)",
  cdn: "CDN (Content Delivery Network)",
};

const PATTERN_GROUPS = ["creational", "structural", "behavioral"];
/** "Observer" alone could be anything, so say that it's a design pattern. */
const fullName = ({ id, name, category }: LessonInfo) => LONG_NAMES[id] ?? (PATTERN_GROUPS.includes(category) ? `${name} design pattern` : name);

const KIND = {
  lld: { title: "Animated guide with code", text: "Animated diagrams, code in five languages, and interview questions with answers." },
  hld: { title: "Animated system design guide", text: "Animated diagrams, failures you can cause, and interview questions with answers." },
  ai: { title: "Animated AI guide", text: "Animated diagrams, the theory in simple words, and interview questions with answers." },
  infra: { title: "Animated DevOps guide", text: "Animated diagrams, real config files, and interview questions with answers." },
} as const;

const kindOf = ({ category }: LessonInfo) => KIND[CATEGORY_META[category].track];

/** The site's name isn't in it: there is no room, and search engines show it above the title. */
export const lessonTitle = (lesson: LessonInfo) => `${fullName(lesson)} · ${kindOf(lesson).title}`;

export function lessonPage(id: PatternId): PageInfo {
  const lesson = lessonInfo(id);
  return {
    path: lessonUrl(id),
    title: lessonTitle(lesson),
    description: `${lesson.tagline}. ${kindOf(lesson).text}`,
    image: `/og/${slugOf(id)}.jpg`,
  };
}

export const coursePage = (course: CourseInfo): PageInfo =>
  info(courseUrl(course.id), `${course.name} course`, `${course.tagline}. ${topicsOf(course).length} short topics with small animated diagrams, in simple words.`);

export const ALL_PAGES: PageInfo[] = [...VIEWS.map((v) => VIEW_INFO[v]), ...COURSES.map(coursePage), ...LESSONS.map((l) => lessonPage(l.id))];

/** Which page an address belongs to, or `null` when there is no such page. */
export function pageAt(pathname: string): { lesson: PatternId } | { course: CourseInfo } | { view: View } | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const view = VIEWS.find((v) => VIEW_INFO[v].path === path);
  if (view) return { view };
  const course = path.startsWith("/courses/") && courseInfo(path.slice("/courses/".length));
  if (course) return { course };
  const id = idOf(path.replace(/^\/lessons\//, ""));
  return path.startsWith("/lessons/") && isPatternId(id) ? { lesson: id } : null;
}

/** Links used to look like `/?p=<id>` and `/?view=<name>`. Gives their new address, or `null` for any other link. */
export function movedTo(search: string, hash = ""): string | null {
  const params = new URLSearchParams(search);
  const id = params.get("p");
  const view = VIEWS.find((v) => v === params.get("view"));
  const path = isPatternId(id) ? lessonUrl(id) : view && VIEW_INFO[view].path;
  if (!path) return null;
  params.delete("p");
  params.delete("view");
  return `${path}${params.size > 0 ? `?${params}` : ""}${hash}`;
}
