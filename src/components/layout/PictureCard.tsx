import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export interface PictureCardProps {
  title: string;
  text: string;
  href: string;
  picture: ReactNode;
  /** The picture goes up to the edges of its window. */
  bleed?: boolean;
  /** How high the window is. */
  className?: string;
}

/** A link to a page, with a moving picture of it on top. The picture is always at night. */
export const PictureCard = ({ title, text, href, picture, bleed, className = "h-[210px] sm:h-[280px]" }: PictureCardProps) => (
  <a href={href} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 transition-colors hover:border-zinc-600">
    <span aria-hidden data-theme="night" className={`night night-stars block shrink-0 overflow-hidden ${bleed ? "" : "px-4 py-4"} ${className}`}>
      <span className={`block h-full ${bleed ? "" : "transition-transform duration-500 group-hover:scale-[1.06]"}`}>{picture}</span>
    </span>
    <span className="flex items-center justify-between gap-3 px-5 pt-4 text-[18px] font-semibold text-zinc-100">
      {title}
      <ArrowRight size={18} aria-hidden className="shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-zinc-100" />
    </span>
    <span className="mt-1 block px-5 pb-5 text-[15px] leading-relaxed text-zinc-400">{text}</span>
  </a>
);
