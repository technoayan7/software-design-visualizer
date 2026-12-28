import { CATEGORY_META, withAlpha } from "../../lib/theme";
import { Comet } from "../night/Comet";

const CYAN = CATEGORY_META.caseStudies.color;
const BLUE = CATEGORY_META.behavioral.color;
const CARD = "var(--color-zinc-900)";

/** One box of the system, opened: what's inside it, and then its code. */
export const ZoomPicture = () => (
  <svg viewBox="0 0 420 210" className="h-full w-full">
    <defs>
      <radialGradient id="zoom-glow">
        <stop offset="0" stopColor={BLUE} stopOpacity={0.5} />
        <stop offset="1" stopColor={BLUE} stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* The beams from a small thing to the same thing, bigger. */}
    <path d="M100 82L158 28V182L100 116Z" fill={withAlpha(CYAN, 0.16)} />
    <path d="M250 88L292 40V170L250 122Z" fill={withAlpha(BLUE, 0.18)} />
    {[[14, 40], [56, 82], [14, 140], [62, 150]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x} y={y} width={i === 1 ? 44 : 36} height={i === 1 ? 34 : 24} rx={7} strokeWidth={2} stroke={i === 1 ? CYAN : "var(--color-zinc-600)"} style={{ fill: CARD }} />
        {i !== 1 && <path d={["M50 60L64 80", "", "M42 138L62 118", "M80 148L78 118"][i]} strokeWidth={1.6} stroke="var(--color-zinc-600)" fill="none" />}
      </g>
    ))}
    <rect x={158} y={28} width={112} height={154} rx={14} strokeWidth={2} stroke={CYAN} style={{ fill: CARD }} />
    <path d="M214 62V88M214 122V148" strokeWidth={2} stroke={BLUE} />
    <circle cx={214} cy={105} r={70} fill="url(#zoom-glow)" />
    {[["Created", 40], ["Pending", 88], ["Succeeded", 148]].map(([name, y], i) => (
      <g key={name}>
        <rect x={170} y={Number(y)} width={88} height={i === 1 ? 34 : 24} rx={8} strokeWidth={i === 1 ? 2.5 : 1.5} stroke={i === 1 ? BLUE : "var(--color-zinc-600)"} style={{ fill: i === 1 ? withAlpha(BLUE, 0.18) : CARD }} />
        <text x={214} y={Number(y) + (i === 1 ? 21 : 16)} textAnchor="middle" fontSize={12} fontWeight={600} style={{ fill: "var(--color-zinc-100)" }}>
          {name}
        </text>
      </g>
    ))}
    <Comet d="M50 60L78 98" color={CYAN} seconds={2.4} size={0.6} />
    <Comet d="M214 62V88" color={BLUE} seconds={2.4} delay={0.6} size={0.6} />
    <Comet d="M214 122V148" color={BLUE} seconds={2.4} delay={1.2} size={0.6} />
    <rect x={292} y={40} width={118} height={130} rx={12} strokeWidth={2} stroke={BLUE} style={{ fill: CARD }} />
    {[[0, 58, BLUE], [12, 74, "#a78bfa"], [12, 50, "#34d399"], [24, 60, "#a1a1aa"], [0, 40, BLUE], [12, 66, "#a78bfa"], [24, 44, "#34d399"]].map(([x, width, color], i) => (
      <rect key={i} x={306 + Number(x)} y={56 + i * 15} width={Number(width)} height={6} rx={3} fill={String(color)} opacity={0.85} />
    ))}
  </svg>
);
