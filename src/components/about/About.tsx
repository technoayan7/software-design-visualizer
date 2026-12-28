import { useEffect, type ReactNode } from "react";
import { Coffee, Star } from "lucide-react";
import { sketch } from "../../courses/sketch";
import { VIEW_INFO } from "../../lib/pages";
import { REPO_URL } from "../../lib/site";
import { ABOUT, AUTHOR, PERKS, SUPPORT, SUPPORTERS, canSupport, coffeeUrl } from "../../lib/support";
import { CATEGORY_META } from "../../lib/theme";
import { TopicDiagram } from "../courses/TopicDiagram";
import { SiteFooter } from "../layout/SiteFooter";
import { SiteHeader } from "../layout/SiteHeader";
import { PRIMARY, SECONDARY } from "../layout/buttons";
import { UpiCard } from "./UpiCard";

const SECTION = "border-t border-zinc-800 py-12";
const SECTION_TITLE = "text-[26px] font-semibold tracking-tight text-zinc-50";
const LINK = "text-zinc-200 underline underline-offset-4 hover:text-zinc-50";

const whereItGoes = sketch((s) => {
  s.box("you", "You", "Supporter", "user");
  s.box("jar", "Tip jar", "Every coffee", "wallet", { coffees: 0 });
  s.box("lesson", "New lesson", "In the making", "book", { status: "an idea" });
  s.box("host", "Hosting", "Runs this site", "server", { site: "online" });
  s.box("all", "Everyone", "Readers", "users", { pay: "nothing" });
  s.line("you", "jar").line("jar", "host").line("jar", "lesson").line("host", "all").line("lesson", "all");
  s.prop("jar", "coffees", "1", "success");
  s.show("You buy a coffee", "Any amount helps, and once is enough. There is nothing to cancel later.", { send: [["you", "jar", "1 coffee"]] });
  s.prop("host", "site", "paid for", "success");
  s.show("It keeps the site online", "The bill for hosting comes first, so that every page stays open and fast.", { send: [["jar", "host", "hosting"], ["host", "all", "the site"]] });
  s.prop("lesson", "status", "published", "success");
  s.show("Then it helps new lessons", "What is left goes into the next lesson. Everybody gets it, for free.", { send: [["jar", "lesson", "time to build"], ["lesson", "all", "new lesson", "success"]] });
});

/** While you work on the site: a way to pay that isn't filled in yet. Readers never see it. */
const Missing = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-dashed border-zinc-600 px-4 py-3 text-[14.5px] leading-relaxed text-zinc-400">
    {children} Add it in <code className="font-mono text-[13px] text-zinc-200">src/lib/support.ts</code>. Only you see this note.
  </p>
);

const DEV = import.meta.env.DEV;
const { upi, coffee } = SUPPORT;

const SupportCard = () => (
  <section id="support" aria-labelledby="support-title" className="scroll-mt-4 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-5 sm:p-7">
    <h2 id="support-title" className="flex items-center gap-2.5 text-[22px] font-semibold tracking-tight text-zinc-50">
      <Coffee size={22} aria-hidden style={{ color: CATEGORY_META.creational.color }} /> Buy me a coffee
    </h2>
    <p className="mt-2 text-[15px] leading-relaxed text-zinc-400">Did a lesson help you? A small tip helps to pay for hosting, and for the next lessons.</p>
    <div className="mt-6 space-y-6">
      {upi ? <UpiCard account={upi} /> : DEV && <Missing>There is no UPI ID yet.</Missing>}
      {coffee ? (
        <div className={upi ? "border-t border-zinc-800 pt-6" : ""}>
          <h3 className="text-[16px] font-semibold text-zinc-100">Pay by card, from any country</h3>
          <a href={coffeeUrl(coffee)} target="_blank" rel="noreferrer" className={`${upi ? SECONDARY : PRIMARY} mt-3`}>
            <Coffee size={17} aria-hidden /> Open Buy Me a Coffee
          </a>
        </div>
      ) : (
        DEV && <Missing>There is no Buy Me a Coffee page yet.</Missing>
      )}
    </div>
  </section>
);

export default function About() {
  useEffect(() => {
    document.title = VIEW_INFO.about.title;
    // The page is drawn after the browser looked for #support, so go there now.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
  const tips = canSupport || DEV;

  return (
    <div className="min-h-full bg-[var(--canvas)] text-zinc-300">
      <SiteHeader view="about" />
      <main className="mx-auto max-w-[1240px] px-5 pb-12 pt-4 sm:px-8 sm:pt-6">
        <div className={`grid gap-x-14 gap-y-10 pb-14 ${tips ? "lg:grid-cols-2" : ""}`}>
          <div>
            <h1 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[44px]">Hi, I'm {AUTHOR}</h1>
            <div className="mt-5 max-w-[58ch] space-y-4 text-[17px] leading-relaxed text-zinc-400">
              {ABOUT.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            <a href={REPO_URL} className={`${SECONDARY} mt-7`}>
              <Star size={17} aria-hidden /> Star it on GitHub
            </a>
          </div>
          {tips && <SupportCard />}
        </div>

        {tips && (
          <>
            <section aria-labelledby="where" className={SECTION}>
              <h2 id="where" className={SECTION_TITLE}>
                Where your coffee goes
              </h2>
              <div className="mt-6">
                <TopicDiagram draw={whereItGoes} name="Where your coffee goes" accent={CATEGORY_META.creational.color} />
              </div>
            </section>

            <section aria-labelledby="perks" className={SECTION}>
              <h2 id="perks" className={SECTION_TITLE}>
                What you get
              </h2>
              <ul className="mt-6 grid gap-x-12 gap-y-7 md:grid-cols-3">
                {PERKS.map(({ title, text }) => (
                  <li key={title}>
                    <h3 className="text-[17px] font-semibold text-zinc-100">{title}</h3>
                    <p className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-zinc-400">{text}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="supporters" className={SECTION}>
              <h2 id="supporters" className={SECTION_TITLE}>
                Thank you
              </h2>
              {SUPPORTERS.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {SUPPORTERS.map((name) => (
                    <li key={name} className="rounded-xl border border-zinc-700 px-3.5 py-2 text-[15px] text-zinc-100">
                      {name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[15px] text-zinc-400">Nobody is on the list yet. You could be the first.</p>
              )}
            </section>
          </>
        )}

        <section aria-labelledby="free" className={SECTION}>
          <h2 id="free" className={SECTION_TITLE}>
            Help without money
          </h2>
          <p className="mt-2 max-w-[68ch] text-[16px] leading-relaxed text-zinc-400">
            Send a lesson to a friend who would like it.{" "}
            <a href={`${REPO_URL}/issues`} className={LINK}>
              Tell me about a mistake
            </a>
            , or{" "}
            <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} className={LINK}>
              write a lesson yourself
            </a>
            . All of it helps the people who come after you.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
