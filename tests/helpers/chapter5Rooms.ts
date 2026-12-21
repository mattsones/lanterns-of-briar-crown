import type { Page } from "@playwright/test";
import { choice } from "./saveFixtures";

export async function continueToChapter5Room(page: Page, room: string) {
  const map = page.getByTestId("ch5-painted-map");
  if (!await map.isVisible()) return;
  const position = await map.getAttribute("data-map-position");
  const clickRoom = () => page.locator(`[data-ch5-map-node="${room}"]`).click();
  if (room === "workshop" && position === "w00") {
    await page.getByRole("button", { name: "Move down", exact: true }).click();
    const cover = choice(page, "ch5-workshop-cross-to-cover");
    if (await cover.isVisible()) await cover.click();
    else await clickRoom();
  } else if (
    room === "ledger" && position === "l00" ||
    room === "workshop" && position === "w03" ||
    room === "hub" && (position === "h02" || position === "h03") ||
    room === "grille" && position === "r00" ||
    room === "signalLanding" && (position === "s05" || position === "s06") ||
    room === "door" && (position === "guardBay" || position === "guardStair") &&
      !await page.getByRole("dialog", { name: "Challenged at the inner post" }).isVisible()
  ) {
    await clickRoom();
  }
}
// Route tests select story choices. Finish each intervening reading page
// through the live controls before looking for the next action.
export async function followStoryPages(page: Page) {
  const next = page.getByTestId("ch5-next").and(page.locator(":enabled"));
  await page.addLocatorHandler(next, async () => {
    while (await next.isVisible()) await next.click();
  });
}
