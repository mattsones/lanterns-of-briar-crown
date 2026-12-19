import { expect, type Page } from "@playwright/test";
import { CHAPTER_4_CHOICE_IDS as ids } from "../../src/story/chapter4";
import { journeyActions } from "./journeyActions";
import { choice } from "./saveFixtures";

async function fold(page: Page, edge: "left" | "bottom") {
  const handle = choice(page, edge === "left" ? ids.leftEdge : ids.bottomEdge);
  await handle.scrollIntoViewIfNeeded();
  const sheet = await page.getByTestId("folded-map-sheet").boundingBox();
  const box = await handle.boundingBox();
  if (!box || !sheet) throw new Error("Missing Folded Map surface");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  if (edge === "left") await page.mouse.move(sheet.x + sheet.width / 2, y, { steps: 10 });
  else await page.mouse.move(x, sheet.y + sheet.height / 4, { steps: 10 });
  await page.mouse.up();
}

export async function journey4(page: Page) {
  const { act, tick, grow, walk, button } = journeyActions(page);
  const choose = async (...steps: string[]) => {
    for (const step of steps) {
      await tick();
      await grow();
      await choice(page, step).click();
    }
  };
  // Route maps bend, but right follows the painted road after the station.
  const follow = async (target: string) => {
    for (let i = 0; i < 20; i++) {
      await tick();
      await grow();
      if (await choice(page, target).isVisible()) return;
      await walk("r");
    }
    await expect(choice(page, target)).toBeVisible();
  };
  async function prepareParty() {
    await page.clock.runFor(4800);
    await page.clock.runFor(3200);
    // The carried party can earn a level here before the chapter fixture does.
    const levelUp = button("Confirm growth");
    await page.addLocatorHandler(levelUp, grow);
    await page.getByTestId("open-adventure-menu").click();
    await page.removeLocatorHandler(levelUp);
    await act("Companion");
    await page.getByLabel("Companion battle order").selectOption("Defend Me");
    await act("Inventory");
    await expect(page.getByTestId("inventory-item-card").first()).toBeVisible();
    for (const name of ["Warden Chain", "Rootbread Charm", "Old Waykeeper Helm"]) {
      const equip = page.getByTestId("inventory-item-card").filter({hasText:name})
        .getByRole("button", {name:"Equip", exact:true, disabled:false});
      if (await equip.isVisible()) await equip.click();
    }
    for (const target of [/^Give (Healing Fizzpop|Trail Snack|Fizzberry Handpie) to Rowan/, /^Use (Healing Fizzpop|Trail Snack|Fizzberry Handpie) on /]) {
      const dose = page.getByRole("button", { name: target, disabled: false }).first();
      for (let uses = 0; uses < 6 && await dose.isVisible(); uses++) {
        await dose.click();
        await tick();
      }
    }
    await page.getByRole("button", { name: "Close Adventure Menu" }).click();
  }
  const winBattle = async () => {
    for (let turns = 0; turns < 45; turns++) {
      await page.clock.runFor(2000);
      if (await button("Claim Victory").isVisible()) {
        await button("Claim Victory").click();
        await tick();
        break;
      }
      await expect(button(/You Died/)).toHaveCount(0);
      const respite = page.getByRole("button", {name: /^(Rootbread Respite|Roadwarden's Resolve)/, disabled: false}).first();
      if (await respite.isVisible()) await respite.click();
      else {
        const hammer = button(/^Pebbleknock Slam/);
        const opening = page.getByRole("button", {name:/Opening · break Guard now/}).first();
        if (await opening.isVisible()) await opening.click();
        else await (/Anticipated/.test(await hammer.innerText()) ? button(/^Strike/) : hammer).click();
      }
    }
    await act("Continue");
    // Growth waits until the reward banner has cleared.
    await page.clock.runFor(4700);
    await grow();
  };
  await choose(ids.beginChapter, ids.meetGatewright, ids.continueToMap, ids.enterUnderway);
  await prepareParty();
  await act("drdddruurddruuu", "Search the keeper’s table with Mara.");
  await choose(ids.openFoldedMap);
  await fold(page, "left");
  await fold(page, "bottom");
  await choose(ids.traceRoute, ids.continueFromSurvey, ids.approachRootwater);
  await follow(ids.crossRootwater);
  await choose(ids.crossRootwater);
  await follow(ids.faceUnderwayWildlife);
  await choose(ids.faceUnderwayWildlife);
  await winBattle();
  await follow(ids.followMappedRoute);
  await choose(ids.followMappedRoute);
  await follow(ids.takeWaykeeperHelm);
  await choose(ids.takeWaykeeperHelm);
  await follow(ids.faceAmbush);
  await choose(await choice(page, ids.prepareAmbush).isVisible() ? ids.prepareAmbush : ids.faceAmbush);
  await winBattle();
  await prepareParty();
  await follow(ids.beginListeningMile);
  await choose(ids.beginListeningMile, ids.traceSignal);
  await follow(ids.isolateSignal);
  await choose(ids.isolateSignal);
  await follow(ids.finishListeningMile);
  await choose(ids.finishListeningMile, ids.readLioMessage, ids.finishLioMessage);
  await follow(ids.enterRelayPost);
  await choose(ids.enterRelayPost);
  await follow(ids.readRoyalProgress);
  await choose(ids.readRoyalProgress);
  await follow(ids.faceRelayGuard);
  await choose(ids.faceRelayGuard);
  // Stop the repeated Shaken penalty before facing the two armored foes.
  await tick();
  await page.getByRole("button", { name: /Crown Whisperer.*HP/ }).click();
  await winBattle();
  await follow(ids.inspectForgedOrder);
  await choose(ids.inspectForgedOrder);
  await follow(ids.finishChapterFour);
  await choose(ids.finishChapterFour);
  await act("Inspect");
  await choose("ch5-begin");
}
