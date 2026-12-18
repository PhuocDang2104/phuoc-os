import { test, expect } from "@playwright/test";

test("Milo can be dragged without triggering the pet action", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const cat = page.locator(".milo");
  await expect(cat).toBeVisible();
  const start = (await cat.boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 - 160, start.y + start.height / 2 - 55, {
    steps: 12,
  });
  await expect(cat).toHaveAttribute("data-dragging", "true");
  await page.mouse.up();
  await expect(cat).toHaveAttribute("data-dragging", "false");
  const dropped = (await cat.boundingBox())!;
  expect(dropped.x).toBeLessThan(start.x - 100);
  await expect(cat).not.toHaveAttribute("data-action", "lie");
  await expect(page.locator(".milo-dialog")).toHaveCount(0);
});

test("Journey stays portrait and Milo settles below windows", async ({ page, isMobile }) => {
  test.skip(isMobile, "Desktop windows use the portrait log layout.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Desktop apps" })
    .getByRole("button", { name: "Journey" })
    .click();
  const journey = (await page.getByRole("region", { name: "Journey", exact: true }).boundingBox())!;
  expect(journey.height).toBeGreaterThan(journey.width);
  const cat = page.locator(".milo");
  await expect(cat).toBeVisible();
  const start = (await cat.boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(journey.x + journey.width / 2, journey.y - start.height / 2, { steps: 15 });
  await page.mouse.up();
  const landed = (await cat.boundingBox())!;
  const galleryHeight = await page
    .locator(".work-gallery")
    .evaluateAll((nodes) => nodes[0]?.getBoundingClientRect().height ?? 0);
  const floor = page.viewportSize()!.height - galleryHeight - (galleryHeight ? 14 : 24);
  expect(Math.abs(landed.y + landed.height - floor)).toBeLessThan(2);
});

test("Contact opens beside Awards without changing route, and Social shows verified material", async ({
  page,
  request,
}) => {
  await page.goto("/awards");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("button", { name: "Contact" })).toBeVisible();
  await nav.getByRole("button", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/awards$/);
  await expect(page.getByRole("region", { name: "Contact", exact: true })).toContainText(
    "phuoc.dang2104@gmail.com",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Contact", exact: true })).toHaveCount(0);
  await nav.getByRole("link", { name: "Social" }).click();
  await expect(page.getByRole("heading", { name: "SAVINA" })).toBeVisible();
  await expect(page.getByRole("img", { name: "SAVINA team at HumanLog 2025" })).toBeVisible();
  await page.goto("/research");
  await page.getByRole("link", { name: /Explainable Wrist-Based Fall Detection/ }).click();
  await expect(page).toHaveURL(/\/research\/wrist-fall$/);
  const paper = page.getByRole("link", { name: "Read paper PDF" });
  await expect(paper).toHaveAttribute("href", "/portfolio/research/wrist-fall-detection.pdf");
  const response = await request.head("/portfolio/research/wrist-fall-detection.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("theme and social links work across routes and reload", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const header = page.locator(".topbar");
  const darkHeader = await header.evaluate((bar) => getComputedStyle(bar).backgroundColor);
  await expect(page.locator(".topbar").getByRole("link", { name: "GitHub" })).toBeVisible();
  await expect(page.locator(".topbar").getByRole("link", { name: "LinkedIn" })).toBeVisible();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator("main")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(header).toHaveCSS("background-color", darkHeader);
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect.poll(() => page.locator("html").getAttribute("data-theme")).toBe("light");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Research" })
    .click();
  await expect(page).toHaveURL(/\/research$/);
  await expect(page.locator("main")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
});

test("Work and Research have project directories and searchable indexes", async ({ page }) => {
  const archives = [
    { area: "work", title: "Estagent", id: "estagent", outline: ["3D tour", "Vision", "Problem", "Approach", "Method", "Results", "Links"] },
    { area: "research", title: "JetODE", id: "depth-completion", outline: ["Abstract", "Method", "Evaluation", "Results", "Links", "Videos"] },
  ];
  for (const { area, title, id, outline } of archives) {
    await page.goto(`/${area}`);
    const sidebar = page.getByRole("complementary", { name: new RegExp(`${area} directory`, "i") });
    const file = sidebar.getByRole("link", { name: title, exact: true });
    await expect(file).toHaveAttribute("href", `/${area}/${id}`);
    if (area === "work") await expect(sidebar.getByRole("link", { name: "GreenFlow" })).toBeVisible();
    const search = page.getByRole("searchbox", { name: `Search ${area} articles` });
    await search.fill(title);
    await expect(page.locator(".archive-row")).toHaveCount(1);
    const thumbnail = page.locator(".archive-row .editorial-thumbnail");
    const imageBox = (await thumbnail.boundingBox())!;
    expect(imageBox.width / imageBox.height).toBeCloseTo(16 / 9, 1);
    await expect(sidebar).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.locator(".archive-row").click();
    await expect(page).toHaveURL(new RegExp(`/${area}/${id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(file).toHaveAttribute("aria-current", "page");
    await expect(page.locator("main")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText(outline);
    if (area === "research") {
      const comparison = page.getByRole("slider", { name: /Compare RGB input/ });
      await comparison.focus();
      await comparison.press("ArrowRight");
      await expect(comparison).toHaveValue("48");
    }
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: area === "work" ? "Work" : "Research" }).click();
    await search.fill("no-note-has-this-phrase");
    await expect(page.getByRole("heading", { name: /No matching/ })).toBeVisible();
  }
});

test("Overview portrait loads and Awards frames open a rotatable inspector", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const portrait = page.getByRole("img", { name: "Dang Nhu Phuoc", exact: true });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(
    400,
  );
  await page.goto("/awards");
  await expect(page.locator(".award-document")).toHaveCount(7);
  await expect(page.locator(".awards-wall")).not.toContainText("Asian Hackathon");
  const certificate = page.getByRole("button", { name: "Inspect VNPT AI Hackathon", exact: true });
  if (!isMobile) {
    const bounds = (await certificate.boundingBox())!;
    await page.mouse.move(bounds.x + 25, bounds.y + 80);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 615, bounds.y + 80, { steps: 12 });
    await page.mouse.up();
    expect(Number(await certificate.getAttribute("data-rotation-y"))).toBeGreaterThan(360);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Inspect VNPT AI Hackathon" }).click();
  const inspector = page.getByRole("dialog", { name: "Inspect VNPT AI Hackathon" });
  await expect(inspector).toBeVisible();
  const object = inspector.locator(".award-inspector-object");
  const before = await object.evaluate((element) => getComputedStyle(element).transform);
  const stage = inspector.locator(".award-inspector-stage");
  const box = (await stage.boundingBox())!;
  if (!isMobile) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2 + 30, { steps: 5 });
    await page.mouse.up();
    await expect
      .poll(() => object.evaluate((element) => getComputedStyle(element).transform))
      .not.toBe(before);
  }
  await inspector.getByRole("button", { name: "Zoom in" }).click();
  await expect(inspector).toContainText("115%");
  await inspector.getByRole("button", { name: "Close award inspector" }).click();
  await expect(inspector).toHaveCount(0);
  const trigger = page.getByRole("button", { name: "Inspect VNPT AI Hackathon", exact: true });
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(inspector).toBeVisible();
  await inspector.locator(".award-inspector-stage").focus();
  for (let i = 0; i < 32; i++) await page.keyboard.press("ArrowRight");
  expect(
    Number(await inspector.locator(".award-inspector-stage").getAttribute("data-rotation-y")),
  ).toBeGreaterThan(360);
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => object.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(before);
  await inspector.getByRole("button", { name: "Next award", exact: true }).click();
  const next = page.getByRole("dialog", { name: "Inspect FPT IoT Challenge", exact: true });
  await expect(next).toBeVisible();
  await expect(next).toContainText("100%");
  await next.getByRole("button", { name: "Previous award", exact: true }).click();
  await expect(inspector).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(inspector).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("Milo shows an honest offline chat state and keeps direct navigation", async ({ page }) => {
  await page.route("**/ai/**", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Talk to Milo, the workspace companion" }).click();
  const dialog = page.getByRole("dialog", { name: "Milo workspace assistant" });
  await expect(dialog).toContainText("Chat is offline");
  const input = page.getByRole("textbox", { name: "Ask Milo anything" });
  await input.fill("Hello Milo");
  await input.press("Enter");
  await expect(dialog).toContainText("Milo cannot reach the API yet");
  await dialog.getByRole("button", { name: "Research" }).click();
  await expect(page).toHaveURL(/\/research$/);
});

test("Milo sends a multi-turn chat history to the configured API", async ({ page }) => {
  const requests: Array<{ messages: Array<{ role: string; content: string }> }> = [];
  await page.route("**/ai/**", async (route) => {
    const request = route.request();
    const headers = {
      "access-control-allow-origin": "http://localhost:3000",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "content-type": "application/json",
    };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (request.url().endsWith("/status"))
      return route.fulfill({ status: 200, headers, body: JSON.stringify({ ready: true }) });
    requests.push(request.postDataJSON());
    return route.fulfill({
      status: 200,
      headers,
      body: JSON.stringify({
        reply:
          requests.length === 1 ? "NAV.AI reads a drawn digit." : "It uses a local ONNX model.",
      }),
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Talk to Milo, the workspace companion" }).click();
  const dialog = page.getByRole("dialog", { name: "Milo workspace assistant" });
  await expect(dialog).toContainText("Connected · ask me anything about this portfolio");
  const input = page.getByRole("textbox", { name: "Ask Milo anything" });
  await input.fill("What is NAV.AI?");
  await input.press("Enter");
  await expect(dialog).toContainText("NAV.AI reads a drawn digit.");
  await input.fill("What model?");
  await input.press("Enter");
  await expect(dialog).toContainText("It uses a local ONNX model.");
  expect(requests).toHaveLength(2);
  expect(requests[1].messages).toEqual([
    { role: "user", content: "What is NAV.AI?" },
    { role: "assistant", content: "NAV.AI reads a drawn digit." },
    { role: "user", content: "What model?" },
  ]);
});
