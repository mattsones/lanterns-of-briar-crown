import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { buildVisitedMap } from "../src/game/map";
import { parseDiskSaveText, SAVE_SLOTS_KEY, STORAGE_KEY } from "../src/game/save";
import { buildDefaultFlags, buildPlayer } from "../src/game/state";
import { CHAPTER_4_CHOICE_IDS } from "../src/story/chapter4";
import { CHAPTER_1_STORY } from "../src/story/chapter1";
import { choice, continueCheckpoint } from "./helpers/saveFixtures";

test("the cellar report mentions only the optional discoveries the hero examined", () => {
  for (const readCellarSigil of [true, false]) for (const readCellarMural of [true, false]) {
    const report = CHAPTER_1_STORY.reportBack.playerReportMessages("Liam", { readCellarMural, readCellarSigil })[0].text;
    expect(report.includes("root sigil")).toBe(readCellarSigil);
    expect(report.includes("route mural")).toBe(readCellarMural);
    expect(report).toContain("sealed iron door");
  }
});

test("the first listening hood offers a one-time party rest after the ambush", async ({page}) => {
  const payload = parseDiskSaveText(readFileSync(
    new URL("../public/saves/chapter-3-complete.json", import.meta.url), "utf8",
  )).payload;
  payload.region = "listeningPostOne";
  payload.position = { x: 0, y: 2 };
  payload.flags = { ...payload.flags, chapterFourStarted: true, gatewrightMet: true,
    underwayEntered: true, foldedMapAttempted: true, foldedMapDecoded: true,
    underwayDetourDecisionMade: true, underwayAmbushCleared: true };
  payload.player.hp = 1;
  payload.companion.hp = payload.companion.maxHp - 2;
  await continueCheckpoint(page, payload);
  for (let i = 0; i < 6; ++i) await page.getByTestId("move-right").click();
  await choice(page, CHAPTER_4_CHOICE_IDS.beginListeningMile).click();
  await page.getByRole("button", {name: /Rest beside the hood/}).click();
  await page.getByTestId("move-left").click();
  await page.getByTestId("move-right").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", {name: "Save & Load"}).click();
  await page.getByRole("button", {name: "Save Slot", exact: true}).click();
  await page.locator("[data-save-slot=\"1\"]").click();
  await page.getByTestId("slot-confirm").click();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!)[0].payload, SAVE_SLOTS_KEY);
  expect(saved.flags.listeningMileFirstHoodHeard).toBe(true);
  expect(saved.player.hp).toBe(9);
  expect(saved.companion.hp).toBe(saved.companion.maxHp);
});

for (const success of [true, false]) {
  test(`mural Wit ${success ? "success" : "miss"} carries forward to the survey table`, async ({ page }) => {
    const fixture = () => parseDiskSaveText(readFileSync(
      new URL("../public/saves/chapter-3-complete.json", import.meta.url), "utf8",
    )).payload;
    const cellar = fixture();
    cellar.player = buildPlayer({ name: "Liam", gender: "Male", raceId: "human", humanHeritageId: "rainroot", appearanceId: "default" });
    cellar.region = "rootCellar";
    cellar.position = { x: 3, y: 4 };
    cellar.visited.rootCellar = buildVisitedMap("rootCellar", 3, 4, 2);
    cellar.flags = { ...buildDefaultFlags(), enteredRootCellar: true };
    await page.addInitScript((win) => { Math.random = () => win ? .98 : .01; }, success);
    await continueCheckpoint(page, cellar);
    await page.getByTestId("move-left").click();
    await page.getByRole("button", { name: /Study the hidden route pattern/ }).click();
    await expect(page.getByRole("dialog")).toContainText(success ? "Success" : "Complication");
    await page.getByRole("button", { name: "Step back from the mural." }).click();
    await page.getByRole("button", {name: "Save & Load"}).click();
    await page.getByRole("button", {name: "Save Slot", exact: true}).click();
    await page.locator("[data-save-slot=\"1\"]").click();
    await page.getByTestId("slot-confirm").click();
    const { flags, player } = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!)[0].payload, SAVE_SLOTS_KEY);
    expect(player.xp).toBe(cellar.player.xp + 6);
    expect(flags.cellarMuralUnderstood).toBe(success);

    const station = fixture();
    station.region = "underwaySurveyStation";
    station.position = { x: 9, y: 2 };
    station.flags = { ...station.flags, chapterFourStarted: true, gatewrightMet: true,
      underwayEntered: true, surveyStationReached: true,
      readCellarMural: flags.readCellarMural, cellarMuralUnderstood: flags.cellarMuralUnderstood };
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, JSON.stringify(station)]);
    await page.getByRole("button", {name: "Save & Load"}).click();
    await page.getByRole("button", {name: "Title", exact: true}).click();
    await page.getByRole("button", {name: "Continue Checkpoint"}).click();
    await page.getByRole("button", {name: "Inspect", exact: true}).click();
    await choice(page, CHAPTER_4_CHOICE_IDS.openFoldedMap).click();
    await expect(page.getByTestId("folded-map-sheet")).toBeVisible();
    const clue = page.getByText("Recall the Bramblecross cellar mural");
    if (success) {
      await clue.click();
      await expect(page.getByText(/fold the left edge halfway in/)).toBeVisible();
    } else await expect(clue).toHaveCount(0);
  });
}
