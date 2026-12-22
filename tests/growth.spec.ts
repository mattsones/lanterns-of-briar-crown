import { desktopReview } from "./helpers/desktopReview";
import { test, expect } from "@playwright/test";
import { followStoryPages } from "./helpers/chapter5Rooms";
test.beforeEach(async ({page}) => followStoryPages(page));
import { readFileSync } from "node:fs";
import { HERO_GROWTH_OPTIONS, STAT_ORDER } from "../src/data/character";
import { COMPANION_OPTIONS } from "../src/data/companions";
import { buildDefaultCompanion } from "../src/game/state";
import { getHeroGrowthArtwork } from "../src/data/growthArtwork";
import { applyHeroGrowth, customGrowth } from "../src/game/growth";
import { getHeroXpTarget } from "../src/game/progression";
import { parseDiskSaveText, STORAGE_KEY } from "../src/game/save";
import { buildChapter5SaveState } from "../src/game/chapter5Runtime";
import { continueCheckpoint } from "./helpers/saveFixtures";

function fixture() {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-2-playtest.json", "utf8")).payload;
  payload.player.xp = getHeroXpTarget(payload.player.level)! + 1;
  payload.player.hp -= 7;
  return payload;
}

test("all 66 pairs are legal, match presets and preserve prior HP and equipment", () => {
  const { player } = fixture();
  const target = getHeroXpTarget(player.level)!;
  expect(HERO_GROWTH_OPTIONS.flatMap(p => Object.keys(p.bonuses)).sort()).toEqual([...STAT_ORDER].sort());
  const pairs = STAT_ORDER.flatMap((a, i) => STAT_ORDER.slice(i + 1).map(b => [a, b]));
  expect(pairs).toHaveLength(66);
  for (const pair of pairs) {
    const result = applyHeroGrowth(player, target, customGrowth(pair)!);
    const gain = pair.includes("Vitality") ? 6 : 4;
    expect(result).toEqual({
      ...player, xp: 1, level: player.level + 1, hp: player.hp + gain, maxHp: player.maxHp + gain,
      baseStats: Object.fromEntries(STAT_ORDER.map(s => [s, player.baseStats[s] + Number(pair.includes(s))])),
    });
    expect(applyHeroGrowth(result, target, customGrowth(pair)!)).toBe(result);
  }
  for (const preset of HERO_GROWTH_OPTIONS) {
    expect(applyHeroGrowth(player, target, preset)).toEqual(
      applyHeroGrowth(player, target, customGrowth(Object.keys(preset.bonuses))!)
    );
  }
  for (const invalid of [[], ["Will"], ["Wit", "Wit"], ["Wit", "Luck"], ["Wit", "Will", "Heart"]]) {
    expect(customGrowth(invalid)).toBeNull();
  }
});

test("Tilda at 69 XP catches up once and retains her level after a named save", async ({ page }) => {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
  const { id, name, maxHp, role, style, icon } = COMPANION_OPTIONS.tilda;
  payload.companion = { ...buildDefaultCompanion(), id, name, maxHp, role, style, icon, hp: 7, recruited: true, xp: 69 };
  payload.flags.companionChoice = "tilda";
  payload.flags.tildaStatus = "recruited";
  await page.clock.install();
  await continueCheckpoint(page, payload);
  const notice = page.getByTestId("companion-growth-notice");
  await expect(notice).toContainText("Tilda Quickstep reached level 3");
  await expect(notice).toContainText("+2 maximum HP");
  await page.clock.fastForward(5100);
  await expect(notice).toHaveCount(0);
  const button = (label: string) => page.getByRole("button", { name: label, exact: true });
  async function checkMenu() {
    await page.getByRole("button", { name: /Open Adventure Menu/ }).click();
    await button("Companion").click();
    const menu = page.getByRole("dialog");
    await expect(menu.getByText("Skirmisher • Lv 3")).toBeVisible();
    await expect(menu.getByText("Companion XP: 69 / 75")).toBeVisible();
    await expect(menu.getByText("9/16", { exact: true })).toBeVisible();
    await button("Close Adventure Menu").click();
  }
  await checkMenu();
  await page.getByRole("button", {name: "Save & Load"}).click();
  await button("Save Slot").click();
  await page.locator("[data-save-slot=\"1\"]").click();
  await page.getByTestId("slot-confirm").click();
  await page.reload();
  await button("Load Save Slot").click();
  await page.locator("[data-save-slot=\"1\"]").click();
  await page.getByTestId("slot-confirm").click();
  await expect(button("Save & Load")).toBeVisible();
  await expect(notice).toHaveCount(0);
  await checkMenu();
});

test("court rest teaches a clasp and a confirmed specialization survives the checkpoint", async ({ page }) => {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
  const { id, name, maxHp, role, style, icon } = COMPANION_OPTIONS.tilda;
  payload.companion = { ...buildDefaultCompanion(), id, name, maxHp, role, style, icon, hp: 7, recruited: true, xp: 120 };
  payload.flags.companionChoice = "tilda";
  payload.flags.tildaStatus = "recruited";
  const start = buildChapter5SaveState();
  payload.chapter5 = { ...start, started: true, node: "gathering", view: "gathering", lioSeen: true,
    brackenDefeated: true, carriageStage: "rescued", milestoneAwarded: true,
    briarhold: { ...start.briarhold, entry: "culvert", innerDoorOpened: true },
    ledgerResolved: true, clerkFreed: true, workshopResolved: true, workshopResolution: "surrendered",
    evidence: ["transfer-ledger", "genuine-office-instruction", "false-seals", "examiner-transfer-record"],
    cellsOpened: true, porterFreed: true, wardenFreed: true, examinerLeadLearned: true, siblingsReunited: true };
  await page.goto("/");
  const button = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
  const resume = async () => { await page.reload(); await button("Continue Checkpoint").click(); };
  const open = async () => { await button(/Open Adventure Menu/).click(); await button("Companion").click(); };
  const checkpoint = async (save: typeof payload) => page.evaluate(({ key, save }) =>
    localStorage.setItem(key, JSON.stringify(save)), { key: STORAGE_KEY, save });
  await checkpoint({ ...payload, chapter5: { ...payload.chapter5, node: "carriage", view: "carriage" } });
  await resume();
  await open();
  await expect(page.getByTestId("adventure-workspace")).toContainText("once the danger has passed");
  await expect(button(/^Duelist/)).toHaveCount(0);
  await checkpoint(payload);
  await resume();
  await page.locator('[data-choice-id="ch5-rest-party"]').click();
  await expect(page.getByTestId("clasp-lesson")).toContainText("The Second Thought");
  await desktopReview(page,"lesson");
  await page.setViewportSize({width:1280,height:720});
  await open();
  await expect(page.getByTestId("clasp-lesson")).toHaveCount(0);
  await expect(button(/Choose a path/)).toBeInViewport({ratio:1});
  await page.screenshot({path:test.info().outputPath("companion-five.png")});
  await expect(page.locator(".ally-training")).toContainText("Road endurance");
  await expect(page.locator(".ally-hint")).toHaveAttribute("aria-hidden", "true");
  await button(/Agility and Precision checks/).click();
  await expect(page.getByRole("dialog", {name:"Training details"})).toContainText("Keep the two highest dice");
  await page.screenshot({path:test.info().outputPath("companion-aid.png")});
  await button("Back to training").click();
  await button("Earlier levels").click();
  await button(/Learned The Second Thought/).click();
  await expect(page.getByRole("dialog", {name:"Training details"})).toContainText("partial dodge");
  await page.keyboard.press("Escape");
  await button(/Choose a path/).click();
  await expect(button(/^Duelist/)).toBeInViewport({ratio:1});
  await expect(button(/^Trickrunner/)).toBeInViewport({ratio:1});
  if (process.env.DESKTOP_REVIEW) {
    await button(/^Duelist/).waitFor();
    await desktopReview(page,"specialization");
  }
  await button(/^Duelist/).click();
  await button(/^Trickrunner/).click();
  await expect(button("Confirm Trickrunner")).toBeInViewport({ratio:1});
  await button("Confirm Trickrunner").click();
  await expect(button(/^Duelist/)).toHaveCount(0);
  await resume();
  await open();
  await button("Earlier levels").click();
  await expect(button(/Learned The Second Thought/)).toBeVisible();
  await button("Back to training").click();
  await expect(page.getByTestId("adventure-workspace")).toContainText("Trickrunner");
  await page.screenshot({path:test.info().outputPath("companion-trained.png")});
  await button(/Level 5.*Trickrunner/i).click();
  await expect(page.getByRole("dialog", {name:"Training details"})).toContainText("Pocket Tricks");
  await button("Back to training").click();
  await page.setViewportSize({width:390,height:844});
  await expect(button(/Level 5.*Trickrunner/i)).toBeVisible();
  expect(await page.locator(".adventure-workspace-content").evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await expect(button(/^Duelist/)).toHaveCount(0);
});

test("a missing Finesse painting preserves the feather and the selectable preset", async ({page}) => {
  await page.route("**/level-up-finesse-*.png*", route => route.abort());
  await continueCheckpoint(page, fixture());
  const card = page.getByRole("button", { name: /^Finesse/ });
  await expect(card).toContainText("🪶");
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
});

for (const width of [390, 1280]) {
  test(`all six growth cards fit the panel at ${width}px and remain selectable`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await continueCheckpoint(page, fixture());
    const modal = page.getByRole("dialog", { name: "Level Up!" });
    const cards = modal.getByRole("group", { name: "Growth presets" }).getByRole("button");
    await expect(cards).toHaveCount(6);
    const paintings = HERO_GROWTH_OPTIONS.filter(option => getHeroGrowthArtwork(option.artwork));
    await expect(modal.locator("img")).toHaveCount(paintings.length);
    await modal.evaluate(async el => Promise.all(Array.from(el.querySelectorAll("img"), img => img.decode())));
    await modal.screenshot({path: `review-output/growth-${width}.png`, animations: "disabled"});
    for (const card of await cards.all()) {
      await card.click();
      await expect(card).toHaveAttribute("aria-pressed", "true");
      expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await expect(modal.getByRole("button", { name: /Confirm growth/ })).toBeInViewport();
    }
  });
}

test("phone preview can change from a preset to two custom attributes before committing once", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  const payload = fixture();
  await continueCheckpoint(page, payload);
  const modal = page.getByRole("dialog", { name: "Level Up!" });
  const button = (name: RegExp) => modal.getByRole("button", { name });
  const confirm = button(/Confirm growth/);
  await expect(confirm).toBeDisabled();
  // The saved Briarweave Vest adds 2 max HP without healing on load.
  await button(/^Fortitude/).click();
  await expect(modal).toContainText("HP 39/48 → 45/54");
  await expect(modal).toContainText("Strike ");
  await button(/^Customize/).click();
  await button(/^Agility/).click();
  await expect(confirm).toBeDisabled();
  await button(/^Charm/).click();
  await expect(button(/^Wit/)).toBeDisabled();
  await button(/^Agility/).click();
  await expect(confirm).toBeDisabled();
  await button(/^Wit/).click();
  await expect(modal).toContainText("HP 39/48 → 43/52");
  expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await confirm.click();
  await expect(modal).toHaveCount(0);
  const status = page.getByLabel("Adventure status and menu");
  await expect(status).toContainText("Lv 4");
  await expect(status).toContainText("43/52 HP");
});
