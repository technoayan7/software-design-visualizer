import { ArrowRight } from "lucide-react";
import type { JourneyInfo } from "../../lib/journeys";

/** From a list of lessons to the journey that shows all of them at work. */
export const JourneyLink = ({ journey }: { journey?: Pick<JourneyInfo, "name" | "href"> }) =>
  journey && (
    <p className="mt-3 text-[15px] text-zinc-400">
      Watch it all together first:{" "}
      <a href={journey.href} className="font-medium text-zinc-100 underline decoration-zinc-600 underline-offset-[6px] hover:decoration-zinc-300">
        {journey.name} <ArrowRight size={15} aria-hidden className="mb-0.5 inline" />
      </a>
    </p>
  );
