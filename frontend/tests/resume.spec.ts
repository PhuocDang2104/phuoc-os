import { createHash } from "node:crypto";
import { test, expect } from "@playwright/test";

test("Home opens only the full-width CV with optional page fit", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const about = page.getByRole("region", { name: "About me", exact: true });
  const resume = page.getByRole("region", { name: "Resume.pdf", exact: true });
  const journey = page.getByRole("region", { name: "Journey", exact: true });
  await expect(about).toHaveCount(0);
  await expect(resume).toBeVisible();
  await expect(journey).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Work gallery", exact: true })).toHaveCount(0);
  const reader = page.getByRole("region", { name: "Resume pages", exact: true });
  await reader.scrollIntoViewIfNeeded();
  const images = reader.getByRole("img");
  await expect(images).toHaveCount(2);
  for (const img of await images.all()) {
    await expect
      .poll(() => img.evaluate((n: HTMLImageElement) => n.complete && n.naturalWidth > 1000))
      .toBe(true);
  }
  const viewport = (await reader.boundingBox())!,
    first = (await images.first().boundingBox())!;
  expect(first.width).toBeGreaterThan(viewport.width * 0.88);
  await expect(resume.getByRole("button", { name: "Fit full resume page" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await reader.focus();
  await page.keyboard.press("PageDown");
  await expect.poll(() => reader.evaluate((n) => n.scrollTop)).toBeGreaterThan(100);
  await resume.getByRole("button", { name: "Fit full resume page" }).click();
  await expect(resume.getByRole("button", { name: "Enlarge resume to fit width" })).toBeVisible();
  await reader.evaluate((node) => {
    node.scrollTop = 0;
  });
  const fitted = (await images.first().boundingBox())!;
  expect(fitted.y).toBeGreaterThanOrEqual(viewport.y);
  expect(fitted.y + fitted.height).toBeLessThanOrEqual(viewport.y + viewport.height + 1);
  const downloadEvent = page.waitForEvent("download");
  await resume.getByRole("link", { name: "Download", exact: true }).click();
  expect((await downloadEvent).suggestedFilename()).toBe("DangNhuPhuoc_AI_Research_CV.pdf");
  const pdf = await request.get("/resume.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect(pdf.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  const body = await pdf.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  const version = createHash("sha256").update(body).digest("hex").slice(0, 12);
  for (const [index, image] of (await images.all()).entries()) {
    await expect(image).toHaveAttribute("src", `/documents/resume/page-${index + 1}-${version}.webp`);
  }
});
