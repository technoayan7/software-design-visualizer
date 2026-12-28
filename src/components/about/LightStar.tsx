import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check, Copy, ExternalLink, RotateCcw, Smartphone, Sparkles, Star } from "lucide-react";
import { encode } from "uqr";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { CURRENCY, DOUBLINGS, amountAt, chargeAfter, chargeOf, letGo, starFor, type Currency } from "../../lib/charge";
import { REPO_URL } from "../../lib/site";
import { CARD_WAYS, SUPPORT, upiUrl, type UpiAccount } from "../../lib/support";
import { PRIMARY, SECONDARY } from "../layout/buttons";
import { Night } from "../night/Night";
import { LANDED, drawSky, type Place, type Sky } from "./sky";

/** Shorter than this is a tap, and not a try. */
const TAP_SECONDS = 0.22;
const QUICK = [1, 2, 3, 4].map((mark) => mark / DOUBLINGS);
/** The most that UPI takes in one payment between two people. */
const MOST = 100_000;

const COUNTRIES = [
  { currency: "INR", label: "India, with UPI" },
  { currency: "USD", label: "Any country, by card" },
] as const;

/** A first guess from the clock of this device. Nothing is sent anywhere, and the reader can switch. */
const homeCurrency = (): Currency => (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? "INR" : "USD");

interface Sent {
  golden: boolean;
  /** What is in the amount field. Empty means that the reader types it in the payment app. */
  amount: string;
}

/** Hold the light, let go, and it becomes a star, and then a way to pay. */
export function LightStar() {
  const [currency, setCurrency] = useState<Currency>(homeCurrency);
  const [sent, setSent] = useState<Sent | null>(null);
  const [landed, setLanded] = useState(false);
  const [hint, setHint] = useState(false);
  const calm = useReducedMotion() ?? false;
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { sign } = CURRENCY[currency];

  const upi = currency === "INR" ? SUPPORT.upi : null;
  const ways = currency === "USD" ? CARD_WAYS : [];
  const open = upi !== null || ways.length > 0;
  const amount = Math.min(MOST, Math.floor(Number(sent?.amount) || 0));
  const target = upi ? upiUrl(upi, amount || undefined) : (ways[0]?.url ?? "");
  const code = useMemo(() => {
    const { data, size } = encode(target, { ecc: "M", border: 4 });
    return { size, cells: data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [{ x, y }] : []))) };
  }, [target]);

  const sky = useRef<Sky>({ mode: "idle", charge: 0, since: 0, golden: false, money: String, code, t: 4, flow: 4, calm });
  const wake = useRef(() => {});
  useEffect(() => {
    Object.assign(sky.current, { code, calm, money: (charge: number) => `${sign}${amountAt(charge, currency)}` });
    wake.current();
  }, [code, calm, sign, currency]);

  /** Runs only while the sky is on the screen. When the reader wants less motion, it draws only what changed. */
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d", { alpha: false });
    if (!g) return;
    let raf = 0;
    let last = 0;
    let seen = false;
    let size = { w: 0, h: 0 };
    let place: Place | null = null;
    const frame = (now: number) => {
      raf = 0;
      const s = sky.current;
      const passed = last ? (now - last) / 1000 : 0;
      const dt = Math.min(0.05, passed);
      last = now;
      // In real time, so a slow device drops pictures and still shows the QR code on time.
      s.since += passed;
      if (s.mode === "charging") s.charge = chargeAfter(s.since);
      if (!s.calm) {
        s.t += dt;
        s.flow += dt * (0.16 + (s.mode === "charging" ? 1.5 * s.charge : 0));
      }
      if (s.mode === "sent" && (s.calm || s.since >= LANDED)) setLanded(true);
      drawSky(g, size.w, size.h, place, s);
      if (seen && (!s.calm || s.mode === "charging")) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const start = () => {
      if (raf >= 0) raf ||= requestAnimationFrame(frame);
    };
    wake.current = start;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const light = open && button.current?.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size = { w: box.width, h: box.height };
      el.width = Math.round(box.width * dpr);
      el.height = Math.round(box.height * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      place = light ? { x: light.left - box.left + light.width / 2, y: light.top - box.top + light.height / 2, code: CODE } : null;
      cancelAnimationFrame(raf);
      frame(performance.now()); // at once, or the canvas is blank for one frame
    };
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    const watcher = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    watcher.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      raf = -1; // nothing may wake it again
      sized.disconnect();
      watcher.disconnect();
    };
  }, [open]);

  const enter = useCallback((mode: Sky["mode"], more: Partial<Sky> = {}) => {
    Object.assign(sky.current, { mode, since: 0, ...more });
    wake.current();
  }, []);

  const send = (charge: number, golden: boolean) => {
    setLanded(false);
    setHint(false);
    setSent({ golden, amount: String(amountAt(charge, currency)) });
    enter("sent", { charge, golden });
  };
  const hold = () => {
    if (sky.current.mode === "idle") enter("charging", { charge: 0, golden: false });
  };
  const release = () => {
    const { mode, since, charge } = sky.current;
    if (mode !== "charging") return;
    if (since < TAP_SECONDS) {
      setHint(true);
      return enter("idle", { charge: 0 });
    }
    const end = letGo(charge);
    send(end.charge, end.golden);
  };
  const again = () => {
    setSent(null);
    setLanded(false);
    enter("idle", { charge: 0, golden: false });
  };
  const cancel = () => {
    if (sky.current.mode === "charging") again();
  };
  const type = (text: string) => {
    if (!sent) return;
    setSent({ ...sent, amount: text });
    // The sky follows: another amount is another star.
    sky.current.charge = chargeOf(Number(text) || 0, currency);
    wake.current();
  };

  const star = sent && starFor(chargeOf(amount, currency));
  return (
    <section id="support" aria-labelledby="support-title" className="scroll-mt-4 max-sm:-mx-3">
      <Night className="relative overflow-hidden rounded-3xl border border-zinc-800">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        <div className="relative grid gap-x-10 p-5 sm:p-9 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
          <div>
            <h2 id="support-title" className="text-balance text-[30px] font-semibold leading-[1.1] tracking-tight text-zinc-50 sm:text-[40px]">
              Light a star. Keep this site alive.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-zinc-300">Did a lesson help you? Your tip pays for hosting, and for the next lessons.</p>
            <fieldset aria-label="Where do you pay from?" className="mt-5 inline-flex rounded-xl border border-zinc-700 bg-zinc-950/70 p-1">
              {COUNTRIES.map((country) => (
                <button
                  key={country.currency}
                  type="button"
                  aria-pressed={country.currency === currency}
                  onClick={() => {
                    setCurrency(country.currency);
                    again();
                  }}
                  className="rounded-lg px-3 py-1.5 text-[14px] text-zinc-300 transition-colors hover:text-zinc-50 aria-pressed:bg-zinc-100 aria-pressed:font-semibold aria-pressed:text-zinc-950"
                >
                  {country.label}
                </button>
              ))}
            </fieldset>
          </div>

          {open ? (
            <div className="relative h-[430px] lg:row-span-2">
              <button
                ref={button}
                type="button"
                aria-label="Hold to charge your star"
                disabled={sent !== null}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  hold();
                }}
                onPointerUp={release}
                onPointerCancel={cancel}
                onBlur={cancel}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (e.key !== " " && e.key !== "Enter") return;
                  e.preventDefault();
                  if (!e.repeat) hold();
                }}
                onKeyUp={(e) => (e.key === " " || e.key === "Enter") && release()}
                className="absolute left-1/2 top-[230px] size-[190px] -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-none select-none rounded-full outline-offset-4 [-webkit-touch-callout:none] disabled:pointer-events-none"
              />
              {sent && landed && <QrCode code={code} label={upi ? `QR code to pay ${upi.name} with UPI${amount ? `, ₹${amount}` : ""}` : `QR code of ${ways[0].name}`} />}
            </div>
          ) : (
            <NoCard hasUpi={SUPPORT.upi !== null} />
          )}

          {open && (
            <div className="mt-6 lg:min-h-[250px]">
              {sent && star ? (
                <div>
                  <output className="block text-[22px] font-semibold text-zinc-50">
                    {sent.golden ? "Perfect! Your golden star: " : "Your star: "}
                  <span style={{ color: star.color }}>{star.name}</span>
                </output>
                  <label className="mt-3 flex w-fit items-center gap-2 text-[15px] text-zinc-300">
                    Amount
                    <span className="flex items-center rounded-xl border border-zinc-700 bg-zinc-950/80 px-3 focus-within:border-zinc-300">
                      <span className="text-zinc-400">{sign}</span>
                      <input type="number" inputMode="numeric" min={1} max={MOST} value={sent.amount} onChange={(e) => type(e.target.value)} className="w-[92px] bg-transparent px-1.5 py-2 text-[17px] font-semibold text-zinc-50 outline-none" />
                    </span>
                  </label>
                  {upi ? <PayWithUpi account={upi} url={target} amount={amount} /> : <PayByCard amount={amount} />}
                  <button type="button" onClick={again} className="mt-4 inline-flex items-center gap-2 rounded-lg py-1.5 text-[15px] text-zinc-300 hover:text-zinc-50">
                    <RotateCcw size={15} aria-hidden /> Try again
                  </button>
                </div>
              ) : (
                <>
                  <p className="flex max-w-[46ch] items-start gap-2.5 text-[15.5px] leading-relaxed text-zinc-200">
                    <Sparkles size={18} aria-hidden className="mt-1 shrink-0 text-[#ffb648]" />
                    <span>
                      <strong className="font-semibold text-zinc-50">The challenge:</strong> hold the light, and it doubles and doubles. Let go exactly on a mark, and your star turns golden. Wait too long, and it falls again.
                    </span>
                  </p>
                  <output className="mt-2 block pl-7 text-[14.5px] text-zinc-400">
                    {hint ? "That was a tap. Keep holding, then let go." : "Playing is free. You pay only if you confirm it yourself."}
                  </output>
                  <p className="mt-5 text-[14.5px] text-zinc-400">Or pick a star:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUICK.map((charge) => (
                      <button key={charge} type="button" onClick={() => send(charge, false)} className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950/70 px-3 py-2 text-[14.5px] text-zinc-200 transition-colors hover:border-zinc-400 hover:text-zinc-50">
                        <span aria-hidden className="size-2 rounded-full" style={{ background: starFor(charge).color, boxShadow: `0 0 10px 2px ${starFor(charge).color}` }} />
                        {starFor(charge).name} <span className="font-semibold text-zinc-50">{`${sign}${amountAt(charge, currency)}`}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </Night>
    </section>
  );
}

/** How wide the QR code is, in pixels. The sky builds it in the same place. */
const CODE = 212;

/** Always black on white with a clear edge, or some cameras can't read it. */
function QrCode({ code, label }: { code: Sky["code"]; label: string }) {
  return (
    <svg viewBox={`0 0 ${code.size} ${code.size}`} role="img" aria-label={label} shapeRendering="crispEdges" width={CODE} height={CODE} className="absolute left-1/2 top-[230px] -translate-x-1/2 -translate-y-1/2 rounded-xl">
      <rect width={code.size} height={code.size} fill="#fff" />
      <path d={code.cells.map(({ x, y }) => `M${x} ${y}h1v1h-1z`).join("")} fill="#000" />
    </svg>
  );
}

function PayWithUpi({ account, url, amount }: { account: UpiAccount; url: string; amount: number }) {
  const [copied, setCopied] = useState(false);
  const touch = useMediaQuery("(pointer: coarse)");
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
    <>
      {touch && (
        <a href={url} className={`${PRIMARY} mt-4`}>
          <Smartphone size={17} aria-hidden /> {amount ? `Pay ₹${amount} in my UPI app` : "Open my UPI app"}
        </a>
      )}
      <p className="mt-4 max-w-[44ch] text-[14.5px] leading-relaxed text-zinc-300">
        {touch ? "Or scan" : "Scan"} the star with any UPI app. It should show the name <strong className="font-semibold text-zinc-50">{account.name}</strong>.
      </p>
      <p className="flex items-center gap-1 text-[13.5px]">
        <span className="min-w-0 break-all font-mono text-zinc-200">{account.id}</span>
        <button type="button" onClick={() => void copy()} aria-label={copied ? "Copied" : "Copy the UPI ID"} className="grid size-8 shrink-0 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </p>
    </>
  );
}

const PayByCard = ({ amount }: { amount: number }) => (
  <>
    <p className="mt-4 max-w-[44ch] text-[14.5px] leading-relaxed text-zinc-300">{amount ? `Choose $${amount}, or any amount you like, on the next page.` : "Choose any amount you like on the next page."}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {CARD_WAYS.map((way, i) => (
        <a key={way.name} href={way.url} target="_blank" rel="noreferrer" className={i === 0 ? PRIMARY : SECONDARY}>
          {way.name} <ExternalLink size={15} aria-hidden />
        </a>
      ))}
    </div>
  </>
);

/** Honest, until there is a way to pay by card. */
const NoCard = ({ hasUpi }: { hasUpi: boolean }) => (
  <div className="flex min-h-[260px] flex-col items-start justify-center max-lg:mt-6 lg:row-span-2">
    <p className="text-[22px] font-semibold text-zinc-50">Cards can't reach this sky yet</p>
    <p className="mt-2 max-w-[44ch] text-[15.5px] leading-relaxed text-zinc-300">
      I'm working on a way to pay by card from any country.{hasUpi && " If you have an Indian bank account with UPI, you can use that today."} Until then, a star on GitHub costs nothing, and helps others find the site.
    </p>
    <a href={REPO_URL} target="_blank" rel="noreferrer" className={`${PRIMARY} mt-5`}>
      <Star size={17} aria-hidden /> Give a star on GitHub
    </a>
  </div>
);
