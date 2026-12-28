import { useSyncExternalStore } from "react";

/** The page's side of `sw.js`, with the same names. */
export const CACHE = "site";
export const LIST = "/offline.json";
export const ALL = "/offline-all";

export interface FileList {
  version: string;
  files: string[];
  core: string[];
  /** What it costs to download everything, in bytes. */
  size: number;
}

/** Not while you work on the site: old files would get in the way. */
export const canSave = import.meta.env.PROD && "serviceWorker" in navigator && "caches" in window;

const pathsIn = async (cache: Cache) => new Set((await cache.keys()).map((r) => new URL(r.url).pathname));

/**
 * The first page arrives before the worker does, so its files are added by hand. Some are still on their way when the worker
 * takes over, so this keeps watching. Files that came through the worker (`workerStart`) are kept already.
 */
async function keepOpened() {
  await navigator.serviceWorker.ready;
  const cache = await caches.open(CACHE);
  const keep = async (entry: PerformanceResourceTiming) => {
    const { origin, pathname } = new URL(entry.name);
    if (entry.workerStart > 0 || origin !== window.location.origin || !pathname.startsWith("/assets/")) return;
    if (!(await cache.match(pathname))) await cache.add(pathname);
  };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) keep(entry as PerformanceResourceTiming).catch(() => {}); // no internet or no room: it stays online only
  }).observe({ type: "resource", buffered: true });
}

/** Browsers that can install a site as an app hand us the question to ask, once. */
interface InstallQuestion extends Event {
  prompt(): Promise<unknown>;
}
let question: InstallQuestion | null = null;
const listeners = new Set<() => void>();
const setQuestion = (next: InstallQuestion | null) => {
  question = next;
  listeners.forEach((tell) => tell());
};

/** `null` when this browser can't do it, or when the site is already installed. */
export function useInstall(): (() => void) | null {
  const ask = useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => question,
  );
  return ask && (() => void ask.prompt().finally(() => setQuestion(null)));
}

export function startOffline() {
  if (!canSave) return;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    setQuestion(e as InstallQuestion);
  });
  // After the page itself, so it never makes the first visit slower.
  const start = () =>
    void navigator.serviceWorker
      .register("/sw.js")
      .then(keepOpened)
      .catch(() => {}); // blocked, or no internet: the site works as before
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
}

export const isSaved = async () => canSave && (await (await caches.open(CACHE)).match(ALL)) !== undefined;

/** Downloads what isn't here yet. When it stops halfway, the next try goes on from there. */
export async function saveAll(onProgress: (part: number) => void): Promise<void> {
  await navigator.serviceWorker.ready;
  // Asks the browser not to clean this up when the disk is full. It may say no.
  void navigator.storage?.persist?.().catch(() => {});
  const { files } = (await (await fetch(LIST, { cache: "no-store" })).json()) as FileList;
  const cache = await caches.open(CACHE);
  const have = await pathsIn(cache);
  const missing = files.filter((file) => !have.has(file));
  let done = files.length - missing.length;
  onProgress(done / files.length);
  const work = async () => {
    for (let file = missing.pop(); file; file = missing.pop()) {
      await cache.add(file);
      onProgress(++done / files.length);
    }
  };
  // Waits for all of them, also when one fails: what still arrives is kept, and nothing reports progress after the end.
  const failed = (await Promise.allSettled(Array.from({ length: 6 }, work))).find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
  await cache.put(ALL, new Response("yes"));
}

/** Back to only what every page needs. */
export async function removeSaved(): Promise<void> {
  const cache = await caches.open(CACHE);
  await cache.delete(ALL);
  const list = (await (await cache.match(LIST))?.json()) as FileList | undefined;
  await Promise.all([...(await pathsIn(cache))].filter((path) => path.startsWith("/assets/") && !list?.core.includes(path)).map((path) => cache.delete(path)));
}

export const useOnline = () =>
  useSyncExternalStore(
    (tell) => {
      window.addEventListener("online", tell);
      window.addEventListener("offline", tell);
      return () => {
        window.removeEventListener("online", tell);
        window.removeEventListener("offline", tell);
      };
    },
    () => navigator.onLine,
  );
