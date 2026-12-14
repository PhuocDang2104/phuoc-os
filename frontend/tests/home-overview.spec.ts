import { test, expect } from "@playwright/test";

test("native scrolling reveals the overview, docks Milo and restores the workspace on return", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The mobile layout uses ordinary document flow.");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".home-hero-track")).toHaveAttribute("data-scroll-ready", "true");
  await expect(page.locator(".milo")).toHaveAttribute("data-docked", "false");
  const about = page.locator(".window-about");
  await expect(about).toHaveCount(0);
  await expect(page.locator(".home-portal")).toHaveAttribute("inert", "");

  await page.mouse.move(700, 870);
  await page.mouse.wheel(0, 440);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await expect(page.locator(".milo")).toHaveAttribute("data-docked", "true");
  await expect(page.locator(".milo")).toHaveAttribute("data-dock-state", "settled");
  await page.locator("#overview-about").scrollIntoViewIfNeeded();
  await expect(page.locator(".spatial-renderer")).toHaveAttribute("data-render-active", "false");
  const corner = await page.locator(".milo").boundingBox();
  expect(corner!.x).toBeGreaterThan(page.viewportSize()!.width - 130);

  for (const id of [
    "overview-about",
    "overview-projects",
    "overview-journey",
    "overview-achievements",
    "overview-contact",
  ]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
  await expect(page.locator(".milo")).toHaveAttribute("data-docked", "false");
  await expect(page.locator(".spatial-renderer")).toHaveAttribute("data-render-active", "true");
  await expect(about).toHaveCount(0);
  await expect(page.locator(".window-resume")).toBeVisible();
  expect(errors).toEqual([]);
});

test("certificate dialog supports keyboard dismissal and focus return", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const modal = page.locator(".ov-dialog");
  const exhibit = page.locator(".ov-exhibit").first();
  await exhibit.scrollIntoViewIfNeeded();
  await exhibit.click();
  await expect(modal).toBeVisible();
  const document = modal.locator(".ov-certificate-stage");
  await document.focus();
  await page.keyboard.press("ArrowRight");
  await expect(document.locator("img")).not.toHaveCSS("transform", "none");
  await page.keyboard.press("Escape");
  await expect(exhibit).toBeFocused();
});

test("overview remains readable with reduced motion and light theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.locator("#overview").scrollIntoViewIfNeeded();
  await expect(page.locator(".home-hero-track")).toHaveAttribute("data-scroll-ready", "false");
  await expect(page.locator(".ov-metric")).toHaveCount(4);
  await expect(page.locator("#overview-promise")).toHaveText(
    "I think. Therefore, I build machines that can.",
  );
  await expect(page.locator(".ov-metric-value")).toHaveText(["1", "7", "2", "50"]);
  await expect(page.locator(".ov-exhibit")).toHaveCount(6);
  await expect(page.locator(".home-portal")).not.toHaveAttribute("inert");
  await expect(page.locator(".home-portal")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.locator("#overview-contact").scrollIntoViewIfNeeded();
  await expect(page.locator(".ov-contact-email")).toHaveAttribute(
    "href",
    "mailto:phuoc.dang2104@gmail.com",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Open Milo portfolio guide", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Milo workspace assistant" })).toBeVisible();
  await page.keyboard.press("Escape");
});

test("project carousel advances with controls and keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Selected projects", exact: true });
  await carousel.scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Show JetODE", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Next project", exact: true }).click();
  await expect(page.getByRole("button", { name: "Show Estagent", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await carousel.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("button", { name: "Show PILLARS", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("link", { name: "Explore PILLARS", exact: true }).click();
  await expect(page).toHaveURL(/\/work\/pillars$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("PILLARS");
  await expect(page.getByRole("link", { name: "Work", exact: true }).first()).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("PILLARS");
});

test("small laptop fits the résumé beside the panels and moves focus into the overview", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "This checks the intermediate laptop breakpoint.");
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".home-hero-track")).toHaveAttribute("data-scroll-ready", "false");
  const visible = await page.locator(".window-resume").evaluate((node) => {
    const window = node.getBoundingClientRect();
    const screen = node.closest(".desktop")!.getBoundingClientRect();
    return (
      Math.abs(window.top - screen.top - 14) < 2 &&
      Math.abs(screen.bottom - window.bottom - 14) < 2 &&
      Math.abs(screen.right - window.right - 16) < 2
    );
  });
  expect(visible).toBe(true);
  await page.locator(".home-scroll-cue").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#overview")).toBeFocused();
  await expect(page.locator("#overview-promise")).toBeInViewport();
});

test("overview text and destination links survive without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto("http://localhost:3000/");
    await page.locator("#overview").scrollIntoViewIfNeeded();
    await expect(page.locator("#overview-promise")).toBeVisible();
    await expect(page.locator(".ov-metric")).toHaveCount(4);
    await page.locator("#overview-contact").scrollIntoViewIfNeeded();
    await expect(page.locator(".ov-contact-email")).toBeVisible();
    await expect(page.locator(".ov-contact-email")).toHaveAttribute(
      "href",
      "mailto:phuoc.dang2104@gmail.com",
    );
  } finally {
    await context.close();
  }
});
