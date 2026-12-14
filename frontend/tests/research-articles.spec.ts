import { test, expect } from "@playwright/test";

test("JetODE figures include the main paper and the full supplement", async ({ page }) => {
  await page.goto("/research/depth-completion");
  const article = page.locator("article");
  const open = article.getByRole("link", { name: /Enlarge Fig\. S1\./ });
  await open.click();
  const dialog = page.getByRole("dialog", { name: /JetODE architecture/ });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  await expect(dialog.locator("output")).toHaveText("150%");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();

  const figures = new Set<string>();
  for (const link of await article.getByRole("link", { name: /^Enlarge/ }).all()) {
    const viewer = link.locator("../..");
    const choices = await viewer.getByRole("group").getByRole("button").all();
    for (const choice of choices.length ? choices : [null]) {
      if (choice) {
        await choice.click();
        await expect(choice).toHaveAttribute("aria-pressed", "true");
      }
      const image = link.locator("img");
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img: HTMLImageElement) => img.decode());
      figures.add(await viewer.locator("figcaption span").innerText());
    }
  }
  for (const [prefix, count] of [["", 6], ["S", 14]] as const) {
    for (let index = 1; index <= count; index++) {
      expect(figures.has(`Fig. ${prefix}${index}`)).toBe(true);
    }
  }
  await expect(article.locator("video")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("wrist direction counts distinguish rejected falls from direction errors", async ({ page }) => {
  await page.goto("/research/wrist-fall");
  const article = page.locator("article");
  const images = article.locator('a[aria-label^="Enlarge"] img');
  await expect(images).toHaveCount(4);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((img: HTMLImageElement) => img.decode());
  }
  const table = article.getByRole("table", { name: /Annotated falls/ });
  const rejected = table.getByRole("columnheader", { name: "Rejected" });
  await expect(rejected).toBeVisible();
  await article.getByRole("button", { name: "Direction alone" }).click();
  await expect(rejected).toHaveCount(0);
  await expect(table.locator("tbody tr").nth(1).locator("td").nth(1)).toContainText("150");
  await article.getByRole("button", { name: "With fall gate" }).click();
  await expect(rejected).toBeVisible();
  await expect(table.locator("tbody tr").nth(1).locator("td").nth(1)).toContainText("147");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
