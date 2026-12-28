import { useEffect, useState } from "react";
import { Check, Download, MonitorSmartphone } from "lucide-react";
import { canSave, isSaved, removeSaved, saveAll, useInstall } from "../../offline/offline";
import { CATEGORY_META } from "../../lib/theme";
import { LESSONS } from "../../patterns/catalog";
import { PRIMARY, SECONDARY } from "../layout/buttons";
import { Night } from "../night/Night";

type State = { is: "no" | "saved" | "failed" } | { is: "saving"; part: number };

/** Safari deletes sites that weren't opened for a week, but not those on the home screen. */
const onApple = () => /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;

/** One light for each lesson. They go on while the site is saved. */
const Lights = ({ part }: { part: number }) => (
  <div aria-hidden className="grid grid-cols-[repeat(22,minmax(0,1fr))] gap-y-3 sm:gap-y-4">
    {LESSONS.map(({ id, category }, i) => {
      const on = part >= (i + 1) / LESSONS.length;
      const { color } = CATEGORY_META[category];
      return (
        <span
          key={id}
          className="mx-auto size-1.5 rounded-full transition-all duration-500 sm:size-2"
          style={on ? { background: "#fffdf7", boxShadow: `0 0 5px 1px ${color}, 0 0 14px 4px ${color}` } : { background: color, opacity: 0.28 }}
        />
      );
    })}
  </div>
);

/** Saves the whole site on this device. Not there in browsers that can't do it. */
export function SaveOffline() {
  const [state, setState] = useState<State>({ is: "no" });
  const install = useInstall();
  useEffect(() => {
    void isSaved().then(
      (saved) => saved && setState({ is: "saved" }),
      () => {},
    );
  }, []);
  if (!canSave) return null;

  const save = async () => {
    setState({ is: "saving", part: 0 });
    try {
      await saveAll((part) => setState({ is: "saving", part }));
      setState({ is: "saved" });
    } catch {
      setState({ is: "failed" });
    }
  };
  const remove = async () => {
    await removeSaved();
    setState({ is: "no" });
  };

  const saved = state.is === "saved";
  const part = state.is === "saving" ? state.part : saved ? 1 : 0;
  return (
    <section id="offline" aria-labelledby="offline-title" className="scroll-mt-4">
      <Night stars className="grid items-center gap-x-14 gap-y-8 rounded-3xl border border-zinc-800 p-6 sm:p-9 lg:grid-cols-[5fr_6fr]">
        <div>
          <h2 id="offline-title" className="text-balance text-[26px] font-semibold tracking-tight text-zinc-50">
            {saved ? "It's all here, even without internet" : "Take it all with you"}
          </h2>
          <p className="mt-2 max-w-[48ch] text-[15.5px] leading-relaxed text-zinc-300">
            {saved
              ? "Every lesson, course and journey is saved on this device. New lessons are added by themselves when you visit with internet."
              : "Save the whole site on this device, and learn on a train or a plane. Every lesson, course and journey fits in about 2 MB."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {!saved && (
              <button type="button" onClick={() => void save()} disabled={state.is === "saving"} className={`${PRIMARY} tabular-nums`}>
                <Download size={17} aria-hidden /> {state.is === "saving" ? `Saving: ${Math.floor(part * 100)}%` : state.is === "failed" ? "Try again" : "Save for offline"}
              </button>
            )}
            {saved && (
              <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-zinc-100">
                <Check size={18} aria-hidden className="text-[#34d399]" /> Saved
              </span>
            )}
            {install && (
              <button type="button" onClick={install} className={SECONDARY}>
                <MonitorSmartphone size={17} aria-hidden /> Install as an app
              </button>
            )}
            {saved && (
              <button type="button" onClick={() => void remove()} className="rounded-lg px-2 py-2 text-[14.5px] text-zinc-400 underline underline-offset-4 hover:text-zinc-50">
                Remove from this device
              </button>
            )}
          </div>
          <output className="mt-3 block text-[14.5px] text-zinc-300">
            {state.is === "failed" && "Not everything arrived. Check your internet connection. What is already here stays."}
          </output>
          {onApple() && (
            <p className="mt-1 max-w-[48ch] text-[14.5px] leading-relaxed text-zinc-400">
              On an iPhone or iPad, first tap Share, then Add to Home Screen. Open the site from there, and save it. Otherwise Safari may delete it after a week without a visit.
            </p>
          )}
        </div>
        <Lights part={part} />
      </Night>
    </section>
  );
}
