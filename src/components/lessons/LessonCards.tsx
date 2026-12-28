import { useState } from "react";
import { Check } from "lucide-react";
import { lessonUrl } from "../../lib/site";
import { CATEGORY_META, withAlpha } from "../../lib/theme";
import type { LessonInfo } from "../../patterns/types";
import { MiniPreview } from "../layout/MiniPreview";

/** Moves the small diagram while the card is pointed at or focused. */
function useHover() {
  const [active, setActive] = useState(false);
  const on = () => setActive(true);
  const off = () => setActive(false);
  return { active, handlers: { onPointerEnter: on, onPointerLeave: off, onFocus: on, onBlur: off } };
}

const DoneMark = () => <Check size={16} className="shrink-0 text-emerald-400 light:text-emerald-600" aria-label="Done" />;

const nightGlow = (color: string) => `radial-gradient(circle at 50% 50%, ${withAlpha(color, 0.28)}, transparent 75%)`;

/** A large card with the diagram on top. */
export function BigLessonLink({ lesson, isDone }: { lesson: LessonInfo; isDone: boolean }) {
  const { active, handlers } = useHover();
  const { color, label } = CATEGORY_META[lesson.category];
  return (
    <a href={lessonUrl(lesson.id)} {...handlers} className="flex h-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 transition-colors hover:border-zinc-600 sm:flex-col">
      <span data-theme="night" className="night grid shrink-0 place-items-center px-2.5 py-5" style={{ backgroundImage: nightGlow(color) }}>
        <MiniPreview preview={lesson.preview} color={color} active={active} tinted className="h-[56px] w-[92px] sm:h-[104px] sm:w-[174px]" />
      </span>
      <span className="min-w-0 self-center px-4 py-3.5 sm:self-auto sm:px-5 sm:py-4">
        <span className="flex items-center gap-1.5 text-[16px] font-semibold text-zinc-100">
          {lesson.name}
          {isDone && <DoneMark />}
        </span>
        <span className="mt-1 block text-[14.5px] leading-snug text-zinc-400">{lesson.tagline}</span>
        <span className="mt-3 flex items-center gap-2 text-[13px] max-sm:hidden text-zinc-400">
          <span className="size-2 rounded-full" style={{ background: color }} aria-hidden />
          {label}
        </span>
      </span>
    </a>
  );
}

export function LessonLink({ lesson, isDone }: { lesson: LessonInfo; isDone: boolean }) {
  const { active, handlers } = useHover();
  const { color } = CATEGORY_META[lesson.category];
  return (
    <a href={lessonUrl(lesson.id)} {...handlers} className="flex items-stretch overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60 transition-colors hover:border-zinc-600">
      <span className="min-w-0 flex-1 self-center py-3 pl-4 pr-3">
        <span className="flex items-center gap-1.5 text-[14.5px] font-medium text-zinc-100">
          {lesson.name}
          {isDone && <DoneMark />}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-zinc-400">{lesson.tagline}</span>
      </span>
      <span data-theme="night" className="night grid shrink-0 place-items-center px-3" style={{ backgroundImage: nightGlow(color) }}>
        <MiniPreview preview={lesson.preview} color={color} active={active} tinted />
      </span>
    </a>
  );
}
