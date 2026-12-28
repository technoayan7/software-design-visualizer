import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

/** The built site, on a server that can be switched off, slowed down, or given a new version. */
// Some tests download the whole site twice, which takes a while on a busy computer.
test.describe.configure({ mode: "default", timeout: 90_000 });

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg" };

let folder = "";
let built = "";
let updated = "";

/** The same site as after a new build: every file has another name, and so has what points to it. */
function newVersion(from: string, to: string) {
  cpSync(from, to, { recursive: true });
  const renamed = (text: string) => text.replace(/-([\w-]{8})\.(js|css|woff2)\b/g, (_, hash: string, type: string) => `-${[...hash].toReversed().join("")}.${type}`);
  for (const file of readdirSync(to, { recursive: true, encoding: "utf8" })) {
    const path = join(to, file);
    if (statSync(path).isDirectory() || !/\.(js|css|html|json)$/.test(file)) continue;
    writeFileSync(path, renamed(readFileSync(path, "utf8")));
  }
  for (const file of readdirSync(join(to, "assets"))) renameSync(join(to, "assets", file), join(to, "assets", renamed(file)));
  const { version } = JSON.parse(readFileSync(join(to, "offline.json"), "utf8")) as { version: string };
  for (const file of ["offline.json", "sw.js"]) writeFileSync(join(to, file), readFileSync(join(to, file), "utf8").replace(version, "new-version"));
}

test.beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), "offline-"));
  [built, updated] = [join(folder, "one"), join(folder, "two")];
  // Every worker builds into its own folder, so they can't get in each other's way.
  execFileSync("npx", ["vite", "build", "--outDir", built, "--logLevel", "error", "--bypass-lock"], { stdio: "inherit" });
  newVersion(built, updated);
});
test.afterAll(() => rmSync(folder, { recursive: true, force: true }));

let server: Server;
let site = { folder: "", url: "", off: false, slowPages: 0, broken: null as RegExp | null, asked: [] as string[] };

test.beforeEach(async () => {
  site = { folder: built, url: "", off: false, slowPages: 0, broken: null, asked: [] };
  server = createServer((request, response) => {
    const path = new URL(request.url!, "http://x").pathname;
    if (site.off || site.broken?.test(path)) return void request.socket.destroy();
    site.asked.push(path);
    const file = extname(path) ? path : join(path, "index.html");
    let status = 200;
    let body: Buffer;
    try {
      body = readFileSync(join(site.folder, file));
    } catch {
      [status, body] = [404, readFileSync(join(site.folder, "404.html"))];
    }
    const type = TYPES[status === 404 ? ".html" : extname(file)];
    setTimeout(() => response.writeHead(status, { "content-type": type, "cache-control": "no-store" }).end(body), type === "text/html" ? site.slowPages : 0);
  });
  await new Promise<void>((done) => server.listen(0, "localhost", done));
  site.url = `http://localhost:${(server.address() as AddressInfo).port}`;
});
test.afterEach(() => {
  server.closeAllConnections();
  server.close();
});

async function goOffline(page: Page) {
  site.off = true;
  server.closeAllConnections();
  await page.context().setOffline(true);
}

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const kept = (page: Page) => page.evaluate(async () => (await (await caches.open("site")).keys()).map((r) => new URL(r.url).pathname));
/** Opens a page, and waits until the worker is there and has what the page needed. */
async function visit(page: Page, path: string) {
  await page.goto(site.url + path, { waitUntil: "networkidle" });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await expect.poll(async () => {
    const have = new Set(await kept(page));
    return page.evaluate((all) => performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname).filter((p) => p.startsWith("/assets/") && !all.includes(p)), [...have]);
  }).toEqual([]);
}
async function save(page: Page) {
  await page.getByRole("button", { name: "Save for offline" }).click();
  await expect(page.getByRole("heading", { name: "It's all here, even without internet" })).toBeVisible({ timeout: 20_000 });
}

test("pages you opened still work without internet, and others say why they don't", async ({ page }) => {
  await visit(page, "/lessons/observer");
  await goOffline(page);
  await page.reload();
  await expect(heading(page)).toHaveText("Observer");
  await expect(page.locator(".react-flow__node").first()).toBeVisible();
  await expect(page.getByText("You're offline. Pages you opened before still work.")).toBeVisible();
  await page.goto(`${site.url}/lessons/strategy`);
  await expect(heading(page)).toHaveText("This page isn't saved yet");
});

test("one button saves everything: lessons with their code, courses, journeys and fonts", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await visit(page, "/");
  await save(page);
  await goOffline(page);
  for (const [path, title] of [["/lessons/url-shortener", "Design a URL Shortener"], ["/courses/kafka", /Kafka/], ["/journeys/ai-assistant", /./], ["/map", /./], ["/zoom", /./], ["/draw", /./], ["/practice", /./], ["/about", "Hi, I'm Ayan Ahmad"], ["/", "Watch software design work"]] as const) {
    await page.goto(site.url + path);
    await expect(heading(page)).toHaveText(title);
    await expect(heading(page)).not.toHaveText(/Something went wrong|isn't saved/);
  }
  await page.goto(`${site.url}/lessons/strategy`);
  await expect(page.locator("[data-arrow-scroll]").filter({ hasText: /(interface|class) \w+/ }).first()).toBeVisible();
  await expect(page.getByText(/The code didn't load/)).toHaveCount(0);
  expect(await page.evaluate(() => document.fonts.load("16px Inter").then((f) => f.length))).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("a saved site can be removed again", async ({ page }) => {
  await visit(page, "/");
  await save(page);
  const all = (await kept(page)).length;
  await page.reload();
  await page.getByRole("button", { name: "Remove from this device" }).click();
  await expect(page.getByRole("button", { name: "Save for offline" })).toBeVisible();
  expect((await kept(page)).length).toBeLessThan(all / 4);
});

test("when saving stops halfway, the next try goes on from there", async ({ page }) => {
  await visit(page, "/");
  site.broken = /\/assets\/kafka/;
  await page.getByRole("button", { name: "Save for offline" }).click();
  await expect(page.getByText(/Not everything arrived/)).toBeVisible({ timeout: 20_000 });
  site.broken = null;
  site.asked = [];
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 20_000 });
  const { files } = JSON.parse(readFileSync(join(built, "offline.json"), "utf8")) as { files: string[] };
  expect(site.asked.filter((p) => p.startsWith("/assets/")).length).toBeLessThan(files.length);
});

/** Opens the site after a new version came out, and waits until the worker has changed too. */
async function update(page: Page) {
  site.folder = updated;
  await page.goto(`${site.url}/`, { waitUntil: "networkidle" });
  const version = () =>
    page.evaluate(async () => {
      const list = await (await caches.open("site")).match("/offline.json");
      return list ? ((await list.json()) as { version: string }).version : null;
    });
  await expect.poll(version, { timeout: 60_000 }).toBe("new-version");
}

test("a new version comes by itself, and what you had still works offline", async ({ page }) => {
  await visit(page, "/lessons/observer");
  await update(page);
  // The new page, and not the kept one.
  const script = await page.locator('script[type="module"]').getAttribute("src");
  expect(readdirSync(join(updated, "assets"))).toContain(script!.split("/").at(-1));
  await goOffline(page);
  await page.goto(`${site.url}/lessons/observer`);
  await expect(heading(page)).toHaveText("Observer");
  await expect(page.locator(".react-flow__node").first()).toBeVisible();
});

test("a saved site is saved again when a new version comes", async ({ page }) => {
  await visit(page, "/");
  await save(page);
  await update(page);
  await goOffline(page);
  await page.goto(`${site.url}/lessons/saga`);
  await expect(heading(page)).toHaveText("Saga");
  const { files } = JSON.parse(readFileSync(join(updated, "offline.json"), "utf8")) as { files: string[] };
  const have = new Set(await kept(page));
  expect(files.filter((f) => !have.has(f))).toEqual([]);
});

test("a saved site doesn't wait long for bad internet", async ({ page }) => {
  await visit(page, "/");
  await save(page);
  site.slowPages = 25_000;
  await page.goto(`${site.url}/lessons/observer`, { timeout: 10_000 });
  await expect(heading(page)).toHaveText("Observer");
});

test("everything together is as small as the button says", () => {
  const { size } = JSON.parse(readFileSync(join(built, "offline.json"), "utf8")) as { size: number };
  expect(size / 1e6).toBeGreaterThan(1.4);
  expect(size / 1e6).toBeLessThan(2.4);
});
