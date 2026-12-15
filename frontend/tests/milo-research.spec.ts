import { expect, test } from "@playwright/test";

test("Milo displays sourced math and figures without rendering model HTML", async ({ page }) => {
  let article = "";
  await page.route("**/ai/**", async (route) => {
    const req = route.request();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
    };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (req.method() === "GET") return route.fulfill({ headers, json: { ready: true } });
    article = req.postDataJSON().path;
    return route.fulfill({
      headers,
      json: {
        reply: [
          "- **Surface** at $x$",
          "- Gradient \\(g\\)",
          "",
          "$$q(x) = d + gx + \\tfrac12 hx^2$$",
          "",
          "\\[\\sum_{i=1}^N i\\]",
          "",
          "<img src=x onerror=alert(1)>",
          "",
          "[external](https://example.org/) ![image](https://example.org/a.webp)",
        ].join("\n"),
        sources: [
          { label: "JetODE", href: "/research/depth-completion" },
          { label: "Untrusted", href: "//example.org/" },
        ],
        figures: [
          { src: "/portfolio/research/jetode/figure-2.webp", label: "Fig. 2", caption: "JetODE" },
          { src: "https://example.org/img.jpg", label: "Ignore", caption: "Ignore" },
        ],
      },
    });
  });
  await page.goto("/research/depth-completion");
  await page.getByRole("button", { name: "Open Milo portfolio guide" }).click();
  const dialog = page.getByRole("dialog", { name: "Milo workspace assistant" });
  await dialog.getByText("Explain JetODE’s surface equation").click();
  await expect(dialog.locator(".milo-answer li strong")).toHaveText("Surface");
  expect(article).toBe("/research/depth-completion");
  await expect(dialog.locator(".katex")).toHaveCount(4);
  await expect(dialog.locator(".katex-display")).toHaveCount(2);
  await expect(dialog.locator(".milo-answer a, .milo-answer img")).toHaveCount(0);
  await expect(dialog.locator(".milo-sources a")).toHaveCount(1);
  await expect(dialog.locator("figure img")).toHaveCount(1);
  expect(await dialog.locator(".milo-transcript").evaluate((el) =>
    el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await dialog.getByRole("link", { name: /Enlarge Fig/ }).click();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.getByText("150%")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "New conversation" }).click();
  await expect(dialog.locator(".milo-answer")).toHaveCount(0);
});
