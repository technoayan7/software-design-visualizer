import { useMemo } from "react";
import { useProgress } from "../../lib/progress";
import { CATEGORY_META, withAlpha } from "../../lib/theme";
import { LESSONS, lessonInfo } from "../../patterns/catalog";
import { Comet } from "../night/Comet";
import { LINKS, layoutMap } from "./layout";

/** The real map, with the reader's own lights on. */
export function MapPicture() {
  const { done } = useProgress();
  const { width, height, at } = useMemo(() => layoutMap(12), []);
  return (
    <svg viewBox={`-20 -10 ${width + 40} ${height + 30}`} className="h-full w-full">
      {LINKS.map(([a, b]) => (
        <path key={`${a}-${b}`} d={`M${at[a].x} ${at[a].y}L${at[b].x} ${at[b].y}`} strokeWidth={2} stroke="var(--color-zinc-600)" opacity={0.35} />
      ))}
      {LINKS.filter((_, i) => i % 23 === 5).map(([a, b], i) => (
        <Comet key={`${a}-${b}`} d={`M${at[a].x} ${at[a].y}L${at[b].x} ${at[b].y}`} color={CATEGORY_META[lessonInfo(b).category].color} seconds={3.6} delay={i * 0.8} size={2} />
      ))}
      {LESSONS.map(({ id, category }) => {
        const { color } = CATEGORY_META[category];
        const lit = done.has(id);
        return (
          <g key={id}>
            {[[34, 0.12], [25, 0.2]].map(([r, alpha]) => (
              <circle key={r} cx={at[id].x} cy={at[id].y} r={lit ? r * 1.9 : r} fill={withAlpha(color, lit ? alpha * 1.6 : alpha)} />
            ))}
            <circle cx={at[id].x} cy={at[id].y} r={lit ? 24 : 17} strokeWidth={5} stroke={color} style={{ fill: lit ? color : `color-mix(in oklab, ${color} 25%, var(--color-zinc-900))` }} />
          </g>
        );
      })}
    </svg>
  );
}
