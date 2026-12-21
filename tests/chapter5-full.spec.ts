import { expect, test, type Page } from "@playwright/test";
import { followStoryPages } from "./helpers/chapter5Rooms";
test.beforeEach(async ({page}) => followStoryPages(page));
import { readFileSync } from "node:fs";
import { buildChapter5SaveState, type Chapter5SaveState } from "../src/game/chapter5Runtime";
import { CHAPTER_5_EVIDENCE_ITEMS } from "../src/game/chapter5Progress";
import { parseDiskSaveText, STORAGE_KEY } from "../src/game/save";
import type { SavePayload } from "../src/game/types";
import { choice } from "./helpers/saveFixtures";
import { continueToChapter5Room } from "./helpers/chapter5Rooms";

const fixture = () => parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
const a = (page: Page, id: string) => choice(page, `ch5-${id}`);
const saved = (page: Page): Promise<SavePayload> => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
async function load(page: Page, payload: SavePayload) {
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "chapter5-full.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
}
async function reload(page: Page) { await page.reload(); await page.getByRole("button", { name: "Continue Checkpoint" }).click(); }
async function go(page: Page, ...nodes: string[]) {
  for (const node of nodes) {
    if (await a(page, "hub-wait").isVisible()) await back(page);
    await page.locator(`[data-ch5-map-node="${node}"]`).click();
    await continueToChapter5Room(page, node);
    await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", node);
  }
}
async function inspect(page: Page) {
  if (!await page.locator("[data-scene-id]").isVisible()) await page.getByRole("button", { name: "Inspect", exact: true }).click();
}
async function back(page: Page) {
  if (await a(page, "hub-wait").isVisible()) await a(page, "hub-wait").click();
  await page.keyboard.press("Escape");
}
async function collectEvidence(page: Page, action: string, name: string) {
  await a(page, action).click();
  const banner = page.getByRole("button", { name: new RegExp(`Loot found.*${name}.*\\+1`) });
  await expect(banner).toBeVisible();
  await banner.click();
}
async function win(page: Page, ordinary = false, beforeClaim?: () => Promise<void>) {
  for (let turn = 0; turn < 32; turn++) {
    const claim = page.getByRole("button", { name: "Claim Victory", exact: true });
    const attack = page.getByRole("button", { name: ordinary ? /^Pebbleknock Slam/ : /^Strike/ });
    await expect.poll(async () => await claim.isVisible() || await attack.isEnabled()).toBe(true);
    if (await claim.isVisible()) { await beforeClaim?.(); await claim.click(); return; }
    const resolve = page.getByRole("button", { name: /^Roadwarden's Resolve/ });
    if (ordinary && await resolve.isEnabled()) await resolve.click();
    else if (ordinary && await attack.filter({ hasText: "Anticipated" }).isVisible())
      await page.getByRole("button", { name: /^Strike/ }).click();
    else await attack.click();
  }
  throw new Error("Battle did not reach victory.");
}
function rescued(): Chapter5SaveState {
  return { ...buildChapter5SaveState(), started: true, node: "carriage", view: "carriage", lioSeen: true,
    brackenDefeated: true, carriageStage: "rescued", milestoneAwarded: true,
    briarhold: { ...buildChapter5SaveState().briarhold, entry: "culvert", innerDoorOpened: true } };
}
function gathered(): Chapter5SaveState {
  return { ...rescued(), node: "gathering", view: "gathering", ledgerResolved: true, clerkFreed: true,
    workshopResolved: true, workshopResolution: "surrendered", cellsOpened: true, porterFreed: true, wardenFreed: true,
    evidence: ["transfer-ledger", "genuine-office-instruction", "false-seals", "examiner-transfer-record"], examinerLeadLearned: true, siblingsReunited: true };
}
async function finishCleanup(page: Page, expectGrowth = false) {
  await expect(page.getByRole("dialog", { name: "Level Up!" })).toHaveCount(0);
  await a(page, "continue-rescue").click();
  if (expectGrowth) {
    await page.getByRole("dialog", { name: "Level Up!" }).getByRole("button", { name: /Fortitude/ }).click();
    await page.getByRole("button", { name: "Confirm growth" }).click();
    expect((await saved(page)).player).toMatchObject({ level: 5, xp: 33 });
  }
  await expect(page.getByTestId("ch5-feedback")).toHaveCount(0);
  await page.getByRole("button", { name: "Move left", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "r05");
  await go(page, "crown"); await inspect(page);
  await expect(page.getByTestId("ch5-map-location")).toHaveText("Bracken’s route table");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Beneath it, his sabre catches the lamplight");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("streak of blood");
  await a(page, "take-docket").click();
  await a(page, "take-bracken-loot").click();
  await page.locator('[data-ch5-map-node="r06"]').click();
  await page.locator('[data-ch5-map-node="escapeDoor"]').click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("A streak of blood marks the latch");
  await go(page, "cells"); await inspect(page);
  await a(page, "open-cells").click();
  if (await a(page, "free-porter").isVisible()) await a(page, "free-porter").click();
  await a(page, "free-warden").click();
  await back(page); await go(page, "crown", "grille", "door", "hub", "ledger"); await inspect(page);
  const finishPages = () => expect(page.getByTestId("ch5-next").and(page.locator(":enabled"))).toBeHidden();
  // isVisible() alone does not advance a paged scene before testing optional choices.
  for (const id of ["officer-surrender", "free-clerk", "take-ledger", "take-instruction"]) {
    await finishPages();
    if (await a(page, id).isVisible()) await a(page, id).click();
  }
  await back(page); await go(page, "hub");
  await expect(page.locator('[data-scene-id="ch5-briarhold-hub"]')).toHaveCount(0);
  await go(page, "workshop"); await inspect(page);
  await finishPages();
  if (await a(page, "workshop-surrender").isVisible()) await a(page, "workshop-surrender").click();
  if (!(await saved(page)).chapter5.porterFreed) await a(page, "free-workshop-porter").click();
  await finishPages();
  if (await a(page, "take-seals").isVisible()) await a(page, "take-seals").click();
  await back(page); await go(page, "hub", "landing", "gathering"); await inspect(page);
  await expect(a(page, "depart")).toBeDisabled();
  await a(page, "hear-examiner").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("Celia Venn");
  await expect(a(page, "depart")).toBeDisabled();
  await a(page, "reunite-siblings").click(); await a(page, "pack-supplies").click();
  await expect(a(page, "depart")).toBeDisabled();
  await a(page, "rest-party").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "service-court-rest");
}
async function walkToFork(page: Page, alreadyDeparted = false) {
  if (!alreadyDeparted) await a(page, "depart").click();
  const map = page.getByTestId("ch5-painted-map");
  await expect(map).toHaveAttribute("data-map-id", "rainrootWest");
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /rainroot-west-ridge-v01/);
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "dawn-departure");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("You count the party before descending");
  await back(page); await go(page, "returnRidge", "woodsman");
  await expect(a(page, "hear-woodsman")).toBeVisible();
  await a(page, "hear-woodsman").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("two adult tuskers");
  await go(page, "fork");
  await expect(map).toHaveAttribute("data-map-id", "rainrootEast");
  await expect(map).toHaveAttribute("data-map-position", "fork");
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /rainroot-east-crossing-v02/);
}
async function walkHighTrail(page: Page, camp: () => Promise<void>) {
  const map = page.getByTestId("ch5-painted-map");
  await expect(map).toHaveAttribute("data-map-id", "rainrootHighTrail");
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /rainroot-high-trail-v02/);
  await expect(page.locator('[data-ch5-map-node="longTrail"]')).toBeDisabled();
  for (const stop of ["highTrailStoneGap", "highTrailClimb", "highTrailSwitchback", "highTrailUpperTurn", "highTrailShoulder",
    "highTrailEastBend", "highTrailLowerTurn", "highTrailDescent", "highTrailFernTurn"]) {
    await page.locator(`[data-ch5-map-node="${stop}"]`).click();
    await expect(map).toHaveAttribute("data-map-position", stop);
    if (stop === "highTrailStoneGap") {
      await expect(page.getByTestId("ch5-map-location")).toHaveText("Silverleaf fern bank");
      await expect(page.getByTestId("ch5-feedback")).toContainText("We steeped it in Fizzpop");
      await expect(page.getByTestId("ch5-feedback")).toContainText("Ada Willowmarket will want to know");
      const loot = page.getByRole("button", { name: /Loot found.*Silverleaf.*\+3/ });
      await expect(loot).toBeVisible();
      await loot.click();
      expect((await saved(page)).player.inventory.silverleaf).toBe(3);
    }
    if (stop === "highTrailShoulder") await camp();
  }
  await go(page, "longTrail");
  await expect(page.getByTestId("ch5-map-location")).toHaveText("Bridge descent");
}
async function brewWithHesta(page: Page, recipe: "upgrade" | "direct") {
  await a(page, "craft-with-hesta").click();
  const modal = page.getByRole("dialog", { name: "Craft with Hesta" });
  await modal.locator(`[data-recipe-choice="${recipe}"]`).click();
  const card = modal.locator(`[data-recipe-id="${recipe}"]`);
  await expect(card).toContainText("100% chance");
  await page.screenshot({path:test.info().outputPath("hesta-" + recipe + ".png")});
  await expect(card).toContainText("Hesta makes sure your first brew works.");
  await expect(card).toContainText(/Silverleaf · \d+ held \/ 1 needed/);
  await card.getByRole("button", { name: /Brew Silver Fizzpop|Upgrade Healing Fizzpop/ }).click();
  await expect(card).not.toContainText("Hesta makes sure your first brew works.");
  await expect(modal.getByRole("status")).toContainText("You bottle one Silver Fizzpop");
  await expect(modal.getByRole("status")).toContainText("from Hesta");
  await modal.getByRole("button", { name: "Close", exact: true }).click();
}
async function finishTown(page: Page) {
  await expect(a(page, "return-talk")).toBeVisible(); await a(page, "return-talk").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("washed-out crossing became a minor delay");
  await go(page, "townGate");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-id", "bramblecrossReturn");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "townGate");
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /bramblecross-town-map-v02/);
  await back(page); await go(page, "square");
  expect((await saved(page)).flags.chapterFiveClear).toBe(false);
  await a(page, "homecoming").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "bramblecross-welcome");
  await expect(page.getByTestId("ch5-feedback")).toContainText("Hollis catches him by both shoulders");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Chairs and cups have appeared");
  await expect(a(page, "review-homecoming")).toHaveCount(0);
  await expect(a(page, "sell-tusker-bristles")).toHaveCount(0);
  const bristles = await saved(page);
  await page.getByRole("button", {name:"Visit Bramblecross Smithy"}).click();
  const forge = page.getByTestId("shop-modal");
  await forge.getByRole("tab", {name:"Enhance"}).click();
  await expect(forge.getByRole("tabpanel", {name:"Enhance"})).toBeVisible();
  await forge.getByRole("button", {name:"Close",exact:true}).click();
  expect((await saved(page)).player.equipmentCrafting.learned).toContain("rootbound_grip");
  if (bristles.player.inventory.tusker_bristles) {
    await page.getByRole("button", { name: "Visit Willow Market" }).click();
    const market = page.getByTestId("shop-modal");
    await expect(market).toHaveAttribute("data-shop-mode", "market");
    await market.getByRole("tab", { name: "Sell" }).click();
    await market.locator('[data-shop-sell-item="tusker_bristles"]').click();
    await market.getByRole("button", { name: /Sell.*4g/ }).click();
    expect((await saved(page)).player).toMatchObject({ gold: bristles.player.gold + 4, inventory: { tusker_bristles: 0 } });
    await expect(market.locator('[data-shop-sell-item="tusker_bristles"]')).toHaveCount(0);
    await market.getByRole("button", { name: "Close", exact: true }).click();
    await reload(page);
    expect((await saved(page)).player).toMatchObject({ gold: bristles.player.gold + 4, inventory: { tusker_bristles: 0 } });
  }
  expect((await saved(page)).flags.briarCrownFactionRevealed).toBe(false);
  await a(page, "head-to-watchhouse").click(); await inspect(page);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "watchhouse");
  await expect(a(page, "close-chapter")).toHaveCount(0);
  await a(page, "read-case").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "private-case-reading");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("src", /private-case-reading-v04/);
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Quill finishes recording the witnesses' names");
  await expect(a(page, "review-case")).toHaveCount(0);
  expect((await saved(page)).flags.chapterFiveClear).toBe(false);
  await reload(page);
  await a(page, "close-chapter").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("He is still out there.");
  await expect(page.getByTestId("ch5-feedback")).toContainText("So are we.");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("The witness accounts are copied and signed");
  await expect(page.getByTestId("ch5-complete")).toBeVisible();
  await expect(a(page, "review-ending")).toHaveCount(0);
  const done = await saved(page);
  expect(done).toMatchObject({ region: "bramblecross", position: { x: 6, y: 8 }, chapterId: 5,
    flags: { chapterFiveClear: true, lioRescued: true, brackenEscaped: true, briarCrownFactionRevealed: true } });
  for (const item of Object.values(CHAPTER_5_EVIDENCE_ITEMS)) expect(done.player.inventory[item]).toBe(1);
  await reload(page);
  await expect(page.getByTestId("ch5-complete")).toBeVisible();
  await a(page, "review-case").click();
  await expect(a(page, "review-case")).toHaveCount(0);
  await a(page, "review-ending").click();
  expect((await saved(page)).player).toEqual(done.player);
  return done;
}

test("full chapter from the title: ordinary quiet puzzle route, rescue, safe return, and private ending", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => { Math.random = () => .5; });
  await page.goto("/?tools=1"); await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button", { name: "Companion", exact: true }).click();
  await page.getByLabel("Companion battle order").getByRole("button",{name:/^Defend/}).click();
  await page.getByRole("button", { name: "Close Adventure Menu", exact: true }).click();
  await a(page, "follow-bearings").click();
  await a(page, "hero-watch").click();
  await a(page, "cross-ridge").click(); await a(page, "recover").click(); await back(page);
  await go(page, "ridge", "runoff", "culvert"); await inspect(page);
  await a(page, "open-culvert-grate").click(); await a(page, "enter-culvert").click();
  await go(page, "landing");
  await back(page); await go(page, "hub", "ledger"); await inspect(page);
  await a(page, "resolve-ledger").click();
  await page.evaluate(() => { Math.random = () => .99; }); // Exercise the successful quiet check with the actual fixture bonus.
  await a(page, "secure-ledger").click();
  await a(page, "approach-writing-desk").click();
  await page.evaluate(() => { Math.random = () => .5; });
  await a(page, "free-clerk").click();
  await collectEvidence(page, "take-ledger", "Briarhold Transfer Ledger");
  await collectEvidence(page, "take-instruction", "Briarhold Office Instruction");
  await a(page, "read-chart").click();
  await back(page); await go(page, "hub", "workshop"); await inspect(page);
  await a(page, "resolve-workshop").click(); await a(page, "take-shim").click(); await a(page, "disable-workshop").click();
  await collectEvidence(page, "take-seals", "Briarhold Seal Evidence");
  await back(page); await go(page, "hub", "ledger"); await inspect(page); await a(page, "open-drawer").click();
  await back(page); await go(page, "hub", "workshop", "signalLanding"); await inspect(page);
  await a(page, "climb-signal-ladder").click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "s02");
  await a(page, "fight-signal-officer").click();
  const slam = page.getByRole("button", { name: /^Pebbleknock Slam/ });
  await slam.click();
  const claimOfficer = page.getByRole("button", { name: "Claim Victory", exact: true });
  await expect.poll(async () => await claimOfficer.isVisible() || await slam.isEnabled()).toBe(true);
  if (!await claimOfficer.isVisible()) await slam.click();
  await claimOfficer.click();
  expect((await saved(page)).chapter5?.briarhold.alert).toBe("quiet");
  await go(page, "lanterns"); await inspect(page);
  for (const [i, pane] of ["red", "amber", "blue"].entries()) await page.getByLabel(`${["Left", "Center", "Right"][i]} lantern pane`).selectOption(pane);
  await a(page, "transmit").click(); await a(page, "descend-signal-ladder").click();
  await go(page, "signalLanding"); await inspect(page); await a(page, "uncover-gold").click(); await a(page, "restore-gold").click();
  await back(page); await go(page, "door"); await inspect(page); await a(page, "unlock-door").click();
  await back(page); await go(page, "grille"); await a(page, "recognize-lio").click(); await go(page, "crown"); await inspect(page);
  await a(page, "answer-bracken").click(); await a(page, "fight-bracken").click(); await win(page, true);
  for (let i = 0; i < 3; i++) await a(page, "rescue-step").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Still you");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Mara stays beside Lio after the restraint has opened");
  await finishCleanup(page, true);
  await reload(page); await expect(a(page, "pack-supplies")).toHaveCount(0);
  await walkToFork(page); await a(page, "safe-detour").click();
  const trailMap = page.getByTestId("ch5-painted-map");
  await walkHighTrail(page, async () => {
    const harvested = await saved(page);
    await a(page, "rest-high-trail").click();
    expect((await saved(page)).chapter5?.highTrailRested).toBe(true);
    await reload(page);
    await expect(a(page, "rest-high-trail")).toHaveCount(0);
    await brewWithHesta(page, "upgrade");
    expect((await saved(page)).player.inventory).toMatchObject({
      silverleaf: 2, healing_fizzpop: harvested.player.inventory.healing_fizzpop - 1, silver_fizzpop: 1,
    });
  });
  await go(page, "eastRoad");
  await expect(trailMap).toHaveAttribute("data-map-id", "rainrootEast");
  await expect(a(page, "craft-with-hesta")).toHaveCount(0);
  const done = await finishTown(page);
  expect(done.chapter5).toMatchObject({ returnRoute: "safe-detour", tuskersDefeated: false, workshopResolution: "surrendered" });
  expect(done.player.xp).toBe(33);
  await page.screenshot({ path: "test-results/ch5-full-ending-desktop.png", fullPage: true });
});

test("a legacy carriage checkpoint with skipped wings finishes all cleanup without another mandatory fight", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { Math.random = () => .5; });
  const p = fixture(); p.chapter5 = rescued(); p.player.level = 5;
  Object.assign(p.player.inventory, { moonmint: 1, bubblecap: 1 });
  // Simulate the saved format before the full-chapter fields existed.
  for (const key of ["workshopResolution", "evidence", "cellsOpened", "porterFreed", "wardenFreed", "departed", "caseWallComplete"]) delete p.chapter5[key];
  p.companion = { ...p.companion, recruited: false, hp: 0, id: null };
  await load(page, p);
  await back(page); await go(page, "crown", "grille", "door", "hub", "landing", "gathering"); await inspect(page);
  await expect(a(page, "depart")).toBeDisabled(); await expect(a(page, "hear-examiner")).toBeDisabled();
  await back(page); await go(page, "landing", "hub", "door", "grille", "crown", "carriage"); await inspect(page);
  await finishCleanup(page);
  await page.screenshot({ path: "test-results/ch5-full-court-phone.png", fullPage: true });
  const before = await saved(page);
  expect(before.chapter5).toMatchObject({ ledgerResolved: true, workshopResolution: "surrendered", postRescueRested: true, checks: {} });
  expect(before.player.hp).toBe(before.player.maxHp);
  expect(before.companion.hp).toBe(0); // No traveling companion was recruited in this legacy slot.
  expect(before.player.gold).toBe(p.player.gold + 12);
  await walkToFork(page);
  await a(page, "choose-hollow").click(); await inspect(page); await back(page); await go(page, "fork"); await inspect(page);
  await a(page, "safe-detour").click(); await walkHighTrail(page, () => brewWithHesta(page, "direct"));
  await go(page, "eastRoad");
  expect((await saved(page)).player.inventory).toMatchObject({
    moonmint: 0, bubblecap: 0, silverleaf: 2, healing_fizzpop: before.player.inventory.healing_fizzpop, silver_fizzpop: 1,
  });
  const done = await finishTown(page);
  expect(done.player.hp).toBe(before.player.hp); // The safe return preserves the court recovery.
  expect(done.chapter5.tuskersDefeated).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/ch5-full-ending-phone.png", fullPage: true });
});

test("legacy post-rescue loot and court recovery persist together on phone without equipping or repeating", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const p = fixture();
  p.chapter5 = { ...gathered(), node: "crown", view: "crown" };
  delete p.chapter5.brackenLootClaimed; delete p.chapter5.postRescueRested;
  p.player.hp = 3; p.companion.hp = 0;
  await load(page, p);
  await a(page, "take-bracken-loot").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("Bracken's Sabre is yours");
  const looted = await saved(page);
  expect(looted.player.inventory.brackens_sabre).toBe(1);
  expect(looted.player.equipment).toEqual(p.player.equipment);
  expect(looted.player.hp).toBe(3);
  await reload(page); await expect(a(page, "take-bracken-loot")).toHaveCount(0);
  await back(page); await go(page, "grille", "door", "hub", "landing", "gathering"); await inspect(page);
  await expect(a(page, "depart")).toBeDisabled();
  await a(page, "rest-party").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("every prisoner accounted for");
  const rested = await saved(page);
  expect(rested).toMatchObject({ chapter5: { brackenLootClaimed: true, postRescueRested: true } });
  expect(rested.player.hp).toBe(rested.player.maxHp);
  expect(rested.companion.hp).toBe(rested.companion.maxHp);
  expect(rested.player.inventory).toEqual(looted.player.inventory);
  await reload(page);
  await expect(a(page, "rest-party")).toHaveCount(0);
  await expect(a(page, "depart")).toBeEnabled();
  const reloaded = await saved(page);
  expect(reloaded.player).toEqual(rested.player);
  expect(reloaded.companion).toEqual(rested.companion);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the woodsman dialogue scrolls clear of the mobile status bar", async ({ page }) => {
  const p = parseDiskSaveText(readFileSync("public/saves/chapter-5-way-home-playtest.json", "utf8")).payload;
  p.chapter5 = { ...p.chapter5!, node: "woodsman", view: "woodsman", feedback: "" };
  await page.setViewportSize({ width: 768, height: 620 });
  await load(page, p);
  const dialogue = page.getByRole("dialog", { name: /woodsman/i });
  const bar = page.getByLabel("Adventure status and menu");
  await expect(a(page, "hear-woodsman")).toBeVisible();
  for (const width of [768, 390, 1023]) {
    await page.setViewportSize({ width, height: 620 });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(async () => {
      const [sceneBounds, barBounds] = await Promise.all([dialogue.boundingBox(), bar.boundingBox()]);
      return !!sceneBounds && !!barBounds && sceneBounds.y + sceneBounds.height <= barBounds.y;
    }).toBe(true);
  }
  await a(page, "hear-woodsman").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("two adult tuskers");
});

test("a saved high-trail arrival can recover Silverleaf and backtrack to camp to brew", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .05; });
  const p = parseDiskSaveText(readFileSync("public/saves/chapter-5-way-home-playtest.json", "utf8")).payload;
  p.chapter5 = { ...p.chapter5!, node: "eastRoad", view: null, woodsmanHeard: true, returnRoute: "safe-detour",
    returnConversationHeard: true };
  await load(page, p);
  await a(page, "recover-silverleaf").click();
  const loot = page.getByRole("button", { name: /Loot found.*Silverleaf.*\+3/ });
  await expect(loot).toBeVisible();
  await expect(loot.getByRole("img")).toHaveAttribute("src", /silverleaf-icon-v01/);
  await loot.click();
  await expect(a(page, "recover-silverleaf")).toHaveCount(0);
  await expect(a(page, "craft-with-hesta")).toHaveCount(0);
  await go(page, "longTrail");
  for (const stop of ["highTrailFernTurn", "highTrailDescent", "highTrailLowerTurn", "highTrailEastBend", "highTrailShoulder"])
    await page.locator(`[data-ch5-map-node="${stop}"]`).click();
  await brewWithHesta(page, "direct");
  expect((await saved(page)).player.inventory).toMatchObject({ silverleaf: 2, silver_fizzpop: 1 });
  await expect(page.getByTestId("ch5-feedback")).toContainText("short of the target");
  await reload(page);
  await expect(a(page, "recover-silverleaf")).toHaveCount(0);
  await expect(loot).toHaveCount(0);
  expect((await saved(page)).player.inventory.silver_fizzpop).toBe(1);
});

test("optional tuskers use ordinary combat and can be followed by a reverse high-trail harvest", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 430, height: 932 });
  await page.addInitScript(() => { Math.random = () => .5; });
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles("public/saves/chapter-5-way-home-playtest.json");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "dawn");
  const loaded = await saved(page);
  expect(loaded.chapter5).toMatchObject({ brackenDefeated: true, carriageStage: "rescued", clerkFreed: true,
    porterFreed: true, wardenFreed: true, postRescueRested: true, returnRoute: null });
  await walkToFork(page, true); await a(page, "choose-hollow").click(); await inspect(page);
  const before = await saved(page);
  await a(page, "fight-tuskers").click();
  const battle = page.getByRole("dialog", { name: /Battle/ });
  await expect(battle).toContainText("2 of 2 enemies");
  await page.getByText("Recent Events", { exact: true }).click();
  await expect(battle).toContainText("Lio leads Mara and the rescued party behind the fallen trunk");
  await page.screenshot({ path: "test-results/ch5-tuskers-phone.png", fullPage: true });
  await reload(page); await a(page, "resume-battle").click(); await win(page, true, async () => {
    const receipt = page.getByTestId("victory-rewards");
    await expect(receipt).toContainText(/Rainroot Tusker Bristles.*× 1/);
    await expect(receipt).toContainText(before.player.name + " +8 XP");
    await expect(receipt.getByRole("img")).toHaveAttribute("src", /rainroot-tusker-bristles-icon-v01/);
  });
  await expect(page.getByRole("button", { name: /Loot found.*Rainroot Tusker Bristles/ })).toHaveCount(0);
  const won = await saved(page);
  expect(won.player.xp).toBe(before.player.xp + 8);
  expect(won.player.inventory.tusker_bristles).toBe(1);
  expect(won.player.inventory.silverleaf || 0).toBe(0);
  expect(won.chapter5.briarhold.alert).toBe(before.chapter5.briarhold.alert);
  await reload(page); await expect(a(page, "fight-tuskers")).toHaveCount(0);
  await back(page); await go(page, "hollowEdge", "eastRoad");
  await expect(a(page, "recover-silverleaf")).toHaveCount(0);
  await expect(a(page, "craft-with-hesta")).toHaveCount(0);
  await go(page, "longTrail");
  const climbToCamp = ["highTrailFernTurn", "highTrailDescent", "highTrailLowerTurn", "highTrailEastBend", "highTrailShoulder"];
  for (const stop of climbToCamp) await page.locator(`[data-ch5-map-node="${stop}"]`).click();
  await expect(a(page, "rest-high-trail")).toBeVisible();
  await expect(a(page, "craft-with-hesta")).toHaveCount(0);
  const campToFernBank = ["highTrailUpperTurn", "highTrailSwitchback", "highTrailClimb", "highTrailStoneGap"];
  for (const stop of campToFernBank) await page.locator(`[data-ch5-map-node="${stop}"]`).click();
  const loot = page.getByRole("button", { name: /Loot found.*Silverleaf.*\+3/ });
  await expect(loot).toBeVisible();
  await loot.click();
  expect((await saved(page))).toMatchObject({
    chapter5: { returnRoute: "tusker-hollow", silverleafHarvested: true, mapWaypoint: "highTrailStoneGap" },
    player: { inventory: { tusker_bristles: 1, silverleaf: 3 } },
  });
  for (const stop of [...campToFernBank.slice(0, -1).reverse(), "highTrailShoulder"])
    await page.locator(`[data-ch5-map-node="${stop}"]`).click();
  await brewWithHesta(page, "upgrade");
  for (const stop of climbToCamp.slice(0, -1).reverse()) await page.locator(`[data-ch5-map-node="${stop}"]`).click();
  await go(page, "longTrail", "eastRoad"); await inspect(page);
  const done = await finishTown(page);
  expect(done.chapter5).toMatchObject({ returnRoute: "tusker-hollow", tuskersDefeated: true });
  expect(done.player.inventory.tusker_bristles).toBe(0);
  expect(done.player.xp).toBe(won.player.xp);
  expect(done.player.hp).toBeGreaterThan(0);
});

test("Rowan containment and Moss bypass require a conscious companion; open room fights alert the station", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { Math.random = () => .5; });
  const p = fixture();
  p.chapter5 = { ...buildChapter5SaveState(), started: true, node: "workshop", view: "workshop",
    briarhold: { ...buildChapter5SaveState().briarhold, entry: "culvert" } };
  p.companion.hp = 0; await load(page, p);
  await expect(a(page, "contain-dessa")).toHaveCount(0);
  p.companion.hp = p.companion.maxHp; await load(page, p);
  await a(page, "contain-dessa").click();
  expect((await saved(page)).chapter5).toMatchObject({ workshopResolution: "contained", rowanContainmentUsed: true, briarhold: { alert: "quiet" } });
  await reload(page); await expect(a(page, "contain-dessa")).toHaveCount(0);
  p.chapter5 = (await saved(page)).chapter5; p.companion.id = "moss"; p.companion.name = "Moss"; p.companion.style = "mender";
  await load(page, p); await a(page, "moss-feed").click();
  expect((await saved(page)).chapter5).toMatchObject({ mossBypassUsed: true, briarhold: { workshopDisabled: true } });
  for (const room of ["ledger", "workshop"] as const) {
    p.chapter5 = { ...buildChapter5SaveState(), started: true, node: room, view: room,
      briarhold: { ...buildChapter5SaveState().briarhold, entry: "culvert" } };
    p.player.baseStats.Might = 200; p.player.baseStats.Guard = 200;
    await load(page, p); await a(page, room === "ledger" ? "fight-officer" : "fight-workshop").click(); await win(page);
    const s = (await saved(page)).chapter5;
    expect(s.briarhold.alert).toBe("alerted");
    expect(room === "ledger" ? s.ledgerResolved : s.workshopResolution === "fought").toBe(true);
    await reload(page); await expect(a(page, room === "ledger" ? "fight-officer" : "fight-workshop")).toHaveCount(0);
    if (room === "ledger") {
      const narrative = page.getByTestId("ch5-scene-narrative");
      await expect(narrative).toContainText("Mara kneels and finds the retaining pin");
      await expect(narrative).not.toContainText("The officer sits bound beside the tally recess");
      await expect(narrative).not.toContainText("The woman's cuff is tethered");
      await expect(a(page, "free-clerk")).toBeEnabled();
    }
  }
});
