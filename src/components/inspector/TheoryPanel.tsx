import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Shapes } from "lucide-react";
import type { GlossaryEntry } from "../../lib/glossary";
import { SPRING, ink, withAlpha } from "../../lib/theme";
import type { LessonTheory } from "../../patterns/types";
import { explained } from "./rich";

interface Props {
  theory: LessonTheory;
  /** What the current step is about: its idea is lit. */
  codeTag?: string;
  /** What the steps on stage are about: only these ideas can be shown. */
  shown: ReadonlySet<string | undefined>;
  accent: string;
  /** The version without the pattern: the lit idea is the one that would have helped. */
  anti: boolean;
  onShow: (tags: readonly string[]) => void;
}

/** The ideas behind a lesson in simple words, where other lessons have their code. */
export function TheoryPanel({ theory, codeTag, shown, accent, anti, onShow }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const current = theory.ideas.findIndex((idea) => codeTag && idea.on.includes(codeTag));

  useEffect(() => {
    const box = scrollRef.current;
    const idea = activeRef.current;
    // Not scrollIntoView: that would also move the page around the panel.
    if (current >= 0 && box && idea) box.scrollTo({ top: idea.offsetTop - (box.clientHeight - idea.clientHeight) / 2, behavior: "smooth" });
  }, [current]);

  /** A hard word is only explained the first time. */
  const seen = new Set<GlossaryEntry>();
  return (
    <section aria-label="Theory" className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-2 border-b border-zinc-800/80 px-4 py-2.5 text-[13px] font-medium text-zinc-200 max-lg:hidden">
        <Shapes size={14} color={ink(accent)} className="shrink-0" aria-hidden />
        {anti ? "The ideas that are missing here" : "The ideas in simple words"}
      </header>
      <div ref={scrollRef} data-arrow-scroll className="scroll-thin relative min-h-0 flex-1 overflow-y-auto px-2 py-3">
        <p className="px-3 pb-2.5 text-[14.5px] leading-relaxed text-zinc-200">{explained(theory.picture, accent, seen)}</p>
        <ol className="space-y-0.5">
          {theory.ideas.map(({ name, what, on }, i) => {
            const active = i === current;
            return (
              <li key={name} ref={active ? activeRef : undefined} aria-current={active ? "step" : undefined} className="relative px-3 py-2">
                {active && (
                  <motion.div
                    layoutId="activeIdea"
                    transition={SPRING}
                    className="absolute inset-0 rounded-xl"
                    style={{ background: withAlpha(accent, 0.12), boxShadow: `inset 0 0 0 1px ${withAlpha(accent, 0.35)}` }}
                  />
                )}
                <div className="relative">
                  <h4 className="text-[14px] font-semibold" style={{ color: active ? ink(accent) : "var(--color-zinc-100)" }}>
                    {on.some((tag) => shown.has(tag)) ? (
                      <button type="button" onClick={() => onShow(on)} aria-label={`Show in the animation: ${name}`} title="Show it in the animation" className="group inline-flex items-center gap-1.5">
                        {name}
                        <Play size={11} aria-hidden className="text-zinc-500 transition-colors group-hover:text-zinc-100" />
                      </button>
                    ) : (
                      name
                    )}
                    {active && anti && <span className="ml-2 rounded-full border border-current px-2 py-px text-[11px] font-medium">Missing here</span>}
                  </h4>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-zinc-300">{explained(what, accent, seen)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
