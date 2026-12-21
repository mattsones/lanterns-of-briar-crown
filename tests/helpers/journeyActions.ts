import { readScene } from "./readScene";
import { desktopReview } from "./desktopReview";
import { expect, type Page } from "@playwright/test";

export function journeyActions(page: Page) {
  const button = (name: string | RegExp) => page.getByRole("button", { name, exact: true }).first();
  const tick = async () => page.clock.runFor(400);

  // Loot displays for 4.5 seconds, then the level-up animation can start.
  async function settleRewards() {
    await page.clock.runFor(4800);
    await page.clock.runFor(3200);
  }

  async function grow() {
    if (await page.locator('[role="status"].fixed.inset-0').count()) await page.clock.runFor(3500);
    if (await button("Confirm growth").isVisible()) {
      await desktopReview(page,"growth");
      await button(/^Power/).click();
      await button("Confirm growth").click();
      await tick();
    }
  }

  async function walk(path: string) {
    const moves = { l: "Left", r: "Right", u: "Up", d: "Down" };
    for (const key of path) {
      await page.keyboard.press("Arrow" + moves[key as keyof typeof moves]);
    }
  }

  async function act(...steps: (string | RegExp)[]) {
    for (const step of steps) {
      await tick();
      await grow();
      if (typeof step === "string" && /^[udlr]+$/.test(step)) {
        await walk(step);
      } else {
        await readScene(page);
        if (step === "Buy • 15g") await desktopReview(page,"shop");
        await button(step).click();
        if (step === "Continue") await settleRewards();
      }
    }
  }

  async function fight() {
    for (let turn = 0; turn < 50; turn++) {
      await page.clock.runFor(2000);
      if (await button("Claim Victory").isVisible()) {
        await button("Claim Victory").click();
        await desktopReview(page,"satchel");
        await settleRewards();
        await tick();
        await grow();
        return;
      }
      await expect(button(/You Died/)).toHaveCount(0);
      const hammer = button(/^Pebbleknock Slam/);
      await desktopReview(page,"combat");
      if (/anticipated/i.test(await hammer.innerText())) await button(/^Strike/).click();
      else await hammer.click();
    }
    throw new Error("Journey battle exceeded 50 turns");
  }
  return { act, walk, button, tick, grow, fight };
}
