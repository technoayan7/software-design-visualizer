import { useEffect } from "react";
import { Star } from "lucide-react";
import { sketch } from "../../courses/sketch";
import { VIEW_INFO } from "../../lib/pages";
import { REPO_URL } from "../../lib/site";
import { ABOUT, AUTHOR, PERKS, SUPPORTERS, canSupport } from "../../lib/support";
import { CATEGORY_META } from "../../lib/theme";
import { TopicDiagram } from "../courses/TopicDiagram";
import { SiteFooter } from "../layout/SiteFooter";
import { SiteHeader } from "../layout/SiteHeader";
import { SECONDARY } from "../layout/buttons";
import { LightStar } from "./LightStar";
import { SupporterSky } from "./SupporterSky";

const SECTION = "border-t border-zinc-800 py-12";
const SECTION_TITLE = "text-[26px] font-semibold tracking-tight text-zinc-50";
const LINK = "text-zinc-200 underline underline-offset-4 hover:text-zinc-50";

const whereItGoes = sketch((s) => {
  s.box("you", "You", "Supporter", "user");
  s.box("jar", "Tip jar", "Every star", "wallet", { stars: 0 });
  s.box("lesson", "New lesson", "In the making", "book", { status: "an idea" });
  s.box("host", "Hosting", "Runs this site", "server", { site: "online" });
  s.box("all", "Everyone", "Readers", "users", { pay: "nothing" });
  s.line("you", "jar").line("jar", "host").line("jar", "lesson").line("host", "all").line("lesson", "all");
  s.prop("jar", "stars", "1", "success");
  s.show("You light a star", "Any amount helps, and once is enough. There is nothing to cancel later.", { send: [["you", "jar", "1 star"]] });
  s.prop("host", "site", "paid for", "success");
  s.show("It keeps the site online", "The bill for hosting comes first, so that every page stays open and fast.", { send: [["jar", "host", "hosting"], ["host", "all", "the site"]] });
  s.prop("lesson", "status", "published", "success");
  s.show("Then it helps new lessons", "What is left goes into the next lesson. Everybody gets it, for free.", { send: [["jar", "lesson", "time to build"], ["lesson", "all", "new lesson", "success"]] });
});

export default function About() {
  useEffect(() => {
    document.title = VIEW_INFO.about.title;
    // The page is drawn after the browser looked for #support, so go there now.
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div className="min-h-full bg-[var(--canvas)] text-zinc-300">
      <SiteHeader view="about" />
      <main className="mx-auto max-w-[1240px] px-5 pb-12 pt-4 sm:px-8 sm:pt-6">
        <div className="grid gap-x-14 gap-y-6 pb-10 lg:grid-cols-[5fr_7fr]">
          <div>
            <h1 className="text-balance text-[34px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[44px]">Hi, I'm {AUTHOR}</h1>
            <a href={REPO_URL} className={`${SECONDARY} mt-6 max-lg:hidden`}>
              <Star size={17} aria-hidden /> Star it on GitHub
            </a>
          </div>
          <div className="max-w-[66ch] space-y-3 text-[16.5px] leading-relaxed text-zinc-400">
            {ABOUT.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        {canSupport && (
          <>
            <LightStar />
            <section aria-labelledby="where" className="pb-12 pt-14">
              <h2 id="where" className={SECTION_TITLE}>
                Where your star goes
              </h2>
              <div className="mt-6">
                <TopicDiagram draw={whereItGoes} name="Where your star goes" accent={CATEGORY_META.creational.color} />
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
                The people in this sky
              </h2>
              <p className="mb-6 mt-2 text-[15px] text-zinc-400">Every light here is somebody who keeps the lessons free for all of us.</p>
              <SupporterSky names={SUPPORTERS} />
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
