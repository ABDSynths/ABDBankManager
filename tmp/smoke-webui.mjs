import { chromium } from "playwright";
const BASE = "http://localhost:1420";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const consoleErrors = [];
const pageErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => pageErrors.push(err.message));
await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });
const title = await page.title().catch(() => null);
const versionBadge = await page
  .locator("#version")
  .first()
  .textContent()
  .catch(() => null);
const headerH1 = await page
  .locator("header h1")
  .first()
  .textContent()
  .catch(() => null);
const navListCount = await page.locator("#nav-list").count();
const globalSearchCount = await page.locator("#global-search").count();
const midiStatusCount = await page.locator("#midi-status").count();
const hostDiagCount = await page.locator("#host-diag").count();
const importBridge = await page.evaluate(async () => {
  try {
    const m = await import("./src/bridge/bridgeManager.js");
    return { ok: true, bridgeType: m?.bridge?.type };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});
const result = {
  ok: consoleErrors.length === 0 && pageErrors.length === 0,
  title,
  versionBadge,
  headerH1,
  navListCount,
  globalSearchCount,
  midiStatusCount,
  hostDiagCount,
  importBridge,
  consoleErrorCount: consoleErrors.length,
  pageErrorCount: pageErrors.length,
  consoleErrors: consoleErrors.slice(0, 20),
  pageErrors: pageErrors.slice(0, 20),
};
await browser.close();
process.stdout.write(JSON.stringify(result, null, 2) + "\n");
process.exit(result.ok ? 0 : 2);
