import { desktopReview } from "./desktopReview";
import { expect, type Page } from "@playwright/test";
import { continueToChapter5Room, followStoryPages } from "./chapter5Rooms";
import { journeyActions } from "./journeyActions";
import { choice } from "./saveFixtures";

// Walk the quiet route with the party and inventory carried over from the Relay.
// No save imports, reloads, altered rolls or assumptions about the current level.
export async function journey5(page: Page) {
  await followStoryPages(page);
  const { button, tick, grow, fight } = journeyActions(page);
  const action = (id: string) => choice(page, "ch5-" + id);
  const take = async (...ids: string[]) => {
    for (const id of ids) {
      await grow();
      await action(id).click();
      await tick();
      const loot = button(/^Loot found/);
      if (await loot.isVisible()) await loot.click();
    }
  };
  const finishPages = () => expect(page.getByTestId("ch5-next").and(page.locator(":enabled"))).toBeHidden();
  const back = async () => {
    await finishPages();
    if (await action("hub-wait").isVisible()) await take("hub-wait");
    await page.keyboard.press("Escape");
  };
  const go = async (...rooms: string[]) => {
    for (const room of rooms) {
      await finishPages();
      if (await action("hub-wait").isVisible()) await back();
      await page.locator(`[data-ch5-map-node="${room}"]`).click();
      await continueToChapter5Room(page, room);
      await finishPages();
      await tick();
      const loot = button(/^Loot found/);
      if (await loot.isVisible()) await loot.click();
    }
  };
  const inspect = async () => {
    if (!await page.locator("[data-scene-id]").isVisible()) await button("Inspect").click();
  };

  await tick();
  await grow();
  await page.getByTestId("open-adventure-menu").click();
  await button("Companion").click();
  await page.getByLabel("Companion battle order").getByRole("button",{name:/^Defend/}).click();
  await button("Close Adventure Menu").click();
  await take("follow-bearings", "hero-watch", "cross-ridge", "scout-water", "recover");
  await back();
  await go("ridge", "runoff", "culvert");
  await inspect();
  await take("open-culvert-grate", "enter-culvert");
  await go("landing");
  await back();
  await go("hub", "ledger");
  await desktopReview(page,"briarhold");
  await inspect();
  await take("resolve-ledger", "secure-ledger", "approach-writing-desk", "free-clerk",
    "take-ledger", "take-instruction", "read-chart");
  await back();
  await go("hub", "workshop");
  await inspect();
  await take("resolve-workshop", "take-shim", "disable-workshop", "take-seals");
  await back();
  await go("hub", "ledger");
  await inspect();
  await take("open-drawer");
  await back();
  await go("hub", "workshop", "signalLanding");
  await inspect();
  await take("climb-signal-ladder", "fight-signal-officer");
  await fight();
  await go("lanterns");
  await inspect();
  for (const [i, color] of ["red", "amber", "blue"].entries()) {
    await page.getByLabel(["Left", "Center", "Right"][i] + " lantern pane").selectOption(color);
  }
  await take("transmit", "descend-signal-ladder");
  await go("signalLanding");
  await inspect();
  await take("uncover-gold", "restore-gold");
  await back();
  await go("door");
  await inspect();
  await take("unlock-door");
  await back();
  await go("grille");
  await take("recognize-lio");
  await go("crown");
  await inspect();
  await take("answer-bracken", "fight-bracken");
  // Restore Guard to protect Rowan. Use carried supplies if recovery is
  // cooling down, then break the Sentry's support before facing Bracken.
  const battle = page.getByRole("dialog", { name: /Battle/ });
  const hp = async (label: string) => Number((await battle.getByText(label, { exact: true })
    .locator("..").innerText()).match(/(\d+)\/\d+/)![1]);
  for (let turn = 0; turn < 50; turn++) {
    await page.clock.runFor(2000);
    if (await button("Claim Victory").isVisible()) {
      await button("Claim Victory").click();
      await tick();
      break;
    }
    await expect(button(/You Died/)).toHaveCount(0);
    const recovery = page.getByRole("button", { name: /^(Roadwarden's Resolve|Rootbread Respite)/, disabled: false }).first();
    if (await recovery.isVisible()) {
      await recovery.click();
      continue;
    }
    const hero = await hp("Hero HP");
    const recipient = hero <= 20 ? /^Use on / : hero >= 30 && !await hp("Companion HP") ? /^Give to Rowan/ : null;
    if (recipient) {
      if (await button("Items").isVisible()) await button("Items").click();
      const heal = battle.getByText(/^(Healing Fizzpop|Fizzberry Handpie|Silver Fizzpop)\s*×/).locator("..")
        .getByRole("button", { name: recipient, disabled: false }).first();
      if (await heal.isVisible()) {
        await heal.click();
        continue;
      }
    }
    const sentry = button(/Thornroot Sentry/);
    if (await sentry.isEnabled()) await sentry.click();
    const hammer = button(/^Pebbleknock Slam/);
    if (/anticipated/i.test(await hammer.innerText())) await button(/^Strike/).click();
    else await hammer.click();
  }
  // XP is earned now. No level-up choice should interrupt the reunion.
  const levelUp = button("Confirm growth");
  await page.clock.runFor(5000);
  for (let step = 0; step < 3; step++) {
    await expect(levelUp).not.toBeVisible();
    await action("rescue-step").click();
    await tick();
  }
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Still you");
  await expect(levelUp).not.toBeVisible();
  await action("continue-rescue").click();
  await page.clock.runFor(4800);
  await page.clock.runFor(3200);
  await page.addLocatorHandler(levelUp, grow);
  await button("Move left").click();
  await page.removeLocatorHandler(levelUp);
  await go("crown");
  await inspect();
  await take("take-docket", "take-bracken-loot");
  await go("r06", "escapeDoor", "cells");
  await inspect();
  await take("open-cells");
  if (await action("free-porter").isVisible()) await take("free-porter");
  await take("free-warden");
  await back();
  await go("crown", "grille", "door", "hub", "workshop");
  await inspect();
  await finishPages();
  if (await action("workshop-surrender").isVisible()) await take("workshop-surrender");
  await take("free-workshop-porter");
  await back();
  await go("hub", "landing", "gathering");
  await inspect();
  await take("hear-examiner", "reunite-siblings", "pack-supplies", "rest-party", "depart");
  await back();
  await go("returnRidge", "woodsman");
  await take("hear-woodsman");
  await go("fork");
  await take("safe-detour");
  await go("highTrailStoneGap", "highTrailClimb", "highTrailSwitchback", "highTrailUpperTurn", "highTrailShoulder");
  await take("rest-high-trail");
  await go("highTrailEastBend", "highTrailLowerTurn", "highTrailDescent", "highTrailFernTurn", "longTrail", "eastRoad");
  await take("return-talk");
  await go("townGate");
  await back();
  await go("square");
  await take("homecoming", "head-to-watchhouse");
  await inspect();
  await take("read-case", "close-chapter");
  await expect(page.getByTestId("ch5-feedback")).toContainText("So are we.");
  await expect(page.getByTestId("ch5-complete")).toBeVisible();
  await expect(page.getByText("Lio Is Home", { exact: true }).first()).toBeVisible();
}
