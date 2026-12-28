import { useEffect } from "react";
import { Power } from "lucide-react";
import { VIEW_INFO } from "../../lib/pages";
import { lessonUrl } from "../../lib/site";
import { SiteHeader } from "../layout/SiteHeader";
import { Player, type Breakable } from "./Player";
import { foodOrderShow } from "./foodOrderShow";

const KITCHEN: Breakable = {
  label: "Kitchen power",
  onWhenWell: true,
  color: "#fb923c",
  offer: "Switch the kitchen off",
  icon: Power,
  from: { broken: "dark", well: "cook" },
};

/** Many readers start with this journey. The lesson after it opens up one part of it: how a phone or a browser reaches a server at all. */
const NEXT = { label: "Next: how a website opens", href: lessonUrl("openWebsite") };

export default function FoodOrder() {
  useEffect(() => {
    document.title = VIEW_INFO.foodOrder.title;
  }, []);
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--canvas)] text-zinc-300">
      <SiteHeader view="journeys" full />
      <main className="flex min-h-0 flex-1 flex-col">
        <Player showOf={foodOrderShow} breakable={KITCHEN} next={NEXT} />
      </main>
    </div>
  );
}
