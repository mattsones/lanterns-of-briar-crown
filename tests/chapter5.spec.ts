import { expect, test, type Page } from "@playwright/test";
import { followStoryPages } from "./helpers/chapter5Rooms";
test.beforeEach(async ({page}) => followStoryPages(page));
import { readFileSync } from "node:fs";
import { buildChapter5SaveState, type Chapter5SaveState } from "../src/game/chapter5Runtime";
import { buildBriarholdState, enterBriarhold } from "../src/game/chapter5";
import { parseDiskSaveText, STORAGE_KEY } from "../src/game/save";
import type { SavePayload } from "../src/game/types";
import { choice } from "./helpers/saveFixtures";
import { continueToChapter5Room } from "./helpers/chapter5Rooms";
import { BATTLE_REWARDS } from "../src/data/battleRewards";
import { learnEquipmentRecipe, performSmithyJob, syncGear } from "../src/game/equipmentCrafting";
import { fitFieldGear } from "./helpers/fieldGear";

const fixture = () => parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
const spike = (overrides: Partial<Chapter5SaveState> = {}) => ({ ...buildChapter5SaveState(), started: true,
  node: "hub" as const, view: null, briarhold: enterBriarhold(buildBriarholdState(), "culvert"), ...overrides });
async function load(page: Page, state: Chapter5SaveState, powerful = false) {
  const payload = fixture();
  payload.chapter5 = state;
  payload.flags.chapterFiveStarted = true;
  if (powerful) { payload.player.baseStats.Might = 200; payload.player.baseStats.Guard = 200; }
  await importPayload(page, payload);
}
async function importPayload(page: Page, payload: SavePayload) {
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "chapter5-test.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
}
async function go(page: Page, node: string) {
  if (await choice(page, "ch5-hub-wait").isVisible()) await back(page);
  await page.locator(`[data-ch5-map-node="${node}"]`).click();
  if (node === "door" && await choice(page, "ch5-enter-guard-bay").isVisible()) await choice(page, "ch5-enter-guard-bay").click();
  await continueToChapter5Room(page, node);
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", node);
}
async function inspect(page: Page) {
  if (!await page.locator("[data-scene-id]").isVisible()) await page.getByRole("button", { name: "Inspect", exact: true }).click();
}
async function back(page: Page) {
  if (await choice(page, "ch5-hub-wait").isVisible()) await choice(page, "ch5-hub-wait").click();
  await page.keyboard.press("Escape");
}
async function panes(page: Page, arrangement: string[]) {
  for (let i = 0; i < 3; i++) await page.getByLabel(`${["Left", "Center", "Right"][i]} lantern pane`).selectOption(arrangement[i]);
}
async function saved(page: Page) { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY); }
async function reload(page: Page) {
  await page.reload();
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
}
async function win(page: Page) {
  for (let turn = 0; turn < 20; turn++) {
    const claim = page.getByRole("button", { name: "Claim Victory", exact: true });
    const strike = page.getByRole("button", { name: /^Strike/ });
    await expect.poll(async () => await claim.isVisible() || await strike.isEnabled(), { timeout: 8000 }).toBe(true);
    if (await claim.isVisible()) { await claim.click(); return; }
    await strike.click();
  }
  throw new Error("Confrontation did not reach victory.");
}

test("the guard-bay bend offers a safe peek, then requires an answer in view", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, spike({ mapWaypoint: "guardBend" }));
  await page.getByRole("button", { name: "Move to Inner guard bay", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Around the guard-bay bend" })).toBeVisible();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "inner-guard-bay-peek");
  await expect.poll(() => page.getByTestId("ch5-scene-art").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "guardBend");
  await choice(page, "ch5-back-from-guard-bay").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Quiet");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await choice(page, "ch5-enter-guard-bay").click();
  await reload(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Challenged at the inner post" })).toBeVisible();
  await choice(page, "ch5-bluff-guard-bay").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Suspicious");
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ guardsDistracted: true, innerDoorOpened: false });
  await load(page, spike({ mapWaypoint: "guardBend", briarhold: { ...spike().briarhold, alert: "alerted", investigatorRemoved: "open" } }));
  await page.getByRole("button", { name: "Move to Inner guard bay", exact: true }).click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "inner-guard-bay-peek-one");
  await expect.poll(() => page.getByTestId("ch5-scene-art").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("the workshop stairs connect both paintings without moving the party into cover", async ({ page }) => {
  await load(page, spike({ node: "signalLanding", view: null }));
  const map = page.getByTestId("ch5-painted-map");
  await page.getByRole("button", { name: "Down to the workshop" }).click();
  await expect(map).toHaveAttribute("data-map-id", "briarholdWorkshop");
  await expect(map).toHaveAttribute("data-map-position", "w03");
  await reload(page);
  await expect(map).toHaveAttribute("data-map-position", "w03");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-id", "briarholdSignalLanding");
  await expect(map).toHaveAttribute("data-map-position", "s05");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-position", "signalLanding");
});

for (const success of [true, false]) test(`signal deck concealment ${success ? "bypasses defense and dodge" : "misses and keeps normal defense"} only on the first approach`, async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  const payload = fixture();
  payload.flags.chapterFiveStarted = true;
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns", mapWaypoint: "s04" });
  payload.player.baseStats.Agility = success ? 12 : 1;
  payload.player.baseStats.Precision = 3;
  payload.player.baseStats.Might = 4;
  payload.companion = { ...payload.companion, recruited: false, hp: 0, id: null };
  await importPayload(page, payload);
  await choice(page, "ch5-sneak-signal-officer").click();
  await page.getByText("Recent Events", { exact: true }).click();
  await expect(page.getByText(success ? /You reach him unseen/ : /Your heel scrapes/).first()).toBeVisible();
  expect((await saved(page)).chapter5.checks.signalSneak.success).toBe(success);
  await page.getByRole("button", { name: /^Strike/ }).click();
  const hit = page.getByText(/uses Strike on .* for/).first();
  await expect(hit).toBeVisible();
  if (success) await expect(hit).not.toContainText("dodge");
  else await expect(hit).toContainText("dodge");
  await expect.poll(async () => (await saved(page)).chapter5.signalOfficerAlarmStep).toBe(1);
  await reload(page);
  await choice(page, "ch5-step-away-battle").click();
  await inspect(page);
  await expect(choice(page, "ch5-fight-signal-officer")).toBeVisible();
  await expect(choice(page, "ch5-sneak-signal-officer")).toHaveCount(0);
});

for (const success of [true, false]) test(`the timber case gives a single safe chance at seal-cloth (success=${success})`, async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  const payload = fixture();
  payload.flags.chapterFiveStarted = true;
  payload.chapter5 = spike({ view: "hub", hubPassages: 3, hubInterlude: "load" });
  payload.player.baseStats.Agility = success ? 12 : 1;
  await importPayload(page, payload);
  await choice(page, "ch5-hub-wrap").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText(success ? "tuck away" : "tears away");
  const after = await saved(page);
  expect(after.chapter5).toMatchObject({ hubInterlude: null, briarhold: { alert: "quiet" } });
  expect(after.player.inventory.seal_cloth ?? 0).toBe((payload.player.inventory.seal_cloth ?? 0) + Number(success));
  await expect(choice(page, "ch5-hub-wrap")).toHaveCount(0);
});

test("the signal officer warns the inner post on his second turn and the warning survives reload", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  const payload = fixture();
  payload.flags.chapterFiveStarted = true;
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns" });
  payload.companion = { ...payload.companion, recruited: false, hp: 0, id: null };
  await importPayload(page, payload);
  await expect(page.getByTestId("ch5-pane-controls")).toHaveCount(0);
  await choice(page, "ch5-approach-signal-officer").click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "s04");
  await choice(page, "ch5-fight-signal-officer").click();
  const portrait = page.getByRole("img", { name: "Portrait of the Signal Officer", exact: true });
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const strike = page.getByRole("button", { name: /^Strike/ });
  await strike.click();
  await expect.poll(async () => (await saved(page)).chapter5.signalOfficerAlarmStep).toBe(1);
  expect((await saved(page)).chapter5.briarhold.alert).toBe("quiet");
  await strike.click();
  await expect.poll(async () => (await saved(page)).chapter5.briarhold.alert).toBe("alerted");
  await reload(page);
  await choice(page, "ch5-resume-battle").click();
  await win(page);
  await go(page, "lanterns"); await inspect(page);
  await expect(page.getByTestId("ch5-pane-controls")).toBeVisible();
  expect((await saved(page)).chapter5).toMatchObject({ signalOfficerDefeated: true, briarhold: { alert: "alerted" } });
});

test("phone exploration walks directly between scenes without a return button and preserves departure consequences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, spike({ node: "landing", view: "landing" }));
  await expect(page.getByRole("button", { name: "Back to the path", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "h01");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Shadowed hub", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "h02");
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-id", "briarholdLedger");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "l00");
  await reload(page);
  await expect(page.locator('[data-ch5-map-node="l01"]')).toHaveCount(0);
  await expect(choice(page, "ch5-resolve-ledger")).toHaveCount(0);
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "ledger");
  await choice(page, "ch5-resolve-ledger").click();
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "h02");
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  const moved = await saved(page);
  expect(moved.chapter5).toMatchObject({ node: "hub", ledgerOfficerDistracted: false, hubInterlude: "lamp", briarhold: { alert: "suspicious" } });
  expect(moved.chapter5.seenScenes.ledger).toMatch(/^scene-v1:/);
  await expect(page.locator('[data-ch5-map-node="workshop"]')).toBeDisabled();
  await choice(page, "ch5-hub-wait").click();
  const down = page.getByRole("button", { name: "Move down", exact: true });
  await page.getByRole("button", { name: "Move left", exact: true }).click();
  await down.click();
  await down.click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-id", "briarholdWorkshop");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "w00");
  await down.click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "w01");
  await expect(page.getByRole("dialog", { name: "At the foot of the workshop stair" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "w01");
  await choice(page, "ch5-workshop-cross-to-cover").click();
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "workshop");
  await expect(page.getByLabel("Briarhold lower workroom")).toBeVisible();
  await expect(page.getByRole("button", { name: "Move up", exact: true })).toBeEnabled();
  expect((await saved(page)).chapter5.briarhold.alert).toBe("suspicious");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "test-results/ch5-walk-without-back-phone.png", fullPage: true });
});

test("the workshop approach shows the workers before the party commits and can lead straight upstairs", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, spike({ mapWaypoint: "w00" }));
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  const plan = page.getByRole("dialog", { name: "At the foot of the workshop stair" });
  await expect(plan).toBeVisible();
  await expect(plan.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "lower-seal-workshop");
  await expect(choice(page, "ch5-workshop-cross-to-cover")).toBeVisible();
  await expect(choice(page, "ch5-fight-workshop")).toBeVisible();
  await reload(page);
  await expect(plan).toBeVisible();
  await choice(page, "ch5-workshop-sneak-east").click();
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "signalLanding");
  expect((await saved(page)).chapter5.briarhold.alert).toBe("quiet");
});

for (const sneakFirst of [false, true]) {
  test(`the workshop approach starts a confrontation ${sneakFirst ? "after a failed sneak" : "from the stairs"}`, async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => 0; });
    await load(page, spike({ mapWaypoint: "w00" }));
    await page.getByRole("button", { name: "Move down", exact: true }).click();
    if (sneakFirst) {
      await choice(page, "ch5-workshop-sneak-east").click();
      await expect(page.getByRole("dialog", { name: "Spotted in the workshop" })).toBeVisible();
      await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
    }
    await choice(page, "ch5-fight-workshop").click();
    await expect(page.getByRole("button", { name: /^Strike/ })).toBeVisible();
    expect((await saved(page)).chapter5).toMatchObject({ pendingBattle: "workshop", briarhold: { alert: "alerted" } });
  });
}

test("shelter scouting survives reload and leaves first aid and movement independent", async ({ page }) => {
  await load(page, { ...buildChapter5SaveState(), started: true, view: "overlook",
    feedback: "You climb toward the shelter in silence, keeping the fir trunks between you and the lamps below." });
  const narrative = page.getByTestId("ch5-scene-narrative");
  await expect(narrative).toContainText("At the loose stones");
  await expect(narrative).not.toContainText("keeping the fir trunks");
  await choice(page, "ch5-scout-water").click();
  await reload(page);
  await expect(narrative).toContainText("wet socks");
  await expect(narrative).not.toContainText("loose stones");
  await choice(page, "ch5-scout-wagon").click();
  await reload(page);
  await expect(narrative).toContainText("Last load before first light");
  await expect(narrative).not.toContainText("wet socks");
  await choice(page, "ch5-recover").click();
  await expect(narrative).toContainText("the party's HP is restored");
  await choice(page, "ch5-scout-wagon").click();
  await choice(page, "ch5-scout-water").click();
  await expect(choice(page, "ch5-recover")).toHaveCount(0);
  await expect(narrative).toContainText("wet socks");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "a01");
  expect((await saved(page)).chapter5.shelterObservation).toBeUndefined();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("e");
  await expect(narrative).toContainText("fresh bandages");
  await expect(narrative).not.toContainText("loose stones");
  await expect(choice(page, "ch5-recover")).toHaveCount(0);
});

test("the ridge lookout choice survives reload without revealing or changing the route early", async ({ page }) => {
  await page.goto("/?tools=1");
  await page.getByRole("button", { name: "Begin Chapter 5 Playtest" }).click();
  const narrative = page.getByTestId("ch5-scene-narrative");
  await expect(narrative).toContainText("scorched oil");
  await expect(narrative).not.toContainText("gateposts");
  await expect(choice(page, "ch5-cross-ridge")).toHaveCount(0);
  await choice(page, "ch5-follow-bearings").click();
  await expect(page.getByTestId("ch5-beat")).toBeFocused();
  await reload(page);
  await expect(narrative).toContainText("He told us to follow clever");
  await expect(choice(page, "ch5-mara-watch")).toBeVisible();
  await choice(page, "ch5-hero-watch").click();
  await reload(page);
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowDown");
  await expect(narrative).toContainText("Find us somewhere to hide");
  await expect(narrative).not.toContainText("Watch where the lamp goes");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "opening");
  const before = (await saved(page)).chapter5;
  expect(before.approachStage).toBe("hero-watch");
  await choice(page, "ch5-cross-ridge").click();
  await expect(choice(page, "ch5-recover")).toBeVisible();
  const after = (await saved(page)).chapter5;
  expect(after.approachStage).toBeUndefined();
  expect(after.briarhold).toEqual(before.briarhold);
  expect(after.checks).toEqual({});
});

test("direct movement and Escape still wait for the opening, first sight and rescue decisions", async ({ page }) => {
  await page.goto("/?tools=1"); await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toBeInViewport({ ratio: .65 });
  await expect(page.getByText("The road below Briarhold", { exact: true }).first()).toBeFocused();
  await page.keyboard.press("Escape"); await page.keyboard.press("s");
  await expect(choice(page, "ch5-follow-bearings")).toBeVisible();
  await expect(page.locator('[data-ch5-map-node="ridge"]')).toBeDisabled();
  const b = { ...spike().briarhold, innerDoorOpened: true };
  await load(page, spike({ node: "grille", view: "grille", briarhold: b }));
  await page.keyboard.press("Escape"); await page.keyboard.press("s");
  await expect(choice(page, "ch5-recognize-lio")).toBeVisible();
  await expect(page.locator('[data-ch5-map-node="crown"]')).toBeDisabled();
  await choice(page, "ch5-recognize-lio").click();
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "r00");
  await load(page, spike({ node: "carriage", view: "carriage", lioSeen: true, brackenDefeated: true, briarhold: b }));
  await page.keyboard.press("Escape"); await page.keyboard.press("a");
  await expect(choice(page, "ch5-rescue-step")).toBeVisible();
  await expect(page.locator('[data-ch5-map-node="crown"]')).toBeDisabled();
  await choice(page, "ch5-rescue-step").click();
  expect((await saved(page)).chapter5.carriageStage).toBe("set-brake");
  await expect(page.locator('[data-ch5-map-node="crown"]')).toBeDisabled();
});

test("real entry, early drawer revisit, fixed chart, pane-only edits, Back, and quiet door chain", async ({ page }) => {
  test.slow();
  await page.addInitScript(() => { Math.random = () => .99; });
  await page.goto("/?tools=1");
  await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await choice(page, "ch5-follow-bearings").click();
  await choice(page, "ch5-mara-watch").click();
  await choice(page, "ch5-cross-ridge").click();
  await choice(page, "ch5-recover").click();
  // Full recovery includes the Briarweave Vest's extra Vitality.
  expect((await saved(page)).player).toMatchObject({ hp: 52, maxHp: 52 });
  await expect(choice(page, "ch5-recover")).toHaveCount(0);
  await back(page);
  await go(page, "ridge"); await go(page, "runoff"); await go(page, "culvert"); await inspect(page);
  await choice(page, "ch5-open-culvert-grate").click();
  await choice(page, "ch5-enter-culvert").click();
  await go(page, "landing");
  await expect(page.locator('[data-scene-id="ch5-service-landing"]')).toBeVisible();
  const landingText = await page.getByTestId("ch5-scene-narrative").innerText();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("passage from the sheltered court");
  await back(page); await go(page, "hub"); await inspect(page);
  await expect(page.locator('[data-scene-id="ch5-briarhold-hub"]')).toBeVisible();
  expect(await page.getByTestId("ch5-scene-narrative").innerText()).not.toBe(landingText);
  await back(page);
  await go(page, "ledger"); await inspect(page); await choice(page, "ch5-resolve-ledger").click();
  await choice(page, "ch5-secure-ledger").click();
  await choice(page, "ch5-approach-writing-desk").click();
  await choice(page, "ch5-free-clerk").click();
  await choice(page, "ch5-open-drawer").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("leaving the drawer intact");
  await choice(page, "ch5-read-chart").click();
  await expect(page.getByTestId("ch5-signal-chart")).toContainText("Front Gate Alert");
  await back(page); await go(page, "hub"); await go(page, "workshop"); await inspect(page);
  await choice(page, "ch5-resolve-workshop").click(); await choice(page, "ch5-take-shim").click();
  await choice(page, "ch5-disable-workshop").click();
  await back(page); await go(page, "hub"); await go(page, "ledger"); await inspect(page);
  await choice(page, "ch5-open-drawer").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("spare inner-door key");
  await back(page); await go(page, "hub"); await go(page, "workshop"); await go(page, "signalLanding"); await inspect(page);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-id", "briarholdSignalLanding");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "signal-landing");
  await expect(page.getByTestId("ch5-pane-controls")).toHaveCount(0);
  await back(page);
  const right = page.getByRole("button", { name: "Move right", exact: true });
  await right.click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "s00");
  await right.click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-id", "briarholdSignalDeck");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "s02");
  await expect(page.getByTestId("ch5-map-location")).toHaveText("Top of the tower ladder");
  await expect(page.getByRole("dialog", { name: "Signal deck" })).toBeVisible();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "signal-platform");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("src", /signal-platform-v06/);
  await expect(choice(page, "ch5-descend-signal-ladder")).toBeVisible();
  await expect(choice(page, "ch5-uncover-gold")).toHaveCount(0);
  await expect(page.getByTestId("ch5-pane-controls")).toHaveCount(0);
  await reload(page);
  await expect(page.getByRole("dialog", { name: "Signal deck" })).toBeVisible();
  await choice(page, "ch5-fight-signal-officer").click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "s04");
  await win(page);
  await go(page, "lanterns"); await inspect(page);
  await expect(choice(page, "ch5-transmit")).toBeDisabled();
  await panes(page, ["red", "amber", "blue"]);
  await page.getByLabel("Center lantern pane").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "lanterns");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "lanterns");
  await page.getByLabel("Center lantern pane").selectOption("amber");
  expect((await saved(page)).chapter5.briarhold.guardsDistracted).toBe(false);
  await expect(page.getByTestId("ch5-signal-chart")).toHaveCount(0);
  await back(page); await inspect(page);
  await expect(page.getByLabel("Center lantern pane")).toHaveValue("amber");
  await choice(page, "ch5-transmit").click();
  await choice(page, "ch5-descend-signal-ladder").click();
  await go(page, "signalLanding"); await inspect(page);
  await choice(page, "ch5-uncover-gold").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "bound-guide-shutter");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("jam its hinge");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText(/False Order|Shaken|penalty/);
  await choice(page, "ch5-restore-gold").click();
  await reload(page);
  await expect(page.getByTestId("ch5-feedback")).toContainText("Amber light strikes the stair");
  await back(page); await go(page, "door");
  await expect(choice(page, "ch5-unlock-door")).toBeVisible();
  await back(page);
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await choice(page, "ch5-unlock-door").click();
  await back(page); await go(page, "grille");
  await page.keyboard.press("Escape");
  await expect(choice(page, "ch5-recognize-lio")).toBeVisible();
  await choice(page, "ch5-recognize-lio").click(); await go(page, "crown"); await inspect(page);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "r02");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Who are you?");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("The speaking tube is silent.");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Awaiting orders");
  await expect(choice(page, "ch5-fight-bracken")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Route-table chamber" })).not.toContainText(/False Order|Shaken|penalty|repair|opponents answer/);
  await choice(page, "ch5-answer-bracken").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("We can enter this as a misunderstanding");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Who are you?");
  await reload(page);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "r02");
  await choice(page, "ch5-fight-bracken").click();
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("2 of 2 enemies");
  const data = await saved(page);
  expect(data.chapter5.bossProfile).toMatchObject({ enemyIds: ["bracken_voss", "thornroot_sentry"], falseOrderPenalty: 0, sentryRepairAvailable: false });
  expect(data.position).toEqual({ x: 4, y: 1 }); // underlying Relay cannot move behind the interaction
});

test("ledger knowledge follows cover, temporary distraction, officer restraint, and clerk release", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, spike({ node: "ledger", view: "ledger" }));
  const story = page.getByTestId("ch5-scene-narrative");
  await expect(story).toContainText("storage crates");
  await expect(story).toContainText("cuff on her wrist");
  await expect(story).not.toContainText(/signal chart|drawer|Sella|Westroot/);
  for (const id of ["ch5-read-chart", "ch5-open-drawer", "ch5-free-clerk", "ch5-secure-ledger"]) await expect(choice(page, id)).toHaveCount(0);

  await choice(page, "ch5-resolve-ledger").click();
  await expect(story).not.toContainText(/signal chart|drawer|Sella/);
  await expect(choice(page, "ch5-open-drawer")).toHaveCount(0);
  expect((await saved(page)).chapter5).toMatchObject({ ledgerOfficerDistracted: true, ledgerResolved: false, clerkFreed: false });
  await reload(page);
  await expect(choice(page, "ch5-secure-ledger")).toBeVisible();
  await page.keyboard.press("Escape");
  expect((await saved(page)).chapter5).toMatchObject({ ledgerOfficerDistracted: false, ledgerResolved: false, clerkFreed: false, briarhold: { alert: "suspicious" } });
  await expect(page.getByTestId("ch5-feedback")).toContainText("still chained");
  await inspect(page); await choice(page, "ch5-resolve-ledger").click(); await choice(page, "ch5-secure-ledger").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("Success — Precision Check");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "l02");
  await expect(choice(page, "ch5-free-clerk")).toHaveCount(0);
  expect((await saved(page)).chapter5.drawerLatchKnown).toBe(false);
  await reload(page);
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "l02");
  await choice(page, "ch5-approach-writing-desk").click();
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "l03");
  const officerCheck = (await saved(page)).chapter5.checks.ledgerOfficer;
  expect(officerCheck).toMatchObject({ stat: "Precision", dc: 11, success: true });
  await expect(story).toContainText("fixed signal chart");
  await expect(story).toContainText("brass latch");
  await expect(story).not.toContainText("Sella");
  await expect(choice(page, "ch5-read-chart")).toBeVisible();
  await choice(page, "ch5-free-clerk").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("spare inner-door key");
  expect((await saved(page)).chapter5).toMatchObject({ ledgerOfficerDistracted: false, ledgerResolved: true, clerkFreed: true, briarhold: { spareKeyFound: false } });
  await reload(page);
  await expect(choice(page, "ch5-free-clerk")).toHaveCount(0);
  expect((await saved(page)).chapter5.checks.ledgerOfficer).toEqual(officerCheck);
  await expect(story).toContainText("Sella Reedmere");
  await choice(page, "ch5-open-drawer").click();
  expect((await saved(page)).chapter5.briarhold.spareKeyFound).toBe(false);
  await expect(page.getByTestId("ch5-feedback")).toContainText("leaving the drawer intact");
});

for (const startingAlert of ["quiet", "suspicious"] as const) {
  test(`a missed officer ambush raises ${startingAlert} awareness and preserves the desk route on reload`, async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => .01; });
    const state = spike({ node: "ledger", view: "ledger", workshopResolved: true });
    state.briarhold = { ...state.briarhold, alert: startingAlert, guardsDistracted: true, shimFound: true };
    await load(page, state);
    const heroHp = (await saved(page)).player.hp;
    await choice(page, "ch5-resolve-ledger").click();
    const ambush = choice(page, "ch5-secure-ledger");
    await expect(ambush).toHaveAccessibleName("Ambush and bind the officer quietly");
    await expect(ambush).toHaveAccessibleDescription(/Precision \+\d+.*2d6 vs 11/);
    await choice(page, "ch5-secure-ledger").click();
    const expectedAlert = startingAlert === "quiet" ? "suspicious" : "alerted";
    await expect(page.getByTestId("ch5-feedback")).toContainText("Help!");
    await expect(page.getByTestId("ch5-feedback")).toContainText("Complication — Precision Check");
    const recorded = (await saved(page)).chapter5.checks.ledgerOfficer;
    expect(recorded).toMatchObject({ stat: "Precision", roll: 2, dc: 11, success: false });
    expect((await saved(page)).chapter5).toMatchObject({ ledgerResolved: true, ledgerOfficerDistracted: false,
      clerkFreed: false, briarhold: { alert: expectedAlert, guardsDistracted: expectedAlert !== "alerted" } });
    expect((await saved(page)).player.hp).toBe(heroHp);
    await reload(page);
    await expect(choice(page, "ch5-secure-ledger")).toHaveCount(0);
    expect((await saved(page)).chapter5.checks.ledgerOfficer).toEqual(recorded);
    await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "l02");
    await choice(page, "ch5-approach-writing-desk").click();
    await choice(page, "ch5-free-clerk").click(); await choice(page, "ch5-open-drawer").click();
    expect((await saved(page)).chapter5).toMatchObject({ clerkFreed: true, briarhold: { spareKeyFound: true, alert: expectedAlert } });
    await back(page); await go(page, "hub"); await go(page, "door"); await inspect(page);
    if (expectedAlert === "suspicious") await expect(choice(page, "ch5-unlock-door")).toBeVisible();
    else {
      await expect(choice(page, "ch5-unlock-door")).toHaveCount(0);
      await expect(choice(page, "ch5-fight-door")).toBeVisible();
    }
  });
}

test("only a conscious Tilda adds the officer ambush bonus", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .01; });
  let baseBonus = 0;
  for (const conscious of [false, true]) {
    const payload = fixture();
    payload.companion = { ...payload.companion, id: "tilda", name: "Tilda Quickstep", style: "skirmisher",
      hp: conscious ? payload.companion.maxHp : 0, recruited: true };
    payload.chapter5 = spike({ node: "ledger", view: "ledger" });
    await importPayload(page, payload);
    await choice(page, "ch5-resolve-ledger").click(); await choice(page, "ch5-secure-ledger").click();
    const check = (await saved(page)).chapter5.checks.ledgerOfficer;
    if (conscious) {
      expect(check.bonus).toBe(baseBonus + 1);
      expect(check.label).toContain("includes Tilda +1");
    } else {
      baseBonus = check.bonus;
      expect(check.label).not.toContain("Tilda");
    }
  }
});

test("workshop cover conceals bench knowledge until the workers leave, and interventions persist", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  const payload = fixture();
  payload.chapter5 = spike({ hubPassages: 3 });
  payload.companion = { ...payload.companion, id: "moss", name: "Moss", recruited: true };
  await importPayload(page, payload);
  await go(page, "workshop");
  await expect(page.getByTestId("ch5-feedback")).toContainText("On the next clack, Mara follows.");
  await inspect(page);
  const story = page.getByTestId("ch5-scene-narrative");
  await expect(story).toContainText("cooling rack");
  await expect(story).toContainText("ready to whisper as the lever comes back up");
  await expect(story).not.toContainText(/lock shim|root brace|coupling|Thornroot Sentry|DESSA FLINT|confrontation|repair/i);
  await expect(choice(page, "ch5-take-shim")).toHaveCount(0);
  await expect(choice(page, "ch5-disable-workshop")).toHaveCount(0);
  await reload(page);
  await expect(story).not.toContainText(/lock shim|root brace|coupling|Thornroot Sentry|DESSA FLINT|confrontation|repair/i);

  await choice(page, "ch5-resolve-workshop").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("cross to the bench");
  await expect(story).toContainText("DESSA FLINT");
  await expect(story).toContainText("removable pin");
  await expect(story).toContainText("disrupt the Briar machinery");
  await expect(story).not.toContainText(/confrontation|when you confront|deny it a repair/i);
  expect((await saved(page)).chapter5).toMatchObject({ workshopResolved: true, briarhold: { shimFound: false, workshopDisabled: false } });
  await expect(choice(page, "ch5-take-shim")).toHaveCount(0);
  await choice(page, "ch5-disable-workshop").click();
  await expect(page.getByTestId("ch5-beat")).toHaveCount(1);
  await expect(story.getByTestId("ch5-feedback")).toContainText("disconnected coupling");
  await expect(story).not.toContainText("DESSA FLINT");
  await expect(page.getByTestId("ch5-feedback")).toContainText("can no longer draw replacement braces");
  await expect(page.getByTestId("ch5-feedback")).not.toContainText(/confrontation|when you confront/i);
  await reload(page);
  await expect(story).toContainText("disconnected coupling");
  await expect(story).not.toContainText("DESSA FLINT");
  for (const id of ["ch5-resolve-workshop", "ch5-take-shim", "ch5-disable-workshop"]) await expect(choice(page, id)).toHaveCount(0);
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ shimFound: false, workshopDisabled: true });
  await go(page, "hub"); await go(page, "ledger"); await inspect(page);
  await choice(page, "ch5-resolve-ledger").click();
  await choice(page, "ch5-secure-ledger").click();
  await choice(page, "ch5-approach-writing-desk").click();
  await expect(story).toContainText("There was a thin metal shim");
  expect((await saved(page)).chapter5.drawerLatchKnown).toBe(true);
  await reload(page);
  await go(page, "hub"); await go(page, "workshop"); await inspect(page);
  await choice(page, "ch5-take-shim").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("This should reach the drawer catch");
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ shimFound: true, workshopDisabled: true, alert: "quiet" });
});

test("the worker's diversion expires on departure; returning to bind the supervisor enables his separate rescue", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, spike({ node: "workshop", view: "workshop", hubPassages: 3, ledgerResolved: true, drawerLatchKnown: true }));
  const before = (await saved(page)).player;
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("chain draws taut");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("clips to an iron eye on the frame");
  await choice(page, "ch5-resolve-workshop").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("The cuff stays locked around his wrist.");
  await expect(choice(page, "ch5-free-workshop-porter")).toHaveCount(0);
  await choice(page, "ch5-take-shim").click(); await choice(page, "ch5-take-seals").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("PRINCESS ELOWEN");
  await go(page, "hub");
  expect((await saved(page)).chapter5).toMatchObject({ workshopResolved: false, workshopResolution: "bypassed", porterFreed: false });
  await reload(page); await go(page, "workshop");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("pair have returned");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("clips his lead back to the press");
  await expect(choice(page, "ch5-resolve-workshop")).toHaveCount(0);
  await expect(choice(page, "ch5-free-workshop-porter")).toHaveCount(0);
  await choice(page, "ch5-contain-dessa").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("cloth gag");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("bound and gagged");
  await page.screenshot({ path: "test-results/ch5-workshop-restraint-phone.png", fullPage: true });
  await reload(page); await choice(page, "ch5-free-workshop-porter").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("Orren Pike");
  const savedRescue = await saved(page);
  expect(savedRescue.chapter5).toMatchObject({ porterFreed: true, cellsOpened: false, workshopResolution: "contained", briarhold: { alert: "quiet", shimFound: true } });
  expect(savedRescue.player.gold).toBe(before.gold);
  expect(savedRescue.player.hp).toBe(before.hp);
  expect(savedRescue.player.xp).toBe(before.xp);
  await reload(page); await expect(choice(page, "ch5-free-workshop-porter")).toHaveCount(0);
  expect((await saved(page)).chapter5.evidence).toEqual(["false-seals"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("invalid transmission blocks departure and reload preserves a silent response and second alarm", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true }));
  await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "signal-investigator");
  await expect(choice(page, "ch5-back")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(choice(page, "ch5-silent-ambush")).toBeVisible();
  await reload(page);
  await choice(page, "ch5-silent-ambush").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Suspicious");
  expect((await saved(page)).chapter5.briarhold.investigatorRemoved).toBe("silent");
  await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
  await expect(choice(page, "ch5-silent-ambush")).toHaveCount(0);
  await panes(page, ["red", "amber", "blue"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("The remaining guard holds his post");
  expect((await saved(page)).chapter5.briarhold.invalidSignals).toBe(2);
});

for (const response of ["hide", "silent-ambush"] as const) {
  test(`failed ${response} alerts the station, shows the stored check, and permits the direct fight`, async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => .01; });
    await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true }));
    await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click();
    await choice(page, `ch5-${response}`).click();
    await expect(page.getByTestId("ch5-feedback")).toContainText("vs");
    await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
    await choice(page, "ch5-descend-signal-ladder").click(); await go(page, "signalLanding"); await go(page, "door"); await inspect(page);
    await expect(choice(page, "ch5-fight-door")).toBeEnabled();
    await expect(choice(page, "ch5-unlock-door")).toHaveCount(0);
    await reload(page);
    expect((await saved(page)).chapter5.checks.investigator.roll).toBe(2);
  });
}

test("successful hiding keeps the guard, and all routine signals give distinct feedback", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true }));
  await panes(page, ["green", "green", "blue"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("lifts the wagon barrier");
  await panes(page, ["amber", "red", "red"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("halts the waiting wagon");
  await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click(); await choice(page, "ch5-hide").click();
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ alert: "suspicious", investigatorRemoved: "none" });
});

test("open investigator fight resolves once without a key or a silent bonus", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true }), true);
  await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click();
  await choice(page, "ch5-fight-investigator").click(); await win(page);
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ alert: "alerted", investigatorRemoved: "open", spareKeyFound: false });
  await expect(choice(page, "ch5-fight-investigator")).toHaveCount(0);
});

test("command recall, direct door, four-card boss, saved retry, and unlit rescue advance without duplicate injury", async ({ page }) => {
  test.slow();
  await page.addInitScript(() => { Math.random = () => .01; });
  await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true }), true);
  await panes(page, ["red", "blue", "amber"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
  await choice(page, "ch5-descend-signal-ladder").click(); await go(page, "signalLanding"); await go(page, "door"); await inspect(page); await choice(page, "ch5-fight-door").click(); await win(page);
  await back(page); await go(page, "grille"); await choice(page, "ch5-recognize-lio").click(); await go(page, "crown"); await inspect(page);
  await expect(page.getByRole("dialog", { name: "Route-table chamber" })).not.toContainText(/False Order|Shaken|penalty|repair|opponents answer/);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("The speaking tube is silent.");
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("4 of 4 enemies");
  await page.screenshot({ path: "test-results/ch5-four-card-desktop.png", fullPage: true });
  await reload(page);
  await choice(page, "ch5-resume-battle").click();
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("4 of 4 enemies");
  await win(page);
  await choice(page, "ch5-rescue-step").click();
  const beforeBrake = await saved(page);
  await reload(page); await choice(page, "ch5-rescue-step").click();
  const afterBrake = await saved(page);
  expect(afterBrake.player.hp).toBe(Math.max(1, beforeBrake.player.hp - 4));
  expect(afterBrake.chapter5.brakeCheck).toMatchObject({ roll: 2, success: false });
  await reload(page);
  expect((await saved(page)).player.hp).toBe(afterBrake.player.hp);
  const brakeStory = page.getByTestId("ch5-scene-narrative");
  await expect(brakeStory).toContainText("The cart stops short of the stairs.");
  await expect(brakeStory).not.toContainText(/Instinct Check|The brake holds|The cart is still/);
  await expect(page.getByTestId("ch5-brake-check-result")).toContainText("Complication — Instinct Check:");
  await choice(page, "ch5-rescue-step").click();
  await expect(page.getByTestId("ch5-brake-check-result")).toHaveCount(0);
  await expect(page.getByText("Lio is rescued.", { exact: true })).toBeVisible();
  const growth = page.getByRole("dialog", { name: "Level Up!" });
  await expect(growth).toHaveCount(0);
  await reload(page);
  await expect(growth).toHaveCount(0);
  await choice(page, "ch5-continue-rescue").click();
  await expect(growth).toBeVisible();
  await growth.getByRole("button", { name: /Fortitude/ }).click();
  await page.getByRole("button", { name: "Confirm growth" }).click();
  await reload(page);
  const done = await saved(page);
  expect(done.flags).toMatchObject({ lioRescued: true, brackenEscaped: true, chapterFiveClear: false });
  expect(done.chapter5.milestoneAwarded).toBe(true);
  expect(done.player).toMatchObject({ level: 5, xp: 33 });
  await expect(page.getByRole("dialog", { name: "Level Up!" })).toHaveCount(0);
  await expect(choice(page, "ch5-rescue-step")).toHaveCount(0);
  await expect(page.getByTestId("ch5-feedback")).toHaveCount(0);
  await go(page, "crown"); await go(page, "carriage"); await inspect(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("We have to bring everyone back");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("Still you");
});

test("phone controls, pane keyboard navigation, menu Back, and gold rescue with no companion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const payload = fixture();
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true });
  payload.companion = { ...payload.companion, recruited: false, id: null, hp: 0 };
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "chapter5-phone.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
  await panes(page, ["blue", "green", "amber"]);
  await page.getByLabel("Left lantern pane").focus(); await page.keyboard.press("ArrowDown");
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "lanterns");
  await page.keyboard.press("Tab"); await page.keyboard.press("Escape"); await inspect(page);
  await choice(page, "ch5-transmit").focus(); await page.keyboard.press("m");
  await expect(page.getByRole("button", { name: "Close Adventure Menu", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Right lantern pane")).toHaveValue("amber");
  await choice(page, "ch5-descend-signal-ladder").click();
  await go(page, "signalLanding"); await inspect(page);
  await choice(page, "ch5-uncover-gold").click(); await choice(page, "ch5-restore-gold").click();
  await page.screenshot({ path: "test-results/ch5-lantern-phone.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const s = spike({ node: "carriage", view: "carriage", lioSeen: true, brackenDefeated: true, carriageStage: "set-brake",
    briarhold: { ...payload.chapter5.briarhold, innerDoorOpened: true, lanternsRestored: true } });
  payload.chapter5 = s;
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "chapter5-rescue.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
  await choice(page, "ch5-rescue-step").click();
  expect((await saved(page)).chapter5.brakeCheck).toBeNull();
  await expect(page.getByTestId("ch5-brake-check-result")).toHaveCount(0);
  await choice(page, "ch5-rescue-step").click();
  expect((await saved(page)).flags.lioRescued).toBe(true);
});

test("the boar and skulk supply a Rootbound Grip that absorbs Shaken after Grit", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  const payload = fixture();
  const player = learnEquipmentRecipe(payload.player, "rootbound_grip");
  for (const { id, qty } of [...BATTLE_REWARDS.boar.materials, ...BATTLE_REWARDS.cellarSkulk.materials]) {
    player.inventory[id] = qty;
  }
  payload.player = performSmithyJob(player, {
    action: "fit", method: "smith", recipe: "rootbound_grip", copyId: syncGear(player).worn.weapon!,
  }).player;
  payload.player.baseStats.Guard = 200;
  const state = spike({ node: "crown", view: "crown", lioSeen: true });
  state.briarhold.innerDoorOpened = true;
  state.briarhold.lanternsRestored = true;
  payload.chapter5 = state;
  payload.flags.chapterFiveStarted = true;
  await importPayload(page, payload);
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  const dialog = page.getByRole("dialog", { name: /Battle/ });
  await dialog.getByRole("button", { name: /Thornroot Sentry/ }).click();
  await dialog.getByRole("button", { name: /^Focus Step/ }).click();
  await expect(dialog.getByRole("button", { name: /^Strike/ })).toBeEnabled();
  await expect(dialog).toContainText("Rootbound Grip resists 1 point of Shaken.");
  await expect(dialog.locator("article").first()).not.toContainText("Shaken");
});

test("Sentry repair occurs once and restored gold counters only Bracken's False Order", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  const state = spike({ node: "crown", view: "crown", lioSeen: true });
  state.briarhold.innerDoorOpened = true;
  state.briarhold.lanternsRestored = true;
  await load(page, state, true);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Tower to table. Awaiting orders.");
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  await page.getByRole("button", { name: /Thornroot Sentry/ }).click();
  await page.getByRole("button", { name: /^Focus Step/ }).click();
  await expect(page.getByRole("button", { name: /^Strike/ })).toBeEnabled();
  await page.getByText("Recent Events", { exact: true }).click();
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("workshop linkage repairs the Thornroot Sentry");
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("adds no Shaken penalty");
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("Shaken, -2"); // Sentry remains independent
  await expect(page.getByRole("button", { name: /Thornroot Sentry/ })).toContainText("28/32");
  await page.getByRole("button", { name: /^Focus Step/ }).click();
  await expect(page.getByRole("button", { name: /^Strike/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /Thornroot Sentry/ })).toContainText("19/32"); // Grit resists one point of Shaken, no second repair
});

test("disconnecting the feed visibly prevents a damaged Sentry's repair once", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  const state = spike({ node: "crown", view: "crown", lioSeen: true });
  state.briarhold.innerDoorOpened = true;
  state.briarhold.workshopDisabled = true;
  await load(page, state, true);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("feed cord running into the workshop wall");
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  await page.getByRole("button", { name: /Thornroot Sentry/ }).click();
  await page.getByRole("button", { name: /^Focus Step/ }).click();
  await expect(page.getByRole("button", { name: /^Strike/ })).toBeEnabled();
  await page.getByText("Recent Events", { exact: true }).click();
  const battle = page.getByRole("dialog", { name: /Battle/ });
  await expect(battle).toContainText("disconnected feed hangs slack");
  await expect(page.getByRole("button", { name: /Thornroot Sentry/ })).toContainText("22/32"); // Liam's 6 + Rowan's 4; no repair
  await page.getByRole("button", { name: /^Focus Step/ }).click();
  await expect(page.getByRole("button", { name: /^Strike/ })).toBeEnabled();
  await expect(page.getByRole("button", { name: /Thornroot Sentry/ })).toContainText("13/32"); // Grit reduces Shaken to 1. Liam deals 5 and Rowan 4.
  // A repeated failed attempt would be appended after the second turn's effects.
  await expect(battle.getByRole("heading", { name: "Recent Events" }).locator("..").locator("span")).not.toContainText("disconnected feed");
});

test("the ordinary quiet fixture wins with defensive companion orders and standard equipment", async ({ page }) => {
  test.slow();
  await page.addInitScript(() => { Math.random = () => .5; });
  const payload = fixture();
  payload.player.hp = payload.player.maxHp;
  payload.companion.hp = payload.companion.maxHp;
  payload.companion.command = "Defend Me";
  payload.chapter5 = spike({ node: "crown", view: "crown", lioSeen: true });
  payload.chapter5.briarhold = { ...payload.chapter5.briarhold, innerDoorOpened: true, lanternsRestored: true, workshopDisabled: true };
  await importPayload(page, payload);
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  for (let turn = 0; turn < 30; turn++) {
    const claim = page.getByRole("button", { name: "Claim Victory", exact: true });
    const slam = page.getByRole("button", { name: /^Pebbleknock Slam/ });
    await expect.poll(async () => await claim.isVisible() || await slam.isEnabled()).toBe(true);
    if (await claim.isVisible()) { await claim.click(); break; }
    const resolve = page.getByRole("button", { name: /^Roadwarden's Resolve/ });
    if (await resolve.isEnabled()) await resolve.click();
    else if (await slam.filter({hasText: "Anticipated"}).isVisible()) await page.getByRole("button", { name: /^Rootbind/ }).click();
    else await slam.click();
  }
  await expect(choice(page, "ch5-rescue-step")).toBeVisible();
  expect((await saved(page)).player.hp).toBeGreaterThan(0);
});

test("the ordinary alerted fixture wins without lamp or workshop preparation using at most two healing items", async ({ page }) => {
  test.slow();
  await page.addInitScript(() => { Math.random = () => .5; });
  const payload = fixture();
  payload.player.hp = payload.player.maxHp;
  payload.companion.hp = payload.companion.maxHp;
  payload.companion.command = "Defend Me";
  payload.chapter5 = spike({ node: "crown", view: "crown", lioSeen: true });
  payload.chapter5.briarhold = { ...payload.chapter5.briarhold, innerDoorOpened: true, alert: "alerted" };
  await importPayload(page, payload);
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  const dialog = page.getByRole("dialog", { name: /Battle/ });
  await expect(dialog).toContainText("4 of 4 enemies");
  let healingItemsUsed = 0;
  for (let turn = 0; turn < 40; turn++) {
    const claim = dialog.getByRole("button", { name: "Claim Victory", exact: true });
    const slam = dialog.getByRole("button", { name: /^Pebbleknock Slam/ });
    await expect.poll(async () => await claim.isVisible() || await slam.isEnabled()).toBe(true);
    if (await claim.isVisible()) { await claim.click(); break; }
    const resolve = dialog.getByRole("button", { name: /^Roadwarden's Resolve/ });
    const hpText = await dialog.getByText("Hero HP", { exact: true }).locator("..").innerText();
    const hp = Number(hpText.match(/(\d+)\/\d+/)![1]);
    if (await resolve.isEnabled()) await resolve.click();
    else if (hp <= 18 && healingItemsUsed < 2) {
      await dialog.getByRole("button", { name: "Items", exact: true }).click();
      await dialog.getByText(/^Healing Fizzpop ×/).locator("..").getByRole("button", { name: "Use on Liam", exact: true }).click();
      healingItemsUsed++;
    } else {
      const sentry = dialog.getByRole("button", { name: /Thornroot Sentry/ });
      if (await sentry.isEnabled()) await sentry.click();
      if (await slam.filter({hasText: "Anticipated"}).isVisible()) await dialog.getByRole("button", { name: /^Rootbind/ }).click();
      else await slam.click();
    }
  }
  await expect(choice(page, "ch5-rescue-step")).toBeVisible();
  const data = await saved(page);
  expect(data.player.hp).toBeGreaterThan(0);
  expect(data.player.baseStats).toEqual(payload.player.baseStats);
  expect(data.player.equipment).toEqual(payload.player.equipment);
  expect(data.player.inventory.healing_fizzpop).toBe(payload.player.inventory.healing_fizzpop - healingItemsUsed);
  expect(data.chapter5.bossProfile).toMatchObject({
    enemyIds: ["bracken_voss", "thornroot_sentry", "thornseal_guard", "thornseal_guard"],
    falseOrderPenalty: 2, sentryRepairAvailable: true,
  });
});

test("defeat at the Crown Table restores the saved approach and allows opening the guide lamp", async ({ page }) => {
  test.slow();
  await page.clock.install();
  await page.addInitScript(() => { Math.random = () => .5; });
  const payload = fixture();
  payload.player.hp = 1;
  payload.companion.recruited = false;
  payload.companionRoster = {};
  payload.flags.companionChoice = null;
  payload.chapter5 = spike({ node: "crown", view: "crown", mapWaypoint: "r02", lioSeen: true });
  payload.chapter5.briarhold = { ...payload.chapter5.briarhold, alert: "alerted", innerDoorOpened: true, doorDetailDefeated: true };
  await importPayload(page, payload);
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  await reload(page);
  await choice(page, "ch5-resume-battle").click();
  await page.clock.runFor(1600);
  const battle = page.getByRole("dialog", { name: /Battle/ });
  const strike = battle.getByRole("button", { name: /^Pebbleknock Slam/ });
  if (await strike.isEnabled()) { await strike.click(); await page.clock.runFor(1600); }
  await battle.getByRole("button", { name: "You Died • Return", exact: true }).click();
  await page.getByRole("dialog", { name: "Defeat", exact: true }).getByRole("button", { name: "Continue", exact: true }).click();
  expect((await saved(page)).chapter5).toMatchObject({ node: "crown", mapWaypoint: "r02", pendingBattle: null, bossProfile: null });
  expect((await saved(page)).player.hp).toBe(1);
  await go(page, "door"); await go(page, "signalLanding"); await inspect(page);
  await choice(page, "ch5-uncover-gold").click();
  await choice(page, "ch5-restore-gold").click();
  expect((await saved(page)).chapter5.briarhold.lanternsRestored).toBe(true);
  await go(page, "door");
  for (const [direction, position] of [["right", "r00"], ["down", "r01"], ["right", "r02"]]) {
    await page.getByRole("button", { name: `Move ${direction}`, exact: true }).click();
    await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", position);
  }
  await choice(page, "ch5-fight-bracken").click();
  expect((await saved(page)).chapter5.bossProfile.falseOrderPenalty).toBe(0);
});

test("Pebbleknock Slam bypasses five Guard, while Grit softens Shaken at minimum damage", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .01; });
  const payload = fixture();
  payload.player.hp = payload.player.maxHp;
  payload.player.equipment = { ...payload.player.equipment,
    cloak: "giggleleaf_cloak", trinket1: "rootbread_charm", trinket2: "warden_chain" };
  payload.companion.hp = payload.companion.maxHp;
  payload.companion.command = "Defend Me";
  payload.chapter5 = spike({ node: "crown", view: "crown", lioSeen: true });
  payload.chapter5.briarhold = { ...payload.chapter5.briarhold,
    innerDoorOpened: true, alert: "alerted", lanternsRestored: true, workshopDisabled: true };
  await importPayload(page, payload);
  await choice(page, "ch5-answer-bracken").click();
  await choice(page, "ch5-fight-bracken").click();
  const dialog = page.getByRole("dialog", { name: /Battle/ });
  await dialog.getByRole("button", { name: /^Rootbread Respite/ }).click();
  const rootbind = dialog.getByRole("button", { name: /^Rootbind/ });
  await expect(rootbind).toBeEnabled();
  const sentry = dialog.getByRole("button", { name: /Thornroot Sentry/ });
  await sentry.click();
  await rootbind.click();
  const slam = dialog.getByRole("button", { name: /^Pebbleknock Slam/ });
  await expect(slam).toBeEnabled();
  await expect(sentry).toContainText("Guard: 5");
  await expect(dialog.locator("article").first()).not.toContainText("Shaken");
  const hpMatch = (await sentry.getByText("HP", { exact: true }).locator("..").innerText()).match(/(\d+)\/(\d+)/)!;
  const hpBefore = Number(hpMatch[1]);
  const hpMax = Number(hpMatch[2]);
  expect(hpBefore).toBeGreaterThan(3);
  await slam.click();
  await expect(sentry).toContainText(`${hpBefore - 3}/${hpMax}`);
  await expect(slam).toBeEnabled();
  await expect(dialog.locator("article").first()).toContainText("Shaken");
  await slam.click();
  await expect(sentry).toContainText(`${hpBefore - 5}/${hpMax}`);
});

for (const awake of [true, false]) test(`Silentweave and Tilda grant at most one point when hiding (awake=${awake})`, async ({ page }) => {
  const payload = fixture();
  payload.player = fitFieldGear(payload.player, "silentweave");
  payload.companion = { ...payload.companion, id: "tilda", name: "Tilda Quickstep", hp: awake ? 10 : 0, style: "skirmisher" };
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true });
  await importPayload(page, payload);
  await panes(page, ["red", "red", "red"]);
  await choice(page, "ch5-transmit").click();
  await expect(choice(page, "ch5-hide")).toContainText(awake ? "Tilda +1" : "Silentweave +1");
  await choice(page, "ch5-hide").click();
  const check = (await saved(page)).chapter5.checks.investigator;
  expect(check.label).toContain(awake ? "Tilda +1" : "Silentweave +1");
  expect(check.bonus).toBe(5);
});

test("downed companions receive no stealth bonus and the overlook can restore them once", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .45; });
  const payload = fixture();
  payload.companion = { ...payload.companion, id: "tilda", name: "Tilda Quickstep", hp: 0, style: "skirmisher" };
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true });
  await importPayload(page, payload);
  await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click(); await choice(page, "ch5-hide").click();
  expect((await saved(page)).chapter5.checks.investigator.label).not.toContain("Tilda +1");
  payload.chapter5 = { ...buildChapter5SaveState(), started: true, view: "overlook" };
  await importPayload(page, payload);
  await choice(page, "ch5-recover").click();
  expect((await saved(page)).companion.hp).toBe(payload.companion.maxHp);
  const recovery = page.getByTestId("ch5-scene-narrative");
  await expect(recovery).toContainText("the party's HP is restored");
  await expect(recovery).toContainText("the quiet climb back down to the path");
  await expect(recovery).not.toContainText("The shelter's roof has fallen inward");
  await reload(page); await expect(choice(page, "ch5-recover")).toHaveCount(0);
  await expect(recovery).not.toContainText("The shelter's roof has fallen inward");
  payload.chapter5 = spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true });
  payload.companion.hp = payload.companion.maxHp;
  await importPayload(page, payload);
  await panes(page, ["red", "red", "red"]); await choice(page, "ch5-transmit").click(); await choice(page, "ch5-hide").click();
  expect((await saved(page)).chapter5.checks.investigator).toMatchObject({ success: true, bonus: 5 });
  expect((await saved(page)).chapter5.checks.investigator.label).toContain("Tilda +1");
});

test("the culvert hatch leads from the sheltered court to the service landing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { Math.random = () => .99; });
  await load(page, { ...buildChapter5SaveState(), started: true, node: "culvert", view: "culvert" });
  await expect(choice(page, "ch5-enter-culvert")).toHaveCount(0);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("heavy iron grate");
  const before = await saved(page);
  await choice(page, "ch5-open-culvert-grate").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("Might Check:");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("a flat stone beneath the lower edge");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("stone Mara pushed beneath it");
  expect((await saved(page)).chapter5).toMatchObject({ node: "culvert", checks: { culvert: { stat: "Might", dc: 11, roll: 12, success: true } }, briarhold: { entry: null } });
  // The first chapter action updates checkpoint metadata, preserving gameplay state.
  expect((await saved(page)).player).toEqual({ ...before.player, checkpointLabel: "Briarhold Waystation" });
  await reload(page);
  await expect(choice(page, "ch5-open-culvert-grate")).toHaveCount(0);
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("stone Mara pushed beneath it");
  await choice(page, "ch5-enter-culvert").click();
  const map = page.getByTestId("ch5-painted-map");
  await expect(map).toHaveAttribute("data-map-position", "courtHatch");
  await expect(page.getByTestId("ch5-feedback")).toContainText("a short ladder leads up to a timber hatch");
  await expect(page.getByTestId("ch5-court-hatch")).toBeVisible();
  await expect(page.locator('[data-ch5-map-node="gathering"]')).toHaveCount(0);
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ entry: "culvert", alert: "quiet" });
  await reload(page);
  await expect(map).toHaveAttribute("data-map-position", "courtHatch");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-position", "h06");
  await page.getByRole("button", { name: "Move right", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-position", "h05");
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-position", "courtApproach");
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(map).toHaveAttribute("data-map-position", "landing");
  await expect(page.locator('[data-scene-id="ch5-service-landing"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("failed culvert lift stays blocked through reload and revisits, leaving the receiving gate usable", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .01; });
  await load(page, { ...buildChapter5SaveState(), started: true, node: "culvert", view: "culvert" });
  const before = await saved(page);
  await choice(page, "ch5-open-culvert-grate").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("The way through is blocked");
  const failed = (await saved(page)).chapter5.checks.culvert;
  expect(failed).toMatchObject({ stat: "Might", dc: 11, roll: 2, success: false });
  await reload(page);
  await page.evaluate(() => { Math.random = () => .99; });
  await expect(choice(page, "ch5-open-culvert-grate")).toHaveCount(0);
  await expect(choice(page, "ch5-enter-culvert")).toHaveCount(0);
  await go(page, "runoff"); await go(page, "culvert"); await inspect(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("caught beneath the stone lip");
  await expect(choice(page, "ch5-open-culvert-grate")).toHaveCount(0);
  await expect(choice(page, "ch5-enter-culvert")).toHaveCount(0);
  expect((await saved(page)).chapter5).toMatchObject({ checks: { culvert: failed }, briarhold: { entry: null, alert: "quiet" } });
  expect((await saved(page)).player).toEqual({ ...before.player, checkpointLabel: "Briarhold Waystation" });
  await go(page, "runoff"); await go(page, "ridge"); await go(page, "gate"); await inspect(page);
  await choice(page, "ch5-enter-precision").click();
  expect((await saved(page)).chapter5).toMatchObject({ node: "landing", checks: { culvert: failed, receiving: { success: true } },
    briarhold: { entry: "receiving-gate", alert: "quiet" } });
});

for (const success of [true, false]) {
  test(`receiving-gate check ${success ? "succeeds quietly" : "fails forward with suspicion"} and remains saved`, async ({ page }) => {
    await page.addInitScript((random) => { Math.random = () => random; }, success ? .99 : .01);
    await load(page, { ...buildChapter5SaveState(), started: true, node: "gate", view: "gate" });
    await choice(page, "ch5-enter-precision").click();
    await expect(page.locator('[data-scene-id="ch5-service-landing"]')).toBeVisible();
    await expect(page.getByTestId("ch5-scene-narrative")).toContainText("receiving wall");
    await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("culvert stair");
    expect((await saved(page)).chapter5).toMatchObject({ node: "landing", checks: { receiving: { success } }, briarhold: { entry: "receiving-gate", alert: success ? "quiet" : "suspicious" } });
    await reload(page);
    expect((await saved(page)).chapter5.checks.receiving.roll).toBe(success ? 12 : 2);
    await expect(choice(page, "ch5-enter-precision")).toHaveCount(0);
  });
}

test("receiving-gate assault enters after combat and keeps its declared alarm", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  await load(page, { ...buildChapter5SaveState(), started: true, node: "gate", view: "gate" }, true);
  await choice(page, "ch5-assault-gate").click();
  await expect(page.getByRole("dialog", { name: /Battle/ })).toContainText("2 of 2 enemies");
  await win(page);
  await expect(page.locator('[data-scene-id="ch5-service-landing"]')).toBeVisible();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("The receiving guards fall out of the fight");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("a thick stone pier");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("defeated gate detail");
  expect((await saved(page)).chapter5).toMatchObject({ node: "landing", pendingBattle: null, briarhold: { entry: "assault", alert: "alerted" } });
});

test("guide lamp choice preserves darkness or exposes the party to the occupied post, including after reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, spike({ node: "signalLanding", view: "signalLanding" }));
  const nextPage = page.getByTestId("ch5-next").and(page.locator(":enabled"));
  await page.removeLocatorHandler(nextPage);
  await choice(page, "ch5-uncover-gold").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Anything the Briars want shut");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("That light will show us on the stairs");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText(/False Order|Shaken|DC 11/);
  const inspectionBox = await page.getByTestId("ch5-feedback").boundingBox();
  expect(inspectionBox.y).toBeGreaterThanOrEqual(-1); expect(inspectionBox.y).toBeLessThan(844);
  await followStoryPages(page);
  const before = await saved(page);
  await choice(page, "ch5-leave-gold-closed").click();
  expect((await saved(page)).chapter5).toMatchObject({ view: null, goldChannelUncovered: true,
    briarhold: { lanternsRestored: false, alert: "quiet" } });
  await reload(page); await inspect(page);
  await expect(choice(page, "ch5-restore-gold")).toBeVisible();
  await page.removeLocatorHandler(nextPage);
  await choice(page, "ch5-restore-gold").click();
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
  await expect(page.getByTestId("ch5-feedback")).toContainText("On the landing!");
  await expect(page.getByTestId("ch5-feedback")).toContainText("Rowan turns his shield toward the stair");
  const outcomeBox = await page.getByTestId("ch5-feedback").boundingBox();
  expect(outcomeBox.y).toBeGreaterThanOrEqual(-1); expect(outcomeBox.y).toBeLessThan(844);
  const lit = await saved(page);
  expect(lit.chapter5).toMatchObject({ view: "signalLanding", pendingBattle: null,
    briarhold: { lanternsRestored: true, guardsDistracted: false, investigatorRemoved: "none" } });
  expect(lit.player).toEqual({ ...before.player, checkpointLabel: "Briarhold Waystation" });
  expect(lit.companion).toEqual(before.companion);
  await reload(page);
  await expect(choice(page, "ch5-restore-gold")).toHaveCount(0);
  await expect(choice(page, "ch5-leave-gold-closed")).toHaveCount(0);
  expect((await saved(page)).chapter5.briarhold).toEqual(lit.chapter5.briarhold);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("moving guards before lighting keeps the route quiet; recalling them to the lit stair reveals the party", async ({ page }) => {
  await load(page, spike({ node: "lanterns", view: "lanterns", signalOfficerDefeated: true, chartRead: true }));
  await panes(page, ["red", "amber", "blue"]); await choice(page, "ch5-transmit").click();
  await choice(page, "ch5-descend-signal-ladder").click();
  await go(page, "signalLanding"); await inspect(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("chairs at the post are empty");
  await choice(page, "ch5-uncover-gold").click();
  await choice(page, "ch5-restore-gold").click();
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ alert: "quiet", lanternsRestored: true, guardsDistracted: true });
  await expect(page.getByTestId("ch5-feedback")).not.toContainText("On the landing!");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "signal-landing-open");
  await reload(page);
  await choice(page, "ch5-climb-signal-ladder").click();
  await go(page, "lanterns"); await inspect(page);
  await panes(page, ["green", "green", "blue"]); await choice(page, "ch5-transmit").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("comes back from the receiving yard");
  await expect(page.getByTestId("ch5-alert")).toHaveText("Alert: Alerted");
  expect((await saved(page)).chapter5.briarhold).toMatchObject({ guardsDistracted: false, investigatorPending: false,
    investigatorRemoved: "none", invalidSignals: 0 });
});

test("hub descriptions and map names follow explored rooms across reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page, spike({ view: "hub" }));
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("office of some kind");
  await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText(/records room|signal platform|Crown Table/);
  await expect(page.locator('[data-ch5-map-node="ledger"]')).toHaveAttribute("title", "Upper workroom");
  await expect(page.locator('[data-ch5-map-node="signalLanding"]')).toHaveAttribute("title", "Narrow stair");
  await go(page, "ledger");
  await expect(page.getByRole("dialog", { name: "Records room", exact: true })).toBeVisible();
  await reload(page);
  await go(page, "hub");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("records room");
  await expect(page.locator('[data-ch5-map-node="ledger"]')).toHaveAttribute("title", "Records room");
  await expect(page.locator('[data-ch5-map-node="signalLanding"]')).toHaveAttribute("title", "Narrow stair");
  await go(page, "workshop"); await go(page, "signalLanding");
  await expect(page.getByRole("dialog", { name: "Signal tower landing", exact: true })).toBeVisible();
  await choice(page, "ch5-climb-signal-ladder").click();
  await go(page, "lanterns");
  await expect(page.getByRole("dialog", { name: "Signal deck", exact: true })).toBeVisible();
  await reload(page);
  await choice(page, "ch5-descend-signal-ladder").click();
  await go(page, "signalLanding");
  await go(page, "workshop"); await go(page, "hub");
  if (await choice(page, "ch5-hub-wait").isVisible()) {
    await choice(page, "ch5-hub-wait").click();
    await expect(page.getByTestId("ch5-scene-narrative")).not.toContainText("landing beneath the signal tower");
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
  } else await inspect(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("landing beneath the signal tower");
  await expect(page.locator('[data-ch5-map-node="crown"]')).toHaveCount(0);
  await expect(page.locator('[data-ch5-map-node="door"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("walking opens new scenes on phone, unchanged saved revisits skip, and Inspect still rereads", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?tools=1");
  await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await expect(page.getByTestId("ch5-painted-map")).toBeInViewport({ ratio: .65 });
  await choice(page, "ch5-follow-bearings").click();
  await choice(page, "ch5-mara-watch").click();
  await choice(page, "ch5-cross-ridge").click(); await back(page);
  const before = await saved(page);
  await page.locator('[data-ch5-map-node="ridge"]').click();
  await expect(page.getByRole("dialog", { name: "Ridge path", exact: true })).toBeFocused();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("root bank");
  await expect(page.getByTestId("ch5-feedback")).toHaveCount(0);
  const box = await page.getByTestId("ch5-scene-narrative").boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(-1); expect(box.y).toBeLessThan(844);
  await page.screenshot({ path: "test-results/ch5-auto-arrival-phone.png", fullPage: true });
  await page.keyboard.press("Escape"); await page.keyboard.press("s");
  await expect(page.getByTestId("ch5-painted-map")).toHaveAttribute("data-map-position", "a04");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  await page.keyboard.press("s");
  await expect(page.getByRole("dialog", { name: "Runoff streambed", exact: true })).toBeVisible();
  await page.keyboard.press("Escape"); await page.keyboard.press("w"); await page.keyboard.press("w");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  await expect(page.getByTestId("ch5-feedback")).toHaveCount(0);
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog", { name: "Ridge path", exact: true })).toBeVisible();
  await reload(page); await page.keyboard.press("Escape"); await page.keyboard.press("s"); await page.keyboard.press("s");
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "runoff");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  expect((await saved(page)).chapter5.seenScenes.ridge).toMatch(/^scene-v1:/);
  expect((await saved(page)).player).toEqual(before.player);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("returning with the shim automatically reopens the desk, while unrelated progress stays quiet", async ({ page }) => {
  await load(page, spike({ ledgerResolved: true, clerkFreed: true, hubPassages: 3 }));
  await go(page, "ledger");
  await expect(choice(page, "ch5-open-drawer")).toBeVisible();
  await back(page); await go(page, "hub"); await back(page); await go(page, "workshop");
  await choice(page, "ch5-resolve-workshop").click(); await choice(page, "ch5-take-shim").click();
  await back(page); await go(page, "hub"); await back(page); await go(page, "ledger");
  await expect(page.getByRole("dialog", { name: "Records room", exact: true })).toBeVisible();
  await choice(page, "ch5-open-drawer").click();
  await back(page); await go(page, "hub");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  await go(page, "ledger");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  await reload(page); await inspect(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("drawer stands open");
  await expect(choice(page, "ch5-open-drawer")).toHaveCount(0);
});

test("hub passages build suspense once, resume mid-encounter, and leave battle personnel and alert intact", async ({ page }) => {
  test.slow();
  const payload = fixture();
  payload.chapter5 = spike({ node: "landing", view: null });
  await importPayload(page, payload);
  const node = (id: string) => page.locator(`[data-ch5-map-node="${id}"]`);
  await node("hub").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("square stone pier");
  await back(page); await go(page, "ledger"); await back(page); await go(page, "hub");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("receiving foreman");
  await expect(choice(page, "ch5-back")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(choice(page, "ch5-hub-wait")).toBeVisible();
  await reload(page);
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("lamp");
  await choice(page, "ch5-hub-wait").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("hatch shuts");
  await back(page); await node("landing").click(); await back(page); await node("hub").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("long timber case");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Rowan draws Mara");
  await page.screenshot({ path: "test-results/ch5-hub-load-desktop.png", fullPage: true });
  await choice(page, "ch5-hub-cross").click();
  await expect(page.getByTestId("ch5-feedback")).toContainText("stone strip");
  await back(page); await go(page, "ledger"); await go(page, "hub");
  await expect(page.locator("[data-scene-id]")).toHaveCount(0);
  await expect(page.getByTestId("ch5-feedback")).toHaveCount(0);
  const after = await saved(page);
  expect(after.chapter5).toMatchObject({ hubPassages: 3, hubInterlude: null,
    briarhold: { alert: "quiet", investigatorRemoved: "none", guardsDistracted: false } });
  expect(after.player).toEqual({ ...payload.player, checkpointLabel: "Briarhold Waystation" });
});

test("the ledger reader keeps its place on map review and paginates without advancing the save", async ({page}, info) => {
  await page.removeLocatorHandler(page.getByTestId("ch5-next").and(page.locator(":enabled")));
  await load(page, spike({ node: "ledger", view: "ledger" }));
  const next = page.getByTestId("ch5-next");
  const beat = page.getByTestId("ch5-beat");
  const choiceButton = choice(page, "ch5-resolve-ledger");
  await expect(next).toBeVisible();
  await expect(choiceButton).toHaveCount(0);
  const before = (await saved(page)).chapter5;
  await page.screenshot({path: info.outputPath("ledger-page.png")});
  await next.click();
  const current = await beat.innerText();
  await page.getByRole("button",{name:"Map", exact:true}).click();
  await expect(page.getByTestId("ch5-painted-map")).toBeInViewport();
  await page.getByRole("button",{name:/Return to scene/}).click();
  await expect(beat).toBeFocused();
  expect(await beat.innerText()).toEqual(current);
  await page.getByRole("button",{name:"Enlarge scene"}).click();
  await page.keyboard.press("Escape");
  await expect(beat).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(beat).toContainText("Page 1 of");
  while (await next.isVisible()) await next.click();
  await expect(choiceButton).toBeVisible();
  await page.screenshot({path:info.outputPath("ledger-choices.png")});
  expect((await saved(page)).chapter5).toEqual(before);
});
