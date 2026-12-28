import { useState } from "react";
import { motion } from "framer-motion";
import { SPRING } from "../../lib/theme";
import type { CodeSource, InterviewCard, Lang, LessonInfo, LessonTheory, PatternGuide, PatternId, SimStep, Track } from "../../patterns/types";
import { CodePanel } from "./CodePanel";
import { NarrativeCard } from "./NarrativeCard";
import { TheoryPanel } from "./TheoryPanel";

interface Props {
  lesson: PatternId;
  /** `null` while loading. */
  source: CodeSource | "failed" | null;
  /** Shown in place of the code. */
  theory?: LessonTheory;
  step: SimStep;
  /** The `codeTag` of every step on stage. */
  shown: ReadonlySet<string | undefined>;
  index: number;
  total: number;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  accent: string;
  fileName: string;
  anti: boolean;
  onSeekTag: (...tags: string[]) => void;
  /** Small screens: a bottom sheet with Explanation / Code (or Theory) tabs instead of a side column. */
  compact?: boolean;
  insightLabel?: string;
  guide?: PatternGuide;
  interview?: InterviewCard;
  track: Track;
  onSelectPattern?: (id: PatternId) => void;
  /** What to do next, shown at the end of a lesson. */
  next?: { lesson: LessonInfo; path: string };
}

type Tab = "narrative" | "reference";

export function Inspector(props: Props) {
  const { lesson, source, theory, step, shown, index, total, lang, onLangChange, accent, fileName, anti, onSeekTag, compact, insightLabel, guide, interview, track, onSelectPattern, next } = props;
  const [tab, setTab] = useState<Tab>("narrative");
  const reference = theory ? (
    <TheoryPanel theory={theory} codeTag={step.codeTag} shown={shown} accent={accent} anti={anti} onShow={(tags) => onSeekTag(...tags)} />
  ) : (
    <CodePanel
      source={source}
      codeTag={step.codeTag}
      lang={lang}
      onLangChange={onLangChange}
      accent={accent}
      fileName={fileName}
      onSeekTag={onSeekTag}
    />
  );
  const narrative = (
    <NarrativeCard
      lesson={lesson}
      step={step}
      index={index}
      total={total}
      accent={accent}
      anti={anti}
      fill={compact}
      insightLabel={insightLabel}
      guide={guide}
      interview={interview}
      track={track}
      onSelectPattern={onSelectPattern}
      next={next}
    />
  );

  if (compact) {
    return (
      <aside className="flex h-[44%] min-h-[240px] shrink-0 flex-col border-t border-zinc-800/80 max-sm:h-[37%] sideways:h-full sideways:min-h-0 sideways:w-[40%] sideways:min-w-[286px] sideways:border-l sideways:border-t-0 bg-zinc-950/80 backdrop-blur-md">
        <div className="flex gap-1 border-b border-zinc-800/80 px-3 py-1.5 max-sm:py-1 sideways:py-1" role="tablist" aria-label="Inspector">
          {(["narrative", "reference"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className="relative z-0 rounded-md px-3 py-1 text-[13px] font-medium"
              style={{ color: tab === t ? "var(--color-zinc-50)" : "var(--color-zinc-500)" }}
            >
              {tab === t && <motion.span layoutId="inspectorTab" transition={SPRING} className="absolute inset-0 -z-10 rounded-md bg-zinc-800" />}
              {t === "narrative" ? "Explanation" : theory ? "Theory" : "Code"}
            </button>
          ))}
        </div>
        {tab === "reference" ? reference : narrative}
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[440px] shrink-0 flex-col border-l border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md max-xl:w-[380px]">
      {reference}
      {narrative}
    </aside>
  );
}
