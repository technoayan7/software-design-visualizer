import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, Bug } from "lucide-react";
import type { Chapter } from "../../journey/clock";
import type { JourneyGuide } from "../../journey/guide";
import type { Part, PartChapter } from "../../journey/parts";
import { SiteHeader } from "../layout/SiteHeader";
import { Guide } from "./Guide";
import { Player, TEXT_LINK, type Breakable } from "./Player";
import type { Show } from "./stage";

const breakableOf = ({ broken }: Part): Breakable | undefined => broken && { label: broken.label, onWhenWell: false, color: "#ff5d73", offer: broken.offer, icon: Bug, from: broken.from };

/** From a moment in the story to the file behind it. */
const fileLink = (chapter: Chapter) => {
  const { file } = chapter as PartChapter;
  return (
    file && (
      <a href={`#${file}`} className={TEXT_LINK}>
        See the file <ArrowDown size={15} aria-hidden className="mb-0.5 inline" />
      </a>
    )
  );
};

function PartPicker({ parts, part, below, onPick }: { parts: readonly Part[]; part: Part; below: string; onPick: (part: Part) => void }) {
  return (
    <nav aria-label="Parts of the journey" className="flex shrink-0 justify-between gap-0.5 px-3 pt-2 sm:justify-start sm:gap-2 sm:px-8 lg:px-12 sideways:hidden">
      {parts.map((p, i) => {
        const on = p === part;
        return (
          <button
            key={p.id}
            type="button"
            aria-current={on ? "step" : undefined}
            aria-label={`Part ${i + 1}: ${p.name}`}
            onClick={() => onPick(p)}
            className={`flex h-9 items-center justify-center gap-2 rounded-full border px-3 text-[14px] font-medium transition-colors max-xl:min-w-9 max-sm:min-w-7 max-sm:shrink-0 max-sm:px-1.5 ${on ? "border-white/70 bg-[#262d3d] text-white" : "border-white/15 bg-[#070b16]/75 text-zinc-300 hover:border-white/40 hover:text-white"}`}
          >
            {/* On a phone there is room for the numbers, or for the name, but not for both. */}
            <span className={`tabular-nums ${on ? "max-sm:hidden" : ""}`}>{i + 1}</span>
            <span className={on ? "" : "max-xl:hidden"}>{p.name}</span>
          </button>
        );
      })}
      <a href="#setup" className="ml-auto flex h-9 items-center gap-1.5 rounded-full bg-[#070b16]/75 px-3 text-[14px] font-medium text-zinc-300 underline-offset-4 hover:text-white hover:underline max-lg:hidden">
        {below} <ArrowDown size={15} aria-hidden />
      </a>
    </nav>
  );
}

interface Props {
  parts: readonly Part[];
  showOf: (part: Part, broken: boolean) => Show;
  guide: JourneyGuide;
  /** The link to the guide. */
  below: string;
  color: string;
  title: string;
  urlOf: (part: string) => string;
}

/** A journey in several parts, with the files and the theory under it. */
export function PartsJourney({ parts, showOf, guide, below, color, title, urlOf }: Props) {
  const calm = useReducedMotion();
  const [part, setPart] = useState(() => parts.find((p) => p.id === new URLSearchParams(window.location.search).get("part")) ?? parts[0]);
  const showNow = useCallback((broken: boolean) => showOf(part, broken), [showOf, part]);
  const breakable = useMemo(() => breakableOf(part), [part]);
  const following = parts[parts.indexOf(part) + 1] as Part | undefined;

  useEffect(() => {
    document.title = title;
  }, [title]);
  const pick = (next: Part) => {
    setPart(next);
    window.history.replaceState(null, "", urlOf(next.id));
  };

  const watch = (next: Part) => {
    pick(next);
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="min-h-dvh bg-[var(--canvas)] text-zinc-300">
      <main>
        <div className="flex h-dvh flex-col">
          <SiteHeader view="journeys" full />
          <Player key={part.id} showOf={showNow} breakable={breakable} top={<PartPicker parts={parts} part={part} below={below} onPick={pick} />} next={following && { label: `Next: ${following.name}`, go: () => pick(following) }} more={fileLink} />
        </div>
        <Guide parts={parts} guide={guide} color={color} onWatch={watch} />
      </main>
    </div>
  );
}
