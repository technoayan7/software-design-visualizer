import { useMemo, useState } from "react";
import { Check, Copy, Smartphone } from "lucide-react";
import { encode } from "uqr";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { upiUrl, type UpiAccount } from "../../lib/support";
import { PRIMARY } from "../layout/buttons";

const AMOUNTS = [
  { rupees: 50, label: "1 chai" },
  { rupees: 100, label: "2 chai" },
  { rupees: 250, label: "5 chai" },
  { rupees: undefined, label: "You choose" },
];

/** Always black on white with a clear edge, in every theme, or some cameras can't read it. */
function QrCode({ text, label }: { text: string; label: string }) {
  const { data, size } = useMemo(() => encode(text, { ecc: "M", border: 4 }), [text]);
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges" className="size-[176px] shrink-0 rounded-xl">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

/** For readers in India: scan the code with any UPI app, or open the app on this phone. */
export function UpiCard({ account }: { account: UpiAccount }) {
  const [rupees, setRupees] = useState<number | undefined>(100);
  const [copied, setCopied] = useState(false);
  const touch = useMediaQuery("(pointer: coarse)");
  const url = upiUrl(account, rupees);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(account.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* blocked: the id can still be selected by hand */
    }
  };

  return (
    <div>
      <h3 className="text-[16px] font-semibold text-zinc-100">Pay with UPI</h3>
      <fieldset aria-label="Amount" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {AMOUNTS.map((amount) => (
          <button
            key={amount.label}
            type="button"
            aria-pressed={amount.rupees === rupees}
            onClick={() => setRupees(amount.rupees)}
            className="rounded-xl border border-zinc-700 px-2 py-2 text-[14px] text-zinc-200 transition-colors hover:border-zinc-500 aria-pressed:border-zinc-100 aria-pressed:bg-zinc-100 aria-pressed:text-zinc-950"
          >
            <span className="block font-semibold">{amount.rupees ? `₹${amount.rupees}` : "₹ …"}</span>
            {amount.label}
          </button>
        ))}
      </fieldset>
      <div className="mt-4 flex items-center gap-5 max-sm:flex-col max-sm:items-start">
        {touch && (
          <a href={url} className={`${PRIMARY} sm:hidden`}>
            <Smartphone size={17} aria-hidden /> Open my UPI app
          </a>
        )}
        <QrCode text={url} label={`QR code to pay ${account.name} with UPI${rupees ? `, ₹${rupees}` : ""}`} />
        <div className="min-w-0 text-[14.5px] leading-relaxed text-zinc-400">
          <p>Scan it with any UPI app. Your app should show this name:</p>
          <p className="mt-1 font-semibold text-zinc-100">{account.name}</p>
          <p className="mt-1 flex items-center gap-1">
            <span className="min-w-0 break-all font-mono text-[13.5px] text-zinc-200">{account.id}</span>
            <button type="button" onClick={() => void copy()} aria-label={copied ? "Copied" : "Copy the UPI ID"} className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-zinc-800 hover:text-zinc-100">
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
