import { REPO_URL, aboutUrl } from "../../lib/site";
import { AUTHOR, canSupport } from "../../lib/support";

const LINK = "text-zinc-200 underline underline-offset-4 hover:text-zinc-50";

export const SiteFooter = () => (
  <footer className="border-t border-zinc-800">
    <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-[14px] text-zinc-400 sm:px-8">
      <p>
        Free and open source under the MIT license.{" "}
        <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} className={LINK}>
          Add a lesson
        </a>{" "}
        or see the code on{" "}
        <a href={REPO_URL} className={LINK}>
          GitHub
        </a>
      </p>
      <p>
        Made by{" "}
        <a href={aboutUrl()} className={LINK}>
          {AUTHOR}
        </a>
        {canSupport && (
          <>
            {" · "}
            <a href={aboutUrl(true)} className={LINK}>
              Buy me a coffee
            </a>
          </>
        )}
      </p>
    </div>
  </footer>
);
