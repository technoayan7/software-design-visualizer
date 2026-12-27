import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronRight, Play } from "lucide-react";
import { PARTS, chaptersOf, type Part } from "../../../journey/production";
import { FIRST_STEPS, GUIDE, partOfFile } from "../../../journey/productionGuide";
import { THEORY, type Theory } from "../../../journey/productionTheory";
import { CATEGORY_META, ink } from "../../../lib/theme";
import type { PatternId } from "../../../patterns/types";
import { Compare, LessonLinks, Mixup, Question } from "../../courses/Boxes";
import { CodeBlock } from "../../courses/CodeBlock";
import { rich } from "../../inspector/rich";
import { SECONDARY } from "../../layout/buttons";

const COLOR = CATEGORY_META.orchestration.color;
const text = (t: string) => rich(t, COLOR);

const lessonsOf = (part: Part): PatternId[] => {
  const used = [false, true].flatMap((broken) => chaptersOf(part, broken)).flatMap((c) => c.lesson ?? []);
  return [...new Set(used)];
};

/** The files of one part, one at a time. */
function Files({ part, open, onOpen }: { part: Part; open?: string; onOpen: (id: string) => void }) {
  const { files } = GUIDE[part.id];
  const file = files.find((f) => f.id === open) ?? files[0];
  return (
    <div id={file.id} className="min-w-0 scroll-mt-5">
      <fieldset aria-label={`Files: ${part.name}`} className="flex flex-wrap gap-2">
        {files.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={f === file}
            onClick={() => onOpen(f.id)}
            className={`rounded-xl border px-3 py-2 font-mono text-[13px] transition-colors ${f === file ? "border-zinc-500 bg-zinc-800 text-zinc-50" : "border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100"}`}
          >
            {f.name}
          </button>
        ))}
      </fieldset>
      <p className="my-4 max-w-[72ch] text-[16px] leading-relaxed text-zinc-300">{text(file.about)}</p>
      <CodeBlock key={file.id} code={file} />
      <dl className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
        {file.notes.map(([code, meaning]) => (
          <div key={code} className="flex gap-3">
            <span aria-hidden className="mt-[0.68em] size-1.5 shrink-0 rounded-full" style={{ background: COLOR }} />
            <div className="min-w-0">
              <dt className="inline">{text(`\`${code}\``)}</dt> <dd className="inline text-zinc-300">{text(meaning)}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** One idea, closed until somebody wants it: the page stays short, and the names are the list of what there is to know. */
const Idea = ({ name, what, compare, why, wrong }: Theory) => (
  <details className="group border-b border-zinc-800 last:border-b-0">
    <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 text-[16px] font-medium text-zinc-100 hover:bg-zinc-900/60 [&::-webkit-details-marker]:hidden">
      <ChevronRight size={17} aria-hidden className="mt-1 shrink-0 text-zinc-500 transition-transform group-open:rotate-90" />
      <span className="min-w-0">{name}</span>
    </summary>
    <div className="max-w-[76ch] space-y-3 px-4 pb-5 pl-[45px] text-[15.5px] leading-relaxed text-zinc-300 max-sm:pl-4">
      <p>{text(what)}</p>
      {compare && <Compare {...compare} text={text} />}
      {why && (
        <p>
          <strong className="font-semibold text-zinc-100">Why this way. </strong>
          {text(why)}
        </p>
      )}
      {wrong && (
        <p>
          <strong className="font-semibold text-zinc-100">What goes wrong. </strong>
          {text(wrong)}
        </p>
      )}
    </div>
  </details>
);

/** Under the journey: what you need for every part, the real files, and the order to build it in. */
export function Guide({ onWatch }: { onWatch: (part: Part) => void }) {
  /** The open file of each part. */
  const [open, setOpen] = useState<Record<string, string>>({});

  // `#dockerfile` in the address opens that file, and then goes to it: before, it wasn't on the page.
  useEffect(() => {
    const go = () => {
      const id = window.location.hash.slice(1);
      const part = partOfFile(id);
      if (part) flushSync(() => setOpen((now) => ({ ...now, [part]: id })));
      if (id) document.getElementById(id)?.scrollIntoView();
    };
    // Not inside the effect itself: there, React can't draw at once.
    const first = window.setTimeout(go);
    window.addEventListener("hashchange", go);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("hashchange", go);
    };
  }, []);
  const openFile = (part: Part, id: string) => {
    setOpen({ ...open, [part.id]: id });
    window.history.replaceState(null, "", `#${id}`);
  };

  const parts = PARTS.filter((p) => GUIDE[p.id]);
  return (
    <section id="setup" aria-labelledby="setup-name" className="mx-auto max-w-[1240px] scroll-mt-0 px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <h2 id="setup-name" className="text-balance text-[32px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[42px]">
        What you need to set it up
      </h2>
      <p className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-zinc-400">
        The tools, the files and the theory behind them, part by part. The shop is made up, but the files are real: change the names, and you can use them.
      </p>

      <div className="mt-8 gap-12 border-t border-zinc-800 lg:grid lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Set it up" className="sticky top-6 self-start pt-8 max-lg:hidden">
          <ol className="space-y-0.5 text-[15px]">
            {parts.map((part, i) => (
              <li key={part.id}>
                <a href={`#set-up-${part.id}`} className="flex gap-3 rounded-lg px-2 py-1.5 text-zinc-400 transition-colors hover:text-zinc-100">
                  <span className="tabular-nums">{i + 1}</span> {part.name}
                </a>
              </li>
            ))}
            <li>
              <a href="#order" className="block rounded-lg px-2 py-1.5 text-zinc-400 transition-colors hover:text-zinc-100">
                Where to start
              </a>
            </li>
          </ol>
        </nav>

        <div className="min-w-0 max-w-[860px]">
          {parts.map((part, i) => {
            const { needs, mixup, ask } = GUIDE[part.id];
            return (
              <section key={part.id} id={`set-up-${part.id}`} aria-labelledby={`${part.id}-name`} className="scroll-mt-2 border-b border-zinc-800 py-9">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
                  <div className="min-w-0">
                    <h3 id={`${part.id}-name`} className="text-[26px] font-semibold leading-snug tracking-tight text-zinc-50">
                      <span className="mr-1 font-normal tabular-nums" style={{ color: ink(COLOR) }}>
                        {i + 1}
                      </span>{" "}
                      {part.name}
                    </h3>
                    <p className="mt-1 text-[16px] text-zinc-400">{part.question}</p>
                  </div>
                  <button type="button" onClick={() => onWatch(part)} className={SECONDARY}>
                    <Play size={15} aria-hidden /> Watch this part
                  </button>
                </div>

                <dl className="mb-8 mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {needs.map(([name, why]) => (
                    <div key={name}>
                      <dt className="text-[16px] font-semibold text-zinc-100">{name}</dt>
                      <dd className="mt-0.5 text-[15px] leading-relaxed text-zinc-400">{text(why)}</dd>
                    </div>
                  ))}
                </dl>
                <Files part={part} open={open[part.id]} onOpen={(id) => openFile(part, id)} />
                <h4 id={`theory-${part.id}`} className="mb-3 mt-9 scroll-mt-6 text-[19px] font-semibold tracking-tight text-zinc-50">
                  The theory: why it is done this way
                </h4>
                <div className="overflow-hidden rounded-2xl border border-zinc-800">
                  {THEORY[part.id].map((idea) => (
                    <Idea key={idea.name} {...idea} />
                  ))}
                </div>
                <div className="mt-6 space-y-4">
                  <Mixup>{text(mixup)}</Mixup>
                  <Question q={text(ask.q)} a={text(ask.a)} />
                  <LessonLinks ids={lessonsOf(part)} />
                </div>
              </section>
            );
          })}

          <section id="order" aria-labelledby="order-name" className="scroll-mt-2 pt-9">
            <h3 id="order-name" className="text-[26px] font-semibold leading-snug tracking-tight text-zinc-50">
              Where to start
            </h3>
            <p className="mt-1 max-w-[64ch] text-[16px] leading-relaxed text-zinc-400">Nobody builds all of this in one week. Go in this order: after every step, you have something that works.</p>
            <ol className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {FIRST_STEPS.map(([step, why], i) => (
                <li key={step} className="flex gap-4">
                  <span aria-hidden className="w-5 shrink-0 text-right text-[20px] leading-[1.3] tabular-nums" style={{ color: ink(COLOR) }}>
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-zinc-100">{step}</span>
                    <span className="mt-0.5 block text-[15px] leading-relaxed text-zinc-400">{why}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </section>
  );
}
