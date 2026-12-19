import { test } from "@playwright/test";
import { journey3 } from "./helpers/journey3";
import { journey4 } from "./helpers/journey4";
import { journey5 } from "./helpers/journey5";

test("carry a Chapter 2 party through Westroot, the Relay and the end of Chapter 5", async ({ page }) => {
  test.setTimeout(360_000);
  page.setDefaultTimeout(10_000);
  await page.clock.install();
  // A deterministic hero-targeting route exercises Rowan's Defend Me order.
  await page.addInitScript(() => { Math.random = () => .62; });
  await page.goto("/?tools=1", {timeout: 60000});
  await page.getByRole("button", {name:"Begin Chapter 3 Playtest"}).click();
  await page.getByRole("button", {name:"Inspect First Westroot Gate"}).waitFor();
  await journey3(page);
  await journey4(page);
  await journey5(page);
});
