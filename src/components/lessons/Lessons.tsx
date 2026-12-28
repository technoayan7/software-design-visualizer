import { useEffect } from "react";
import { JOURNEY_OF } from "../../lib/journeys";
import { VIEW_INFO } from "../../lib/pages";
import { useProgress } from "../../lib/progress";
import { lessonsUrl, mapUrl } from "../../lib/site";
import { CATEGORY_META, TRACK_META } from "../../lib/theme";
import { lessonsIn } from "../../lib/tracks";
import { CATEGORIES, LESSONS, lessonInfo } from "../../patterns/catalog";
import { TRACKS, type PatternId, type Track } from "../../patterns/types";
import { PictureCard } from "../layout/PictureCard";
import { SiteHeader } from "../layout/SiteHeader";
import { MapPicture } from "../map/MapPicture";
import { JourneyLink } from "./JourneyLink";
import { BigLessonLink, LessonLink } from "./LessonCards";

/** Easy to follow, and asked about in many interviews. The easiest one comes first. */
const START_WITH: PatternId[] = ["openWebsite", "cacheAside", "llm", "observer", "raceCondition", "urlShortener"];

const TRACK_INTRO: Record<Track, string> = {
  lld: "How to write code that is easy to change: the SOLID principles, the classic design patterns, and threads. Each one is told with an everyday example.",
  hld: "How the internet works, then load balancers, caches, queues and databases under live traffic, then whole systems.",
  ai: "How a model reads and answers, then what you build around it: search in your own documents, tools and agents, guardrails, tests and costs.",
  infra: "From a container to a service on the internet: Docker, Kubernetes, Terraform, releases without downtime, and dashboards that tell you what's wrong.",
};

const SECTION_TITLE = "text-[26px] font-semibold tracking-tight text-zinc-50";

export default function Lessons() {
  const { done } = useProgress();
  useEffect(() => {
    document.title = VIEW_INFO.lessons.title;
    // The page is drawn after the browser looked for the #track, so go there now.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div className="min-h-full bg-[var(--canvas)] text-zinc-300">
      <SiteHeader view="lessons" />
      <main className="mx-auto max-w-[1240px] px-5 pb-20 pt-4 sm:px-8 sm:pt-6">
        <h1 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[44px]">All {LESSONS.length} lessons</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-zinc-400">Each lesson is one idea you can play, break and read. You don't need them all: pick a subject, or start with one of the six below.</p>
        <nav aria-label="Subjects" className="mt-6 flex flex-wrap gap-2">
          {TRACKS.map((track) => (
            <a key={track} href={lessonsUrl(track)} className="rounded-xl border border-zinc-700 px-3.5 py-2 text-[14.5px] font-medium text-zinc-100 transition-colors hover:border-zinc-500">
              {TRACK_META[track].label} <span className="font-normal text-zinc-400">{lessonsIn(track).length}</span>
            </a>
          ))}
        </nav>

        <section aria-labelledby="start-with" className="py-12">
          <h2 id="start-with" className={SECTION_TITLE}>
            Good ones to start with
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {START_WITH.map((id) => (
              <li key={id}>
                <BigLessonLink lesson={lessonInfo(id)} isDone={done.has(id)} />
              </li>
            ))}
          </ul>
        </section>

        {TRACKS.map((track) => (
          <section key={track} id={track} className="scroll-mt-2 border-t border-zinc-800 py-12">
            <h2 className={SECTION_TITLE}>
              {TRACK_META[track].label} <span className="font-normal text-zinc-500">{lessonsIn(track).length} lessons</span>
            </h2>
            <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-zinc-400">{TRACK_INTRO[track]}</p>
            <JourneyLink journey={JOURNEY_OF[track]} />
            {CATEGORIES.filter((c) => CATEGORY_META[c].track === track).map((category) => (
              <div key={category} className="mt-8">
                <h3 className="flex items-center gap-2 text-[14px] font-medium text-zinc-300">
                  <span className="size-2 rounded-full" style={{ background: CATEGORY_META[category].color }} aria-hidden />
                  {CATEGORY_META[category].label}
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {LESSONS.filter((l) => l.category === category).map((l) => (
                    <LessonLink key={l.id} lesson={l} isDone={done.has(l.id)} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        <section aria-labelledby="map" className="border-t border-zinc-800 py-12">
          <h2 id="map" className={SECTION_TITLE}>
            See how they connect
          </h2>
          <div className="mt-6">
            <PictureCard
              title="Your map of software design"
              text="Every lesson is a light on one big map. It goes on when you learn it, and fades when it's time to look again."
              href={mapUrl()}
              picture={<MapPicture />}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
