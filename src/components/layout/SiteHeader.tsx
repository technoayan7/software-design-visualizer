import { BookOpen, Map as MapIcon, MessageSquareQuote, Route, Shapes, Sparkles, Workflow } from "lucide-react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SITE_NAME, aboutUrl, coursesUrl, journeysUrl, lessonsUrl, practiceUrl, roadmapUrl } from "../../lib/site";
import { useTheme } from "../../lib/themeMode";
import { MoreMenu } from "./MoreMenu";
import { SearchButton } from "./SearchButton";
import { ThemeGrid, ThemePicker } from "./ThemePicker";

/** The easiest way in comes first. On a phone only two fit; the others are in its menu. */
const LINKS = [
  { view: "journeys", label: "Journeys", href: journeysUrl(), icon: Route, phone: true },
  { view: "lessons", label: "Lessons", href: lessonsUrl(), icon: Shapes, phone: true },
  { view: "courses", label: "Courses", href: coursesUrl(), icon: BookOpen, phone: false },
  { view: "roadmap", label: "Roadmap", href: roadmapUrl(), icon: MapIcon, phone: false },
  { view: "practice", label: "Practice", href: practiceUrl(), icon: MessageSquareQuote, phone: false },
  { view: "about", label: "About", href: aboutUrl(), icon: Sparkles, phone: false },
] as const;

/** Top of every page that isn't a lesson. */
export function SiteHeader({ view, full }: { view?: (typeof LINKS)[number]["view"]; /** For pages that use the whole width. */ full?: boolean }) {
  const { theme, pick } = useTheme();
  const wide = useMediaQuery("(min-width: 1024px)");
  return (
    // Above the page: the phone menu opens over it.
    <header className={`relative z-20 mx-auto flex w-full items-center gap-1.5 px-4 max-[374px]:px-3 sm:gap-2 ${full ? "py-2.5 sm:px-5" : "max-w-[1240px] py-4 sm:px-8"}`}>
      <a href="/" aria-label={`${SITE_NAME}: home`} className="mr-auto flex items-center gap-3 rounded-lg text-zinc-200 hover:text-zinc-50 max-sm:-ml-2 max-sm:p-2">
        <Workflow size={20} aria-hidden />
        <span className="text-[15px] font-semibold text-zinc-50 max-lg:hidden">{SITE_NAME}</span>
      </a>
      <nav aria-label="Main" className="flex">
        {LINKS.map(({ view: id, label, href, icon: Icon, phone }) => (
          <a
            key={id}
            href={href}
            aria-current={view === id ? "page" : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[14px] sm:px-3 ${phone ? "" : "max-sm:hidden"} ${view === id ? "font-semibold text-zinc-50" : "text-zinc-300 hover:text-zinc-50"}`}
          >
            <Icon size={15} aria-hidden className="max-xl:hidden" />
            {label}
          </a>
        ))}
      </nav>
      <SearchButton look={wide ? "field" : "icon"} className={wide ? "w-36" : ""} />
      <ThemePicker theme={theme} onPick={pick} className="max-sm:hidden" />
      <MoreMenu items={LINKS.filter((l) => !l.phone).map(({ view: id, label, href, icon: Icon }) => ({ label, href, current: view === id, icon: <Icon size={16} aria-hidden /> }))}>
        <ThemeGrid theme={theme} onPick={pick} />
      </MoreMenu>
    </header>
  );
}
