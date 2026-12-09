const { test, expect } = require("@playwright/test");

test("loads v2 content and all local media", async ({ page }) => {
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/");
  await expect(page).toHaveTitle(/KÉFIRÚ/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { name: "Pequeñas gomitas, una idea viva" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Cómo funciona y cuáles son sus beneficios?" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Próximos pasos críticos" })).toBeAttached();
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "assets/img/favicon.png");
  expect((await page.request.get("/assets/img/favicon.png")).status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Modelos y prompts utilizados" })).toBeAttached();
  await expect(page.locator(".model-table tbody tr")).toHaveCount(4);
  await expect(page.locator(".prompt-item")).toHaveCount(3);
  await expect(page.getByText("Claude · Sonnet 5.5")).toBeAttached();
  await expect(page.getByText("Gemini · 4 Hydrogen")).toBeAttached();
  await expect(page.getByText("Claude Code · Opus 5.5")).toBeAttached();
  await expect(page.locator("#prompts-modelos").locator("..").locator("xpath=following-sibling::footer")).toHaveCount(1);
  await expect(page.locator(".canvas-card")).toHaveCount(9);
  await page.waitForFunction(() => document.querySelector("video")?.readyState >= 1);

  const mediaState = await page.evaluate(async () => {
    const names = [
      "logo.jpeg", "Foto1.jpeg", "Foto2.jpeg", "Foto3.jpeg",
      "Sabrina.jpeg", "Isabella.jpeg", "Valentina.jpeg"
    ];
    const images = await Promise.all(names.map(async (name) => {
      const image = [...document.images].find((item) => item.currentSrc.endsWith(name) || item.src.endsWith(name));
      if (image) await image.decode().catch(() => undefined);
      return { name, loaded: Boolean(image && image.complete && image.naturalWidth > 0), src: image?.getAttribute("src") };
    }));
    const video = document.querySelector(".carousel-slide video");
    return {
      images,
      video: {
        loaded: Boolean(video && video.videoWidth > 0 && video.videoHeight > 0),
        paused: video?.paused,
        src: video?.getAttribute("src"),
        autoplay: video?.autoplay,
        muted: video?.muted,
        loop: video?.loop,
        playsinline: video?.playsInline,
        controls: video?.controls
      }
    };
  });
  expect(mediaState.images.every((image) => image.loaded)).toBe(true);
  expect(mediaState.images).toHaveLength(7);
  expect(mediaState.images.every((image) => image.src?.startsWith("assets/img/"))).toBe(true);
  expect(mediaState.video).toMatchObject({
    loaded: true,
    src: "assets/img/videoProducto.mp4",
    autoplay: true,
    muted: true,
    loop: true,
    playsinline: true,
    controls: true
  });
  const slideOrder = await page.locator(".carousel-slide").evaluateAll((slides) => slides.map((slide) => (
    slide.querySelector("video")?.getAttribute("src") || slide.querySelector("img")?.getAttribute("src")
  )));
  expect(slideOrder).toEqual([
    "assets/img/videoProducto.mp4",
    "assets/img/Foto3.jpeg",
    "assets/img/Foto1.jpeg",
    "assets/img/Foto2.jpeg"
  ]);

  await page.locator(".carousel-toggle").click();
  await expect(page.locator(".carousel-toggle")).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.locator(".carousel-slide video").evaluate((video) => video.paused)).toBe(true);
  await page.getByRole("button", { name: "Ver elemento siguiente" }).click();
  await expect(page.locator('.carousel-slide[data-slide="1"]')).toBeVisible();
  await page.getByRole("button", { name: "Mostrar Foto 1" }).click();
  await expect(page.locator('.carousel-slide[data-slide="2"]')).toBeVisible();
  await expect(page.locator('.carousel-slide[data-slide="0"] video')).toHaveAttribute("src", "assets/img/videoProducto.mp4");

  const marketTextFits = await page.locator(".market-metric").evaluateAll((cards) =>
    cards.every((card) => {
      const text = [...card.querySelectorAll("strong,p,.market-label")];
      const noOverlappingText = text.every((element, index) => text.slice(index + 1).every((other) => {
        const a = element.getBoundingClientRect();
        const b = other.getBoundingClientRect();
        const overlapX = a.left < b.right && b.left < a.right;
        const overlapY = a.top < b.bottom && b.top < a.bottom;
        return !overlapX || !overlapY;
      }));
      return text.every((element) => element.scrollWidth <= element.clientWidth + 1) && noOverlappingText;
    })
  );
  expect(marketTextFits).toBe(true);
  await expect(page.locator(".declaration")).toHaveCount(1);
  await expect(page.locator("#declaracion-final")).toBeAttached();
  const disclosureFollowsReferences = await page.evaluate(() => {
    const references = document.querySelector("#referencias").getBoundingClientRect();
    const disclosure = document.querySelector("#declaracion-final").getBoundingClientRect();
    const footer = document.querySelector("#contacto").getBoundingClientRect();
    return references.bottom <= disclosure.top && disclosure.bottom <= footer.top;
  });
  expect(disclosureFollowsReferences).toBe(true);
  if (test.info().project.name === "mobile") {
    await page.locator(".menu-toggle").click();
    await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "true");
  }
  await page.locator(".nav-cta").click();
  await expect(page).toHaveURL(/#declaracion-final$/);
  await expect(page.locator("#declaracion-final")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(consoleErrors).toEqual([]);
  await page.screenshot({ path: `test-results/v2-${test.info().project.name}.png`, fullPage: true });
});

test("print view uses the product photo instead of the video", async ({ page }) => {
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.emulateMedia({ media: "print" });
  await page.goto("/");
  await expect(page.locator(".topbar")).toBeVisible();
  await expect(page.locator(".topbar .brand-mark")).toBeVisible();
  await expect(page.locator(".carousel-slide:first-child video")).toBeHidden();
  await expect(page.locator(".carousel-slide:first-child .print-poster")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await expect(page.locator(".prompt-item:first-child .prompt-content")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const printLayoutFits = await page.evaluate(() => {
    const table = document.querySelector(".competition table");
    const tableWrap = document.querySelector(".competition .table-wrap");
    const product = document.querySelector(".product-present");
    const jar = document.querySelector(".mini-jar").getBoundingClientRect();
    const copy = product.lastElementChild.getBoundingClientRect();
    const noOverlap = jar.right <= copy.left || copy.right <= jar.left
      || jar.bottom <= copy.top || copy.bottom <= jar.top;
    return {
      table: table.scrollWidth <= tableWrap.clientWidth,
      productHasNoOverlap: noOverlap
    };
  });
  expect(printLayoutFits).toEqual({ table: true, productHasNoOverlap: true });
});
