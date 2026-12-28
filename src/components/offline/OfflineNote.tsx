import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { isSaved, useOnline } from "../../offline/offline";

const SECONDS = 7;

/** Says once that there is no internet, and that this is fine. */
export function OfflineNote() {
  const online = useOnline();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (online) return;
    let live = true;
    void isSaved()
      .catch(() => false)
      .then((saved) => live && setText(saved ? "You're offline. The whole site still works." : "You're offline. Pages you opened before still work."));
    const timer = window.setTimeout(() => setText(null), SECONDS * 1000);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [online]);
  return (
    <output className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      {!online && text && (
        <span className="flex items-center gap-2.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-[14.5px] text-zinc-100 shadow-2xl">
          <WifiOff size={16} aria-hidden className="shrink-0 text-zinc-400" /> {text}
        </span>
      )}
    </output>
  );
}
