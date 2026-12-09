const { chromium } = require("@playwright/test");
const path = require("path");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1
  });
  await page.goto("http://127.0.0.1:4173", { waitUntil: "load" });
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete && image.naturalWidth > 0)
  );
  await page.evaluate(() =>
    document.querySelectorAll(".prompt-item").forEach((details) => {
      details.open = true;
    })
  );
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: path.resolve("KÉFIRÚ_Landing_Page.pdf"),
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: "0", right: "0", bottom: "0", left: "0" }
  });
  await browser.close();
  console.log("PDF generado: KÉFIRÚ_Landing_Page.pdf");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
