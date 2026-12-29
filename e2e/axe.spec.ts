import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Accessibility scan (axe), copied from Free For Charity's site template.
 *
 * Every page below must have zero NEW axe-core violations at the "serious"
 * or "critical" level. Lower-severity findings are out of scope: this check
 * exists to stop new problems reaching the live site, not to score it.
 *
 * Problems already on the live site when the scan was added are listed in
 * BASELINE_ALLOWLIST, so they don't block unrelated changes. Fix them in
 * their own pull request, then remove the rule id from the list.
 */

// Rule ids failing on main today, which this check does not block yet.
const BASELINE_ALLOWLIST = new Set<string>([]);

// Every real page of the site. Moved pages and short links are left out:
// they redirect straight away to a page that is already on this list.
const PAGES = [
  "/",
  "/donate",
  "/get-involved",
  "/crazy-socks",
  "/aid",
  "/about-us",
  "/camp",
  "/contact",
  "/financials",
  "/media",
  "/privacy",
  "/volunteer-agreement",
];

for (const path of PAGES) {
  test(`no new serious or critical accessibility problems on ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    // Don't wait for "networkidle": analytics and the donation and form
    // embeds keep the network busy. The site footer is the last part of
    // every page, so once it shows the page is ready to scan.
    await page.waitForLoadState("domcontentloaded");
    await page.locator("footer").last().waitFor({ state: "visible" });

    const results = await new AxeBuilder({ page })
      .include("body")
      // Embedded forms (Zeffy, monday.com, Give Lively) and videos belong to
      // those services and we can't fix their markup, so only our own page
      // is scanned.
      .exclude("iframe")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const blocking = results.violations.filter(
      (v) =>
        (v.impact === "serious" || v.impact === "critical") &&
        !BASELINE_ALLOWLIST.has(v.id),
    );

    if (blocking.length > 0) {
      const summary = blocking
        .map(
          (v) =>
            `  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node${v.nodes.length === 1 ? "" : "s"})`,
        )
        .join("\n");
      console.error(`Blocking accessibility problems on ${path}:\n${summary}`);
    }

    expect(blocking).toEqual([]);
  });
}
