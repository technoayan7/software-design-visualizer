import { expect, test, type Page } from "@playwright/test";
import { PARTS, productionClock } from "../src/journey/production";
import { GUIDE } from "../src/journey/productionGuide";
import { THEORY } from "../src/journey/productionTheory";
import { productionUrl } from "../src/lib/site";

test.beforeEach(({ page }) => page.route("https://fonts.googleapis.com/**", (route) => route.fulfill({ contentType: "text/css", body: "" })));

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const slider = (page: Page) => page.getByRole("slider", { name: "Place in the journey" });
const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  return errors;
};

/** How much of the canvas is brighter than the night: nothing drawn gives 0. */
const light = (page: Page) =>
  page.locator("canvas[data-chapter]").evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    let bright = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i] + data[i + 1] + data[i + 2] > 330) bright++;
    return bright / (data.length / 4);
  });

for (const part of PARTS) {
  test(`${part.name}: every chapter shows its own words and picture`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(productionUrl(part.id));
    for (const broken of part.broken ? [false, true] : [false]) {
      if (broken) await page.getByRole("switch", { name: part.broken!.label }).click();
      const clock = productionClock(part, broken);
      if (broken) await expect(heading(page)).toHaveText(clock.chapters.find((c) => c.id === part.broken!.from.broken)!.title);
      for (const chapter of clock.chapters) {
        await slider(page).fill(String(clock.startOf(chapter.id) + chapter.seconds - 0.5));
        await expect(heading(page)).toHaveText(chapter.title);
        await expect.poll(() => light(page)).toBeGreaterThan(0.004);
      }
    }
    expect(errors).toEqual([]);
  });

  for (const [name, width, height] of [["a phone", 360, 640], ["a sideways phone", 740, 360], ["a small laptop", 1024, 600]] as const) {
    test(`${part.name}: on ${name}, all words and controls fit`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(productionUrl(part.id));
      for (const broken of part.broken ? [false, true] : [false]) {
        if (broken) await page.getByRole("switch", { name: part.broken!.label }).click();
        const clock = productionClock(part, broken);
        for (const chapter of clock.chapters) {
          await slider(page).fill(String(clock.startOf(chapter.id) + 1));
          await expect(heading(page)).toHaveText(chapter.title);
          const { y } = (await slider(page).boundingBox())!;
          // New words slide in from below, so look until they stand still.
          const outside = () =>
            page.getByRole("region", { name: "What happens" }).evaluate((el, bar) => {
              const boxes = [...el.querySelectorAll("h1, p, a, button")].map((e) => e.getBoundingClientRect());
              const above = el.getBoundingClientRect().top - Math.min(...boxes.map((b) => b.top));
              return Math.max(0, above, Math.max(...boxes.map((b) => b.bottom)) - bar);
            }, y + 12);
          await expect.poll(outside, { message: chapter.id, timeout: 3000 }).toBe(0);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test("one part leads to the next, and the address follows", async ({ page }) => {
  await page.goto("/journeys/production");
  await expect(page).toHaveTitle(/^How real software runs/);
  const [build, deliver] = PARTS;
  await expect(heading(page)).toHaveText(build.chapters[0].title);
  await slider(page).fill(String(productionClock(build, false).total));
  await page.getByRole("button", { name: `Next: ${deliver.name}` }).click();
  await expect(heading(page)).toHaveText(deliver.chapters[0].title);
  await expect(page).toHaveURL(/\?part=deliver$/);
  await page.getByRole("button", { name: `Part ${PARTS.length}: ${PARTS.at(-1)!.name}` }).click();
  await expect(heading(page)).toHaveText(PARTS.at(-1)!.chapters[0].title);
  await page.reload();
  await expect(heading(page)).toHaveText(PARTS.at(-1)!.chapters[0].title);
});

test("a moment in the story leads to its file, and the story waits there", async ({ page }) => {
  await page.goto(productionUrl("release"));
  const clock = productionClock(PARTS.find((p) => p.id === "release")!, false);
  const watch = clock.chapters.find((c) => c.id === "watch")!;
  await slider(page).fill(String(clock.startOf(watch.id) + 0.5));
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByRole("link", { name: "See the file" }).click();
  await expect(page.getByRole("button", { name: "analysis.yaml" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "analysis.yaml" })).toBeInViewport();
  await expect(page.getByText("kind: AnalysisTemplate")).toBeVisible();
  const at = await slider(page).inputValue();
  await page.waitForTimeout(400);
  expect(await slider(page).inputValue()).toBe(at);

  await page.getByRole("button", { name: "rollout.yaml" }).click();
  await expect(page).toHaveURL(/#rollout$/);
  await page.getByRole("region", { name: "3 Start" }).getByRole("button", { name: "Watch this part" }).click();
  await expect(heading(page)).toHaveText(PARTS[2].chapters[0].title);
  await expect(heading(page)).toBeInViewport();
});

test("a link to a file opens it", async ({ page }) => {
  await page.goto(`${productionUrl()}#vpa`);
  await expect(page.getByRole("button", { name: "vpa.yaml" })).toBeInViewport();
  await expect(page.getByText("kind: VerticalPodAutoscaler")).toBeVisible();
});

test("every file can be opened, and explains itself", async ({ page }) => {
  await page.goto("/journeys/production");
  for (const { files } of Object.values(GUIDE)) {
    for (const file of files) {
      await page.getByRole("button", { name: file.name, exact: true }).click();
      await expect(page.locator(`#${file.id}`).getByRole("definition")).toHaveCount(file.notes.length);
    }
  }
});

test("every idea of the theory can be opened, and fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/journeys/production");
  for (const { name, what } of Object.values(THEORY).flat()) {
    const idea = page.locator("details").filter({ has: page.getByText(name, { exact: true }) });
    await idea.locator("summary").click();
    await expect(idea.getByText(what.split(/[`*]/)[0].trim().slice(0, 40)).first(), name).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("with less motion, nothing moves until you ask", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/journeys/production");
  const before = await slider(page).inputValue();
  await page.waitForTimeout(500);
  expect(await slider(page).inputValue()).toBe(before);
  await page.getByRole("button", { name: "Next part" }).click();
  await expect(heading(page)).toHaveText(PARTS[0].chapters[1].title);
  await expect.poll(() => light(page)).toBeGreaterThan(0.004);
});
