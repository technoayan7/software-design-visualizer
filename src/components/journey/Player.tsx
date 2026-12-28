import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import type { Chapter } from "../../journey/clock";
import { lessonUrl } from "../../lib/site";
import { canSpeak, say, speakingSeconds } from "../../lib/voice";
import { lessonInfo } from "../../patterns/catalog";
import { PRIMARY } from "../layout/buttons";
import { createStage, type Show, type Stage } from "./stage";

const ICON_BUTTON = "grid size-11 shrink-0 place-items-center rounded-full text-zinc-200 transition-colors hover:bg-white/10 hover:text-zinc-50 disabled:opacity-35 disabled:hover:bg-transparent";
/** With less motion there is no flight: every chapter is one still picture, just before its end. */
const STILL = 0.4;

export const TEXT_LINK = "w-fit text-left text-[15px] font-medium text-zinc-100 underline decoration-zinc-600 underline-offset-[6px] hover:text-white hover:decoration-zinc-300";

/** The one thing the reader can break in a journey. */
export interface Breakable {
  /** The switch: its name, whether it looks on when all is well, and its colour when it's on. */
  label: string;
  onWhenWell: boolean;
  color: string;
  /** The button at the end, for readers who haven't tried it. */
  offer: string;
  icon: LucideIcon;
  /** Where the story goes on after the switch: when it breaks, and when it works again. */
  from: { broken: string; well: string };
}

interface Props {
  showOf: (broken: boolean) => Show;
  breakable?: Breakable;
  /** Above the picture. */
  top?: ReactNode;
  /** More links under the words of a chapter. */
  more?: (chapter: Chapter) => ReactNode;
  /** What to do after this journey: another one on the same page, or another page. */
  next?: { label: string } & ({ go: () => void } | { href: string });
}

/** Plays one journey: the words, the picture, and a bar to drag through it. */
export function Player({ showOf, breakable, top, more, next }: Props) {
  const calm = !!useReducedMotion();
  const [broken, setBroken] = useState(false);
  const show = useMemo(() => showOf(broken), [showOf, broken]);
  const { clock } = show;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(!calm);
  const [over, setOver] = useState(false);
  /** It waits while the reader is further down on the page. */
  const [seen, setSeen] = useState(true);
  /** Whether a voice tells the story. "failed": this browser couldn't speak. */
  const [voice, setVoice] = useState<"off" | "on" | "failed">("off");

  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage>(null);
  const time = useRef(0);
  const showNow = useRef(show);

  /** Every frame, so it writes to the page itself; React only hears about a new chapter. */
  const onTime = useCallback((t: number) => {
    time.current = t;
    const { total, indexAt } = showNow.current.clock;
    if (slider.current) slider.current.value = String(t);
    if (bar.current) bar.current.style.width = `${(t / total) * 100}%`;
    if (knob.current) knob.current.style.left = `${(t / total) * 100}%`;
    setIndex(indexAt(t));
    if (t < total) setOver(false);
  }, []);
  useEffect(() => {
    const made = createStage(canvas.current!, area.current!, showNow.current, onTime, () => {
      setPlaying(false);
      setOver(true);
    });
    stage.current = made;
    return () => made.destroy();
  }, [onTime]);
  useEffect(() => stage.current?.play(playing && seen), [playing, seen]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  const goTo = (to: number, on = clock) => {
    const { startOf, chapters, total } = on;
    const chapter = chapters[Math.min(Math.max(to, 0), chapters.length - 1)];
    const start = startOf(chapter.id);
    stage.current?.seek(calm ? Math.min(total, start + chapter.seconds - STILL) : start, calm);
    setPlaying(!calm);
  };
  useEffect(() => {
    if (calm) stage.current?.seek(2, true);
  }, [calm]);

  const flip = ({ from }: Breakable) => {
    const other = showOf(!broken);
    showNow.current = other;
    stage.current?.setShow(other);
    setBroken(!broken);
    goTo(other.clock.chapters.findIndex((c) => c.id === (broken ? from.well : from.broken)), other.clock);
  };
  const toggle = () => {
    if (over) goTo(0);
    // The voice can't go on in the middle of a sentence, so this part starts again.
    else if (!playing && voice === "on") goTo(index);
    else setPlaying(!playing);
  };
  const act = useRef({ toggle, goTo, index, seen });
  useEffect(() => {
    act.current = { toggle, goTo, index, seen };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("button, a, input, summary, [role=dialog]") || !act.current.seen || e.metaKey || e.ctrlKey || e.altKey) return;
      const { toggle: play, goTo: go, index: at } = act.current;
      if (e.key === " " && !calm) play();
      else if (e.key === "ArrowRight") go(at + 1);
      else if (e.key === "ArrowLeft") go(at - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [calm]);

  const chapter = clock.chapters[Math.min(index, clock.chapters.length - 1)];
  const last = index === clock.chapters.length - 1;

  const speaking = voice === "on" && seen && (playing || calm);
  useEffect(() => {
    const { say: words, seconds, id } = chapter;
    if (!speaking || !words) return;
    // Slower, so the picture takes as long as the words. If the voice is slower still, the picture waits for it at the end of the part.
    const speed = Math.min(1, seconds / speakingSeconds(words));
    stage.current?.pace(speed, clock.startOf(id) + seconds - 0.01);
    const stop = say(words, (worked) => {
      stage.current?.pace(speed, Infinity);
      if (!worked) setVoice("failed");
    });
    return () => {
      stop();
      stage.current?.pace(1, Infinity);
    };
  }, [speaking, chapter, clock]);
  const listen = () => {
    if (voice === "on") return setVoice("off");
    setVoice("on");
    goTo(over ? 0 : index);
  };
  const on = broken !== breakable?.onWhenWell;
  const nextLook = broken || !breakable ? PRIMARY : TEXT_LINK;
  const nextLabel = next && (
    <>
      {next.label} <ArrowRight size={16} aria-hidden className="inline" />
    </>
  );

  return (
    // The journey is always at night, whatever theme the site has.
    <div data-theme="night" className="relative isolate flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--canvas)] text-zinc-200">
        <canvas ref={canvas} data-chapter={chapter.id} aria-hidden className="absolute inset-0 -z-10 size-full" />

        {top}
        <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row sideways:flex-row">
          <section aria-label="What happens" aria-live="polite" className="relative h-[226px] shrink-0 px-5 sm:px-10 lg:h-auto lg:w-[clamp(340px,33vw,480px)] lg:pl-14 lg:pr-0 sideways:h-auto sideways:w-[42%] sideways:pl-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${chapter.id}${broken}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } }}
                exit={{ opacity: 0, y: -14, transition: { duration: 0.18 } }}
                className="flex h-full flex-col lg:justify-center sideways:justify-center"
              >
                <h1 className="text-balance text-[27px] font-semibold leading-[1.08] tracking-tight text-white sm:text-[34px] lg:text-[clamp(38px,3.7vw,54px)] sideways:text-[24px]">{chapter.title}</h1>
                <p className="mt-2.5 max-w-[44ch] text-[16px] leading-relaxed text-zinc-300 lg:mt-5 lg:text-[19px] sideways:mt-2 sideways:text-[15px] sideways:leading-normal">{chapter.text}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 empty:hidden lg:mt-7 sideways:mt-2">
                  {last && breakable && !broken && (
                    <button type="button" onClick={() => flip(breakable)} className={PRIMARY}>
                      <breakable.icon size={17} aria-hidden /> {breakable.offer}
                    </button>
                  )}
                  {last && next && ("href" in next ? (
                    <a href={next.href} className={nextLook}>{nextLabel}</a>
                  ) : (
                    <button type="button" onClick={next.go} className={nextLook}>{nextLabel}</button>
                  ))}
                  {chapter.lesson && (
                    <a href={lessonUrl(chapter.lesson)} className={TEXT_LINK}>
                      Learn<span className="max-lg:sr-only"> this idea</span>: {lessonInfo(chapter.lesson).name} <ArrowRight size={15} aria-hidden className="mb-0.5 inline" />
                    </a>
                  )}
                  {more?.(chapter)}
                </div>
              </motion.div>
            </AnimatePresence>
          </section>
          <div ref={area} className="m-2 min-h-0 min-w-0 flex-1 lg:m-4" />
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 pb-3 sm:px-8 sm:pb-6 lg:flex-nowrap lg:px-12 sideways:flex-nowrap sideways:pb-2">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous part" className={ICON_BUTTON}>
            <ChevronLeft size={21} />
          </button>
          {!calm && (
            <button type="button" onClick={toggle} aria-label={over ? "Watch again" : playing ? "Pause" : "Play"} className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#070b16] transition-transform hover:scale-105 active:scale-95">
              {over ? <RotateCcw size={20} /> : playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="translate-x-px" />}
            </button>
          )}
          <button type="button" onClick={() => goTo(index + 1)} disabled={last} aria-label="Next part" className={ICON_BUTTON}>
            <ChevronRight size={21} />
          </button>

          <div className="relative mx-2 flex h-11 min-w-0 flex-1 items-center gap-1 max-lg:order-first max-lg:basis-full sideways:order-none sideways:basis-0">
            <div className="relative flex h-1.5 w-full gap-1">
              {clock.chapters.map((c, i) => (
                <span key={c.id} className="h-full rounded-full transition-colors duration-500" style={{ flexGrow: c.seconds, flexBasis: 0, background: i === index ? "rgb(255 255 255 / 0.34)" : "rgb(255 255 255 / 0.15)" }} />
              ))}
              <div ref={bar} className="absolute inset-y-0 left-0 rounded-full bg-[#ffb648]" style={{ width: 0 }} />
            </div>
            <input
              ref={slider}
              type="range"
              min={0}
              max={clock.total}
              step={0.01}
              defaultValue={0}
              aria-label="Place in the journey"
              aria-valuetext={`Part ${index + 1} of ${clock.chapters.length}: ${chapter.title}`}
              onChange={(e) => {
                setPlaying(false);
                stage.current?.seek(Number(e.target.value), calm);
              }}
              onKeyDown={(e) => {
                // One hundredth of a second is right for dragging, but not for a key.
                const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
                if (!by) return;
                e.preventDefault();
                if (calm) return goTo(index + by);
                setPlaying(false);
                stage.current?.seek(time.current + by);
              }}
              className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0"
            />
            <div ref={knob} aria-hidden className="pointer-events-none absolute size-4 -translate-x-1/2 rounded-full bg-white shadow-[0_0_18px_4px_#ffb648] ring-[#ffb648] peer-focus-visible:ring-4" />
          </div>

          {canSpeak && chapter.say && (
            <button
              type="button"
              aria-pressed={voice === "on"}
              disabled={voice === "failed"}
              onClick={listen}
              className={`ml-auto flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[14.5px] font-medium transition-colors ${voice === "on" ? "border-[#ffb648] bg-[#ffb648] text-[#070b16]" : "border-white/20 bg-[#0d1628]/80 text-zinc-100 hover:border-white/45"}`}
            >
              {voice === "failed" ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
              {voice === "failed" ? "No voice here" : "Listen"}
            </button>
          )}

          {breakable && (
            <button
              type="button"
              role="switch"
              aria-checked={on}
              onClick={() => flip(breakable)}
              className="ml-auto flex h-11 shrink-0 items-center gap-2.5 rounded-full border border-white/20 bg-[#0d1628]/80 pl-4 pr-2 text-[14.5px] font-medium text-zinc-100 transition-colors hover:border-white/45"
            >
              {breakable.label}
              <span aria-hidden className="relative h-6 w-10 rounded-full transition-colors duration-300" style={{ background: on ? breakable.color : "#46536f" }}>
                <span className="absolute top-1 size-4 rounded-full bg-white transition-[left] duration-300" style={{ left: on ? 20 : 4 }} />
              </span>
            </button>
          )}
        </div>
    </div>
  );
}
