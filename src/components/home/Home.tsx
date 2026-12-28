import { Suspense, lazy, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { COURSES } from "../../courses/catalog";
import { PATHS, getPath, lessonsOf, nextLesson } from "../../lib/paths";
import { useProgress } from "../../lib/progress";
import { REPO_URL, courseUrl, coursesUrl, drawUrl, foodOrderUrl, journeysUrl, lessonUrl, lessonsUrl, mockUrl, practiceUrl, roadmapUrl } from "../../lib/site";
import { TRACK_META } from "../../lib/theme";
import { lessonsIn } from "../../lib/tracks";
import { loadLesson } from "../../patterns";
import { LESSONS, lessonInfo } from "../../patterns/catalog";
import { TRACKS } from "../../patterns/types";
import { JOURNEY_CARDS } from "../journey/journeyCards";
import { PictureCard } from "../layout/PictureCard";
import { SiteHeader } from "../layout/SiteHeader";
import { PRIMARY, SECONDARY } from "../layout/buttons";

/** The playing lesson needs the diagram library, so it arrives after the page itself. Without it, the rest of the page still works. */
const LiveLesson = lazy(async () => {
  try {
    const [{ LiveLesson: Live }, lesson] = await Promise.all([import("./LiveLesson"), loadLesson("loadBalancer")]);
    return { default: () => <Live lesson={lesson} /> };
  } catch {
    return { default: LiveLessonMissing };
  }
});

const LiveLessonMissing = () => (
  <p className="grid h-full place-items-center rounded-3xl border border-zinc-800 px-8 text-center text-[15px] text-zinc-400">
    The animation didn't load. Check your internet connection, then reload the page.
  </p>
);

/**
 * The main button. New readers start with a journey that needs no code, or with the first lesson of the goal they picked.
 * Readers who come back go on with the lesson they left, or with the next one on their path.
 */
function StartOrContinue() {
  const { done, last, path } = useProgress();
  const unfinished = last && last.step < last.total && !done.has(last.id) ? last : null;
  const id = unfinished?.id ?? (done.size > 0 ? nextLesson(getPath(path ?? "all"), done, last?.id) : null);
  if (!id) {
    const first = path && lessonsOf(getPath(path))[0];
    return (
      <>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={first ? lessonUrl(first) : foodOrderUrl()} className={`${PRIMARY} group !px-5 !py-3.5 !text-[16px]`}>
            {first ? "Start your first lesson" : "Start: follow a pizza order"} <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href={lessonsUrl()} className={`${SECONDARY} !px-5 !py-3.5 !text-[16px]`}>
            See all lessons
          </a>
        </div>
        <p className="mt-5 text-[14.5px] text-zinc-400">{first ? "Free. No account needed." : "The pizza takes about a minute. No code, no account, and it's free."}</p>
      </>
    );
  }
  return (
    <a href={lessonUrl(id, unfinished?.step)} className="group mt-8 flex max-w-[440px] items-center gap-4 rounded-2xl bg-zinc-100 px-5 py-3.5 text-zinc-950 transition-colors hover:bg-zinc-50">
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold">
          {unfinished ? "Continue" : "Next"}: {lessonInfo(id).name}
        </span>
        <span className="block text-[14px]">
          {unfinished && `Step ${unfinished.step} of ${unfinished.total}`}
          {unfinished && done.size > 0 && " · "}
          {done.size > 0 && `${done.size} of ${LESSONS.length} lessons done`}
        </span>
      </span>
      <ArrowRight size={19} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-1" />
    </a>
  );
}

const SECTION = "border-t border-zinc-800 py-12";
const SECTION_TITLE = "text-[26px] font-semibold tracking-tight text-zinc-50";
const QUIET_LINK = "text-zinc-200 underline decoration-zinc-600 underline-offset-[6px] hover:text-zinc-50 hover:decoration-zinc-300";

/** One part of the site: its name leads to its page, and the links below go straight to what is in it. */
const Shelf = ({ title, href, text, children }: { title: string; href: string; text: string; children: ReactNode }) => (
  <li>
    <h3>
      <a href={href} className="group inline-flex items-center gap-2 text-[18px] font-semibold text-zinc-100 hover:text-zinc-50">
        {title} <ArrowRight size={17} aria-hidden className="text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-zinc-100" />
      </a>
    </h3>
    <p className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-zinc-400">{text}</p>
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px] leading-8">{children}</ul>
  </li>
);

const ShelfLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <li>
    <a href={href} className={QUIET_LINK}>
      {children}
    </a>
  </li>
);

export function Home() {
  return (
    <div className="min-h-full bg-[var(--canvas)] text-zinc-300">
      <SiteHeader />

      <main className="mx-auto max-w-[1240px] px-5 pb-12 sm:px-8">
        <section className="grid items-center gap-x-12 gap-y-10 pb-14 pt-6 lg:grid-cols-[5fr_7fr] lg:pt-8">
          <div>
            <h1 className="text-balance text-[40px] font-semibold leading-[1.06] tracking-tight text-zinc-50 sm:text-[56px] lg:text-[48px] xl:text-[56px]">Watch software design work</h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-zinc-400 sm:text-[18px]">
              See how apps, servers and code really work, in simple words. {LESSONS.length} animated lessons that you can play, break and read.
            </p>
            <StartOrContinue />
          </div>
          {/* Its height never depends on the lesson, so nothing jumps when that arrives. */}
          <div className="h-[560px] min-w-0 max-sm:-mx-2 sm:h-[620px] lg:h-[clamp(500px,calc(100dvh-130px),620px)]">
            <Suspense fallback={<div className="h-full rounded-3xl border border-zinc-800 bg-zinc-900/50" />}>
              <LiveLesson />
            </Suspense>
          </div>
        </section>

        <section aria-labelledby="journeys" className={SECTION}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="journeys" className={SECTION_TITLE}>
              See how it all fits together
            </h2>
            <a href={journeysUrl()} className={`text-[15px] ${QUIET_LINK}`}>
              All journeys
            </a>
          </div>
          <ul className="mt-6 grid gap-4 lg:grid-cols-3">
            {[JOURNEY_CARDS.foodOrder, JOURNEY_CARDS.aiAssistant, JOURNEY_CARDS.production].map((card) => (
              <li key={card.href}>
                <PictureCard {...card} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="goals" className={SECTION}>
          <h2 id="goals" className={SECTION_TITLE}>
            What is your goal?
          </h2>
          <p className="mt-2 text-[15px] text-zinc-400">Pick one, and get a roadmap: which lessons to do, and in what order.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PATHS.map((path) => (
              <li key={path.id} className="last:sm:max-lg:col-span-2">
                <a href={roadmapUrl(path.id)} className="group flex h-full items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 py-3.5 transition-colors hover:border-zinc-600 lg:flex-col lg:items-start lg:p-5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-semibold leading-snug text-zinc-100">{path.name}</span>
                    <span className="mt-1 block text-[14px] text-zinc-400">
                      <span className="lg:block">{path.time}</span>
                      <span className="lg:hidden"> · </span>
                      <span className="lg:block">{lessonsOf(path).length} lessons</span>
                    </span>
                  </span>
                  <ArrowRight size={18} aria-hidden className="shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-zinc-100" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="look-around" className={SECTION}>
          <h2 id="look-around" className={SECTION_TITLE}>
            Or look around
          </h2>
          <ul className="mt-7 grid gap-x-12 gap-y-10 md:grid-cols-3">
            <Shelf title="Lessons" href={lessonsUrl()} text="One idea at a time. Play it, break it, then read the code behind it.">
              {TRACKS.map((track) => (
                <ShelfLink key={track} href={lessonsUrl(track)}>
                  {TRACK_META[track].label} <span className="text-zinc-400">{lessonsIn(track).length}</span>
                </ShelfLink>
              ))}
            </Shelf>
            <Shelf title="Courses" href={coursesUrl()} text="One tool at a time, in short topics. Made for your first weeks at work.">
              {COURSES.map((course) => (
                <ShelfLink key={course.id} href={courseUrl(course.id)}>
                  {course.name}
                </ShelfLink>
              ))}
            </Shelf>
            <Shelf title="Practice" href={practiceUrl()} text="Get ready for an interview. The questions you miss come back the next day.">
              <ShelfLink href={practiceUrl()}>Answer real questions</ShelfLink>
              <ShelfLink href={mockUrl()}>Take a mock interview</ShelfLink>
              <ShelfLink href={drawUrl()}>Draw it, then defend it</ShelfLink>
            </Shelf>
          </ul>
        </section>
      </main>

      <footer className="border-t border-zinc-800">
        <p className="mx-auto max-w-[1240px] px-5 py-8 text-[14px] text-zinc-400 sm:px-8">
          Free and open source under the MIT license.{" "}
          <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} className="text-zinc-200 underline underline-offset-4 hover:text-zinc-50">
            Add a lesson
          </a>{" "}
          or see the code on{" "}
          <a href={REPO_URL} className="text-zinc-200 underline underline-offset-4 hover:text-zinc-50">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
