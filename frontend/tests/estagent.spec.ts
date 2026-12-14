import { expect, test } from "@playwright/test";

test("the Seoul article keeps the eight saved predictions available without the inference server", async ({ page }) => {
  await page.route("**/seoul.glb", route => route.abort());
  await page.route("**/vision/frame/**", route => route.abort());
  await page.goto("/work/estagent#vision");
  await page.locator("#vision iframe").scrollIntoViewIfNeeded();
  const views = page.frameLocator("#vision iframe");
  const status = views.locator("#status");
  const room = views.getByRole("combobox", { name: "Room" });
  await expect(room.locator("option")).toHaveCount(8);
  await expect(room).toHaveValue("2");
  await expect(status).toHaveText("Saved inference");
  await expect(views.getByText("sofa", { exact: true })).toBeVisible();
  await views.getByRole("button", { name: "Depth", exact: true }).click();
  await expect(views.locator("canvas:visible")).toHaveCount(1);
  await views.getByRole("button", { name: "Compare" }).click();
  await expect(views.locator("canvas:visible")).toHaveCount(3);
  for (let i = 0; i < 8; i++) {
    await room.selectOption(String(i));
    await expect(status).toHaveText("Saved inference");
    for (const layer of await views.locator("canvas").all()) {
      expect(await layer.evaluate((canvas: HTMLCanvasElement) =>
        canvas.getContext("2d")!.getImageData(300, 180, 1, 1).data[3])).toBe(255);
    }
  }
  await views.locator("#stage").press("ArrowRight");
  await expect(status).toHaveText(/Offline/);
  await views.getByRole("button", { name: "Reset" }).click();
  await expect(status).toHaveText("Saved inference");
  await page.locator("#seoul").scrollIntoViewIfNeeded();
  await expect(page.getByText(/Static preview/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the margin effect settles and respects the reduced motion setting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/research/wrist-fall");
  const canvas = page.locator(".ov-flow-page canvas");
  // Wait for the canvas backing store and native scroll listener after hydration.
  await expect(canvas).toHaveAttribute("width", /\d+/);
  await expect(canvas).toHaveCSS("pointer-events", "none");
  const activity = () => canvas.evaluate((el: HTMLCanvasElement) =>
    el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 0));
  await page.evaluate(() => window.scrollBy(0, 180));
  await expect.poll(activity, { intervals: [60, 120] }).toBe(true);
  await expect.poll(activity).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).not.toBeVisible();
});
