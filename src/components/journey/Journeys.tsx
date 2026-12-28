import { useEffect } from "react";
import { VIEW_INFO } from "../../lib/pages";
import { PictureCard } from "../layout/PictureCard";
import { SiteHeader } from "../layout/SiteHeader";
import { JOURNEY_CARDS } from "./journeyCards";

const { foodOrder, aiAssistant, production, zoom } = JOURNEY_CARDS;

export default function Journeys() {
  useEffect(() => {
    document.title = VIEW_INFO.journeys.title;
  }, []);
  return (
    <div className="min-h-full bg-[var(--canvas)] text-zinc-300">
      <SiteHeader view="journeys" />
      <main className="mx-auto max-w-[1240px] px-5 pb-20 pt-4 sm:px-8 sm:pt-6">
        <h1 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[44px]">Journeys</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-zinc-400">Follow one thing from start to end, and see how all the parts work together. New here? Take the first one. It needs about a minute, and no code.</p>
        <ul className="mt-8 grid gap-4 lg:grid-cols-2">
          <li className="lg:col-span-2">
            <PictureCard {...foodOrder} className="h-[230px] sm:h-[400px]" />
          </li>
          <li className="lg:col-span-2">
            <PictureCard {...aiAssistant} className="h-[230px] sm:h-[320px]" />
          </li>
          <li>
            <PictureCard {...production} />
          </li>
          <li>
            <PictureCard {...zoom} />
          </li>
        </ul>
      </main>
    </div>
  );
}
