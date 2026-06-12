import { chromium } from "playwright-core";

const baseUrl = process.env.FRONTEND_BASE_URL ?? "http://127.0.0.1:3001";
const executablePath = process.env.CHROMIUM_PATH ?? "/usr/bin/chromium";

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await expectVisible(page, ".brand-lockup__logo");
  await expectVisible(page, ".search-home__copy h1");
  await expectVisible(page, "#query");
  await page.fill("#query", "Pardo 43");
  await page.click('#search-form button[type="submit"]');
  await page.waitForURL(/\/search\?q=Pardo\+43|\/search\?q=Pardo%2043/);
  await expectVisible(page, ".results-shell");
  await expectVisible(page, ".result-card");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 1000 }, isMobile: true });
  await mobile.goto(baseUrl, { waitUntil: "networkidle" });
  await expectVisible(mobile, ".brand-lockup__logo");
  await expectVisible(mobile, ".search-home__copy h1");
  await expectVisible(mobile, "#query");
  await mobile.fill("#query", "Axopar 37");
  await mobile.click('#search-form button[type="submit"]');
  await mobile.waitForURL(/\/search\?q=Axopar\+37|\/search\?q=Axopar%2037/);
  await expectVisible(mobile, ".results-shell");

  console.log("UI smoke checks passed");
} finally {
  await browser.close();
}

async function expectVisible(page, selector) {
  await page.locator(selector).first().waitFor({ state: "visible", timeout: 10_000 });
}
