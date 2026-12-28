import { STARS } from "../../lib/charge";
import { Night } from "../night/Night";

const dot = (color: string) => ({ background: "#fffdf7", boxShadow: `0 0 6px 2px ${color}, 0 0 22px 7px ${color}` });

/** Everybody who sent a star and wanted to be named. One place is always free. */
export const SupporterSky = ({ names }: { names: readonly string[] }) => (
  <Night stars className="rounded-3xl border border-zinc-800 px-6 py-10 sm:px-10">
    <ul className="flex flex-wrap justify-center gap-x-14 gap-y-9">
      {names.map((name, i) => (
        <li key={name} className="flex flex-col items-center gap-4 text-[15px] text-zinc-100" style={{ marginTop: (i * 23) % 34 }}>
          <span aria-hidden className="size-2.5 rounded-full" style={dot(STARS[i % STARS.length].color)} />
          {name}
        </li>
      ))}
      <li>
        <a href="#support" className="flex flex-col items-center gap-5 rounded-xl px-3 py-3 text-[15px] text-zinc-300 hover:text-zinc-50">
          <span aria-hidden className="alive size-8 rounded-full border-[1.5px] border-dashed border-zinc-200" style={{ background: "radial-gradient(closest-side, rgb(255 182 72 / 0.9), transparent)", boxShadow: "0 0 46px 16px rgb(255 182 72 / 0.28)" }} />
          {names.length > 0 ? "Your star?" : "The first star could be yours"}
        </a>
      </li>
    </ul>
  </Night>
);
