import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.route("https://fonts.googleapis.com/**", (route) => route.fulfill({ contentType: "text/css", body: "" })));

test("a page's title, description and picture are in its HTML, before any script runs", async ({ request }) => {
  const html = async (path: string) => (await request.get(path, { headers: { accept: "text/html" } })).text();
  const lesson = await html("/lessons/url-shortener");
  expect(lesson).toContain("<title>Design a URL Shortener · Animated system design guide</title>");
  expect(lesson).toContain("/og/url-shortener.jpg");
  expect(await html("/mock-interview")).toContain("<title>Mock system design interview · Software Design Visualizer</title>");
  const picture = await request.get("/og/url-shortener.jpg");
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
});

test("without JavaScript, a page can still be read, and its links work", async ({ browser, baseURL }) => {
  const reader = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await reader.newPage();
  await page.goto("/lessons/observer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Observer");
  await expect(page.getByRole("heading", { name: "Interview questions and answers" })).toBeVisible();
  await page.getByRole("link", { name: "Command", exact: true }).click();
  await expect(page).toHaveURL(/\/lessons\/command$/);
  await reader.close();
});

test("with JavaScript, the app takes the place of that text", async ({ page }) => {
  await page.goto("/lessons/observer");
  await expect(page.locator(".react-flow__node").first()).toBeVisible();
  await expect(page.locator(".page-text")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Observer");
});

test("related lessons are real links, and open without loading a new page", async ({ page }) => {
  await page.goto("/lessons/observer");
  await page.getByRole("tab", { name: "When to use" }).click();
  const related = page.getByRole("link", { name: /^Open Command/ });
  await expect(related).toHaveAttribute("href", "/lessons/command");
  await page.evaluate(() => (document.body.dataset.same = "yes"));
  await related.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Command");
  await expect(page.locator("body")).toHaveAttribute("data-same", "yes");
});

test("old links still open the right page, at the right step", async ({ page }) => {
  await page.goto("/?p=urlShortener&step=3&lang=python");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design a URL Shortener");
  await expect(page).toHaveURL(/\/lessons\/url-shortener\?step=3&lang=python/);
  await page.goto("/?view=roadmap&path=junior#path");
  await expect(page).toHaveURL(/\/roadmap\?path=junior#path/);
  await expect(page.getByRole("button", { name: /^First job/ })).toHaveAttribute("aria-pressed", "true");
});

test("an unknown address says so, and leads back", async ({ page }) => {
  await page.goto("/lessons/nothing-here");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn't exist");
  await page.getByRole("link", { name: "See all lessons" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All 110 lessons");
});

test("the home page leads to who makes the site", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Ayan Ahmad" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, I'm Ayan Ahmad");
  await expect(page.getByRole("link", { name: "Star it on GitHub" })).toBeVisible();
});
