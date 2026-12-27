import { Analytics, type BeforeSend } from "@vercel/analytics/react";

/** Settings in the address (step, language, changed config) stay on the reader's device; only the page is counted. */
const pageOnly: BeforeSend = (event) => {
  const { origin, pathname } = new URL(event.url);
  return { ...event, url: origin + pathname };
};

/**
 * Counts a page view with Vercel Web Analytics, and one more each time `path` changes.
 * The path is passed in because Vercel's script misses a switch between lessons (it doesn't watch `replaceState`).
 * Does nothing in builds made outside Vercel.
 */
export function PageViews({ path }: { path: string }) {
  return ON_VERCEL ? <Analytics route={path} path={path} beforeSend={pageOnly} /> : null;
}
