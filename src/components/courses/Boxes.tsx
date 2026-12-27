import type { ReactNode } from "react";
import { ArrowRight, ChevronRight, CircleHelp, TriangleAlert } from "lucide-react";
import type { TopicContent } from "../../courses/types";
import { lessonUrl } from "../../lib/site";
import { lessonInfo } from "../../patterns/catalog";
import type { PatternId } from "../../patterns/types";

type CompareProps = NonNullable<TopicContent["compare"]> & { text: (words: string) => ReactNode };

/** Things that look alike, side by side. */
export const Compare = ({ heads, rows, text }: CompareProps) => (
  <div className="scroll-thin overflow-x-auto rounded-2xl border border-zinc-800">
    <table className="w-full min-w-[440px] border-collapse text-left text-[14.5px] leading-relaxed">
      <thead>
        <tr className="bg-zinc-900/60">
          <th scope="col" className="px-4 py-2.5">
            <span className="sr-only">What</span>
          </th>
          {heads.map((head) => (
            <th key={head} scope="col" className="px-4 py-2.5 font-semibold text-zinc-100">
              {text(head)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name} className="border-t border-zinc-800 align-top">
            <th scope="row" className="px-4 py-2.5 font-medium text-zinc-400">
              {text(name)}
            </th>
            {cells.map((cell, i) => (
              <td key={i} className="px-4 py-2.5 text-zinc-300">
                {text(cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Two things that people mix up. */
export const Mixup = ({ children }: { children: ReactNode }) => (
  <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/8 px-4 py-3.5 text-[15px] leading-relaxed text-zinc-300">
    <TriangleAlert size={18} aria-hidden className="mt-1 shrink-0 text-amber-400 light:text-amber-600" />
    <p>
      <strong className="font-semibold text-zinc-100">Often confused. </strong>
      {children}
    </p>
  </div>
);

/** A question. The answer stays hidden until the reader wants it. */
export const Question = ({ q, a }: { q: ReactNode; a: ReactNode }) => (
  <details className="group rounded-2xl border border-zinc-800 text-[15px] leading-relaxed">
    <summary className="flex cursor-pointer list-none items-start gap-3 rounded-2xl px-4 py-3.5 text-zinc-100 hover:bg-zinc-900/60 [&::-webkit-details-marker]:hidden">
      <CircleHelp size={18} aria-hidden className="mt-1 shrink-0 text-zinc-400" />
      <span className="min-w-0 flex-1 font-medium">{q}</span>
      <ChevronRight size={17} aria-hidden className="mt-1 shrink-0 text-zinc-500 transition-transform group-open:rotate-90" />
    </summary>
    <p className="px-4 pb-4 pl-[46px] text-zinc-300">{a}</p>
  </details>
);

export const LessonLinks = ({ ids }: { ids: PatternId[] }) => (
  <p className="flex flex-wrap items-center gap-2 text-[14.5px] text-zinc-400">
    See it in a full lesson:
    {ids.map((id) => (
      <a key={id} href={lessonUrl(id)} className="group inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3 py-1.5 font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:text-zinc-50">
        {lessonInfo(id).name}
        <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
      </a>
    ))}
  </p>
);
