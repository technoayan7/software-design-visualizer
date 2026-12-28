import { expect, test, type Page } from "@playwright/test";

test.use({ timezoneId: "Asia/Kolkata" });
test.beforeEach(({ page }) => page.route("https://fonts.googleapis.com/**", (route) => route.fulfill({ contentType: "text/css", body: "" })));

const light = (page: Page) => page.getByRole("button", { name: "Hold to charge your star" });
const code = (page: Page) => page.getByRole("img", { name: /^QR code to pay/ });
const amount = (page: Page) => page.getByRole("spinbutton", { name: "Amount" });

test("hold the light, let go, and it becomes a star with a QR code", async ({ page }) => {
  await page.goto("/about");
  await light(page).hover();
  await page.mouse.down();
  await page.waitForTimeout(1700);
  await page.mouse.up();
  await expect(page.getByText(/^(Your star|Perfect! Your golden star): /)).toBeVisible();
  const held = Number(await amount(page).inputValue());
  expect(held).toBeGreaterThan(40);
  expect(held).toBeLessThanOrEqual(1024);
  await expect(code(page)).toHaveAccessibleName(`QR code to pay Ayan Ahmad with UPI, ₹${held}`);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(light(page)).toBeEnabled();
  await expect(code(page)).toHaveCount(0);
});

test("a tap is not a payment, and the keyboard can hold the light too", async ({ page }) => {
  await page.goto("/about");
  await light(page).click();
  await expect(page.getByText("That was a tap. Keep holding, then let go.")).toBeVisible();
  await light(page).focus();
  await page.keyboard.down("Space");
  await page.waitForTimeout(900);
  await page.keyboard.up("Space");
  await expect(amount(page)).toBeVisible();
});

test("pick a star, then change the amount: the code follows", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Nova ₹256" }).click();
  await expect(code(page)).toHaveAccessibleName(/₹256$/);
  await amount(page).fill("75");
  await expect(code(page)).toHaveAccessibleName(/₹75$/);
  await amount(page).fill("");
  await expect(code(page)).toHaveAccessibleName("QR code to pay Ayan Ahmad with UPI");
});

test.describe("with less motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the QR code is there at once", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("button", { name: "Comet ₹128" }).click();
    await expect(code(page)).toBeVisible({ timeout: 1000 });
  });
});

test.describe("outside India", () => {
  test.use({ timezoneId: "Europe/Berlin" });
  test("a reader sees the way for them first, and never a UPI code", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("button", { name: "Any country, by card" })).toHaveAttribute("aria-pressed", "true");
    await expect(code(page)).toHaveCount(0);
    await page.getByRole("button", { name: "India, with UPI" }).click();
    await expect(light(page)).toBeVisible();
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test("a button opens the UPI app with the amount", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("button", { name: "Ember ₹64" }).click();
    await expect(page.getByRole("link", { name: "Pay ₹64 in my UPI app" })).toHaveAttribute("href", /^upi:\/\/pay\?pa=[^&]+@[^&]+&pn=[^&]+&cu=INR&am=64\.00$/);
  });
});
