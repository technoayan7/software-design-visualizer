/**
 * Keeps the site working without internet. Lives at /sw.js; the build fills in VERSION, so every new build brings a new one.
 * With internet, pages always come from the network, so nobody is stuck on an old version.
 * Files in /assets have their version in their name and never change, so a kept one is always right.
 * `offline.ts` uses the same names.
 */
const VERSION = "__VERSION__";
const CACHE = "site";
/** The app without the text of a page. It can open every address. */
const SHELL = "/offline.html";
/** All files of this version, and which of them every page needs. */
const LIST = "/offline.json";
/** Is there when the reader saved the whole site. */
const ALL = "/offline-all";
const NEXT = "/offline-next";

/** How long a reader with a saved site waits for a bad connection. */
const PATIENCE = 4000;

/** "/assets/observer-Ab12Cd34.js" without its version. */
const nameOf = (path) => path.replace(/-[\w-]{8}(\.\w+)$/, "$1");
const pathOf = (request) => new URL(request.url).pathname;

/** Gets the new version of everything the reader has: all files, or the pages they opened. The old ones stay until that worked. */
async function install() {
  const cache = await caches.open(CACHE);
  const list = await (await fetch(LIST, { cache: "no-store" })).json();
  if (list.version !== VERSION) throw new Error("The site is being updated. The browser tries again later.");
  const have = new Set((await cache.keys()).map(pathOf));
  const opened = new Set([...have].map(nameOf));
  const all = have.has(ALL);
  const wanted = list.files.filter((file) => !have.has(file) && (all || list.core.includes(file) || opened.has(nameOf(file))));
  for (let i = 0; i < wanted.length; i += 8) await cache.addAll(wanted.slice(i, i + 8));
  await cache.put(NEXT, Response.json(list));
  // Last, because it needs the files above.
  await cache.add(new Request(SHELL, { cache: "reload" }));
  await self.skipWaiting();
}

/** Removes old files. A page that is still open may need those of the version before, so they stay for one more. */
async function activate() {
  const cache = await caches.open(CACHE);
  const next = await cache.match(NEXT);
  if (next) {
    const before = await cache.match(LIST);
    const keep = new Set([...(await next.clone().json()).files, ...(before ? (await before.json()).files : [])]);
    for (const request of await cache.keys()) if (pathOf(request).startsWith("/assets/") && !keep.has(pathOf(request))) await cache.delete(request);
    await cache.put(LIST, next);
    await cache.delete(NEXT);
  }
  await self.clients.claim();
}

const tooSlow = () => new Promise((_, reject) => setTimeout(() => reject(new Error("too slow")), PATIENCE));

async function openPage(request) {
  const cache = await caches.open(CACHE);
  try {
    return await ((await cache.match(ALL)) ? Promise.race([fetch(request), tooSlow()]) : fetch(request));
  } catch (error) {
    const shell = await cache.match(SHELL);
    if (shell) return shell;
    throw error;
  }
}

async function openFile(request) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(request, { ignoreVary: true });
  if (kept) return kept;
  const answer = await fetch(request);
  if (answer.ok && !answer.headers.get("content-type")?.includes("text/html")) await cache.put(request, answer.clone()).catch(() => {}); // no room left: it still works online
  return answer;
}

self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) => event.waitUntil(activate()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(request));
  else if (pathname.startsWith("/assets/") || pathname === "/favicon.svg") event.respondWith(openFile(request));
});
