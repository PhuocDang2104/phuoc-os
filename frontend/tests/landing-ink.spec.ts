import { expect, test } from "@playwright/test";

const heading = "Built with universities and companies";

test("affiliations move at reading speed, pause and link to portfolio evidence", async ({
  page, isMobile,
}) => {
  await page.goto("/#ov-affiliations-title");
  const strip = page.getByRole("region", { name: heading });
  const track = strip.locator(".ov-marks-track");
  await strip.scrollIntoViewIfNeeded();
  await expect(strip.getByRole("link")).toHaveCount(7);
  await expect(strip.getByRole("link", { name: /OpenAI/ })).toHaveAttribute("href", "/work/estagent");
  await expect(strip.getByRole("link", { name: /MLIoT/ })).toHaveAttribute("href", "/research/wrist-fall");
  await expect(track).toHaveCSS("animation-play-state", "running");
  const start = (await track.boundingBox())!.x;
  await expect.poll(async () => (await track.boundingBox())!.x).toBeLessThan(start - 4);
  if (!isMobile) {
    await strip.locator(".ov-marks").hover();
    await expect(track).toHaveCSS("animation-play-state", "paused");
    await page.mouse.move(1, 1);
    await expect(track).toHaveCSS("animation-play-state", "running");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).toHaveCSS("animation-name", "none");
  await expect(strip.locator("ul[aria-hidden]")).not.toBeVisible();
  await expect.poll(() => strip.locator("ul:first-child img").evaluateAll((imgs) =>
    imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  expect(await strip.locator("ul:first-child img").evaluateAll((imgs) =>
    imgs.every((img) => {
      const { left, right } = img.getBoundingClientRect();
      return left >= 0 && right <= innerWidth;
    }))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await strip.getByRole("link", { name: /FPT Software/ }).click();
  await expect(page).toHaveURL(/#ov-chapter-1$/);
});

test("ink follows scroll and stops when motion is paused", async ({ page }) => {
  await page.goto("/#ov-affiliations-title");
  const field = page.locator(".ov-affiliations .ink-mist");
  await expect(field).toHaveAttribute("data-active", "");
  const position = () => field.evaluate((el) => el.style.getPropertyValue("--ink-y"));
  const before = await position();
  await page.mouse.wheel(0, 180);
  await expect.poll(position).not.toBe(before);
  await page.locator("#overview-contact").scrollIntoViewIfNeeded();
  const ink = page.locator(".ov-contact-atmosphere canvas");
  await expect(ink).toHaveAttribute("data-ready", "");
  await expect(field).not.toHaveAttribute("data-active");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(ink).not.toHaveAttribute("data-ready");
  await expect(page.locator(".ov-contact-email")).toHaveAttribute("href", "mailto:phuoc.dang2104@gmail.com");
});

test("banner current advances with the reveal and pauses with reduced motion", async ({ page }) => {
  await page.goto("/");
  await page.locator('.os-shell[data-hydrated="true"]').waitFor();
  const banner = page.locator(".ov-banner-stream canvas");
  await page.locator("#overview").evaluate((portal) => {
    const track = portal.closest<HTMLElement>(".home-hero-track")!;
    if (track.dataset.scrollReady === "true") {
      const stage = portal.parentElement!;
      window.scrollTo(0, (track.offsetHeight - stage.offsetHeight) * 0.8);
    } else {
      portal.scrollIntoView({ block: "center" });
    }
  });
  await expect(banner).toHaveAttribute("data-ready", "");
  await expect(banner).toBeInViewport();
  await expect(banner).toHaveCSS("pointer-events", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(banner).not.toHaveAttribute("data-ready");
});

test("contact retains the ink texture without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#overview-contact");
  const field = page.locator(".ov-contact-atmosphere");
  await expect(field).toBeInViewport();
  await expect(field).toHaveCSS("background-image", /ink.webp/);
  await expect(field.locator("canvas")).not.toHaveAttribute("data-ready");
  await expect(page.locator(".ov-contact-email")).toBeVisible();
});
