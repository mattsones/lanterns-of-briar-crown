import { expect, test, type Page } from "@playwright/test";
import { followStoryPages } from "./helpers/chapter5Rooms";
test.beforeEach(async ({page}) => followStoryPages(page));
import { readFileSync } from "node:fs";
import { CH5_APPROACH_MAP, CH5_HUB_MAP, CH5_RESCUE_MAP } from "../src/data/chapter5Maps";
import { buildChapter5SaveState, type Chapter5SaveState } from "../src/game/chapter5Runtime";
import { parseDiskSaveText, STORAGE_KEY } from "../src/game/save";
import { choice } from "./helpers/saveFixtures";

const start = (): Chapter5SaveState => ({ ...buildChapter5SaveState(), started: true, view: null });
const room = (overrides: Partial<Chapter5SaveState> = {}): Chapter5SaveState => ({ ...start(), node: "grille", lioSeen: true,
  briarhold: { ...start().briarhold, entry: "culvert", innerDoorOpened: true }, ...overrides });
async function load(page: Page, s: Chapter5SaveState, companionHP?: number) {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-4-complete.json", "utf8")).payload;
  payload.chapter5 = s; payload.player.level = 5;
  if (companionHP !== undefined) payload.companion.hp = companionHP;
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "chapter5-art.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
}
const saved = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
async function reload(page: Page) { await page.reload(); await page.getByRole("button", { name: "Continue Checkpoint", exact: true }).click(); }
const frame = (page: Page) => page.getByTestId("ch5-painted-map");
async function loaded(page: Page) { await expect.poll(() => page.getByTestId("ch5-map-background").evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth), { timeout: 15_000 }).toBe(2048); }

for (const preset of [{ name: "desktop", width: 1280, height: 720, mapWidth: 870, token: 52 },
  { name: "phone390", width: 390, height: 844, mapWidth: 332, token: 32 },
  { name: "phone430", width: 430, height: 932, mapWidth: 372, token: 32 }]) {
  for (const kind of ["approach", "hub", "rescue"] as const) test(`${kind} painting uses the master crop and hero scale at ${preset.name}`, async ({ page }) => {
    await page.setViewportSize(preset);
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
    await load(page, kind === "approach" ? start() : kind === "hub" ? room({ node: "hub" }) : room());
    await loaded(page);
    expect(await page.getByTestId("ch5-map-background").evaluate(image => getComputedStyle(image).filter)).toBe("none");
    const layout = kind === "approach" ? CH5_APPROACH_MAP : kind === "hub" ? CH5_HUB_MAP : CH5_RESCUE_MAP;
    await expect(frame(page)).toHaveAttribute("data-map-id", layout.id);
    const map = await frame(page).boundingBox(); const hero = await page.getByTestId("ch5-hero-token").boundingBox();
    expect(map.width).toBeCloseTo(preset.mapWidth, 0);
    expect(map.height).toBeCloseTo(preset.mapWidth * layout.bounds[3] / layout.bounds[2], 0);
    expect(hero.width).toBeCloseTo(preset.token, 0); expect(hero.height).toBeCloseTo(preset.token, 0);
    const point = layout.nodes[kind === "approach" ? "overlook" : kind === "hub" ? "hub" : "grille"].point;
    expect(hero.x + hero.width / 2).toBeCloseTo(map.x + (point[0] - layout.bounds[0]) / layout.bounds[2] * map.width, 0);
    expect(hero.y + hero.height * .7).toBeCloseTo(map.y + (point[1] - layout.bounds[1]) / layout.bounds[3] * map.height, 0);
    await expect(page.getByTestId("ch5-map-paths")).toHaveCount(0);
    await expect(page.getByLabel("Show paths")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Map Markers (On|Off)$/ })).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await frame(page).screenshot({ path: `test-results/ch5-art-${kind}-${preset.name}.png` });
    expect(errors).toEqual([]);
  });
}

test("the marker toggle hides Chapter 5 map dots and keeps directional movement", async ({ page }) => {
  await load(page, start());
  const toggle = page.getByRole("button", { name: /^Map Markers (On|Off)$/ });
  await expect(frame(page).locator('[data-ch5-map-node="ridge"] .map-marker-dot')).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Map Markers Off");
  await expect(frame(page).locator(".map-marker-dot")).toHaveCount(0);
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "a01");
  await reload(page);
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Map Markers On");
  await expect(frame(page).locator('[data-ch5-map-node="ridge"] .map-marker-dot')).toBeVisible();
});

test("the painted main floor follows the guide and guard states", async ({ page }) => {
  const base = room({ node: "door", lioSeen: false });
  await load(page, base);
  await loaded(page);
  await expect(frame(page)).toHaveAttribute("data-guide-light", "closed");
  await expect(page.locator('[data-ch5-actor^="inner-post-guard"]')).toHaveCount(2);
  await load(page, { ...base, briarhold: { ...base.briarhold, lanternsRestored: true, guardsDistracted: true } });
  await loaded(page);
  await expect(frame(page)).toHaveAttribute("data-guide-light", "open");
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /briarhold-hub-open/);
  await expect(page.locator('[data-ch5-actor^="inner-post-guard"]')).toHaveCount(0);
});

test("phone footsteps and reciprocal controls survive reload before the next story anchor", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await load(page, start());
  const before = await saved(page);
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "a01");
  await expect(page.getByRole("button", { name: "Inspect", exact: true })).toBeDisabled();
  await reload(page);
  await expect(frame(page)).toHaveAttribute("data-map-position", "a01");
  expect((await saved(page)).player).toEqual({ ...before.player, checkpointLabel: "Briarhold Waystation" });
  await page.keyboard.press("ArrowUp"); await expect(frame(page)).toHaveAttribute("data-map-position", "overlook");
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "ridge");
  await expect(page.locator('[data-scene-id="ch5-ridge"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Back to the path", exact: true })).toHaveCount(0);
  await page.keyboard.press("ArrowDown"); await expect(frame(page)).toHaveAttribute("data-map-position", "a04");
  await page.keyboard.press("ArrowUp"); await expect(frame(page)).toHaveAttribute("data-map-position", "ridge");
});

test("Mara and the companion enter the chamber only after crossing the gallery", async ({ page }) => {
  await load(page, room({ node: "door", mapWaypoint: "r00", lioSeen: false }));
  const allies = page.locator('[data-ch5-actor="mara"], [data-ch5-actor="companion"]');
  const checkPosition = async (position: string, count = 0) => {
    await expect(frame(page)).toHaveAttribute("data-map-position", position);
    await expect(allies).toHaveCount(count);
  };
  await checkPosition("r00");
  await page.keyboard.press("ArrowUp");
  await checkPosition("grille");
  await choice(page, "ch5-recognize-lio").click();
  await page.keyboard.press("ArrowDown");
  await checkPosition("r00");
  await page.keyboard.press("ArrowDown");
  await checkPosition("r01");
  await page.keyboard.press("ArrowRight");
  await checkPosition("r02", 2);
  // Left pages back while the gallery scene has focus. Return to map controls first.
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await page.keyboard.press("ArrowLeft");
  await checkPosition("r01");
});

test("the east aisle connects to the cells through the escape door in both directions", async ({ page }) => {
  await load(page, room({ node: "crown", brackenDefeated: true, carriageStage: "rescued" }));
  const step = async (direction: string, position: string) => {
    await page.getByRole("button", { name: "Move " + direction, exact: true }).click();
    await expect(frame(page)).toHaveAttribute("data-map-position", position);
  };
  await step("right", "r06");
  for (const [out, back] of [["down", "up"], ["right", "left"]]) {
    await step(out, "escapeDoor");
    await step("down", "cells");
    await step("up", "escapeDoor");
    await step(back, "r06");
  }
  await step("left", "crown");
});

test("the first grille sight gates the room and the gallery exits onto the painted main floor", async ({ page }) => {
  await load(page, room({ lioSeen: false, view: "grille" }));
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "first-grille-sight");
  await expect(page.locator('[data-ch5-map-node="crown"]')).toBeDisabled();
  await choice(page, "ch5-recognize-lio").click();
  await page.getByRole("button", { name: "Move down", exact: true }).click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "r00");
  await page.getByRole("button", { name: "Move up", exact: true }).click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "grille");
  await page.locator('[data-ch5-map-node="crown"]').click();
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "crown");
  await expect(page.locator('[data-ch5-actor="mara"]')).toBeAttached();
  await page.locator('[data-ch5-map-node="door"]').click();
  await expect(frame(page)).toHaveAttribute("data-map-id", "briarholdHub");
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "door");
});

test("guide light, the cart, loot and cell occupants follow the saved rescue states on phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const dark = room({ node: "carriage", view: "carriage", brackenDefeated: true });
  await load(page, dark, 0); await loaded(page);
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /rescue-closed/);
  await expect(page.getByTestId("ch5-brake-rod")).toHaveCount(0);
  await expect(page.getByTestId("ch5-cart")).toHaveAttribute("data-state", "released");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "cart-rescue");
  await expect(page.locator('[data-ch5-actor="companion"]')).toHaveCount(0);
  for (const id of ["bracken", "sentry", "guard-west", "guard-east"]) await expect(page.locator(`[data-ch5-actor="${id}"]`)).toHaveCount(0);
  await expect(page.locator('[data-ch5-actor="fallen-sentry"]')).toHaveCount(0);
  await expect(page.getByTestId("ch5-escape-door")).toHaveAttribute("data-state", "closed-after-flight");
  const lit = { ...dark, briarhold: { ...dark.briarhold, lanternsRestored: true } };
  await load(page, lit); await loaded(page);
  await expect(page.getByTestId("ch5-map-background")).toHaveAttribute("src", /rescue-open/);
  await expect(page.getByTestId("ch5-cart").locator("path, circle, rect")).toHaveCount(0);
  await choice(page, "ch5-rescue-step").click();
  await expect(page.getByTestId("ch5-cart")).toHaveAttribute("data-state", "caught");
  await expect(page.getByTestId("ch5-scene-art")).toHaveCount(0);
  const stoppedY = Number((await page.getByTestId("ch5-cart").getAttribute("transform")).match(/54\.8 ([\d.]+)/)[1]);
  expect(21.5 - (stoppedY + .6)).toBeCloseTo(.7);
  await reload(page); await expect(page.getByTestId("ch5-cart")).toHaveAttribute("data-state", "caught");
  await choice(page, "ch5-rescue-step").click();
  await expect(page.locator('[data-ch5-actor="lio"]')).toBeAttached();
  await expect(page.getByTestId("ch5-cart")).toHaveAttribute("data-state", "braked");
  await choice(page, "ch5-rescue-step").click();
  await expect(page.getByTestId("ch5-cart")).toHaveAttribute("data-state", "freed");
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "immediate-reunion");
  await expect(page.locator('[data-ch5-actor="lio"]')).toHaveCount(0);
  await expect(page.getByTestId("ch5-fallen-sabre")).toBeAttached();
  await choice(page, "ch5-continue-rescue").click(); await page.locator('[data-ch5-map-node="crown"]').click();
  await choice(page, "ch5-take-bracken-loot").click();
  await expect(page.getByTestId("ch5-fallen-sabre")).toHaveCount(0);
  await page.locator('[data-ch5-map-node="cells"]').click();
  await expect(page.locator('[data-ch5-actor="far-cell-prisoner"]')).toBeAttached();
  await expect(page.locator('[data-ch5-actor="near-cell-prisoner"]')).toHaveCount(0);
  await expect(page.getByTestId("ch5-cell-bundle")).toHaveCount(0);
  await choice(page, "ch5-open-cells").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveAttribute("data-art-key", "adjoining-cells");
  await choice(page, "ch5-free-warden").click();
  await expect(page.getByTestId("ch5-scene-art")).toHaveCount(0);
  await expect(page.getByTestId("ch5-cell-bars")).toHaveAttribute("data-state", "open");
  await expect(page.locator('[data-ch5-actor="far-cell-prisoner"]')).toHaveCount(0);
  await frame(page).screenshot({ path: "test-results/ch5-art-rescue-open-cleanup-phone.png" });
});

test("a missing map image preserves landmark controls and saved navigation", async ({ page }) => {
  await page.route("**/*briarhold-approach-v05*", route => route.abort());
  await load(page, start());
  await expect(frame(page)).toHaveAttribute("data-map-art", "fallback");
  await expect(page.getByTestId("ch5-map-paths")).toBeAttached();
  await page.locator('[data-ch5-map-node="ridge"]').click();
  await expect(page.getByTestId("chapter5-spike")).toHaveAttribute("data-ch5-node", "ridge");
  expect((await saved(page)).chapter5.briarhold.entry).toBeNull();
});

test("the opening begins on the road and the silent climb reaches the off-road shelter", async ({ page }) => {
  await page.goto("/?tools=1"); await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "opening");
  await expect(page.getByTestId("ch5-map-location")).toHaveText("The road below Briarhold");
  const scene = page.getByTestId("ch5-scene-art");
  await expect(scene).toHaveAttribute("data-art-key", "signal-window");
  await expect.poll(() => scene.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await choice(page, "ch5-follow-bearings").click();
  await choice(page, "ch5-mara-watch").click();
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("Watch where the lamp goes");
  await expect(scene).toHaveCount(0);
  await choice(page, "ch5-cross-ridge").click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "overlook");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("The shelter's roof has fallen");
  await expect(scene).toHaveAttribute("data-art-key", "same-night-approach");
  await expect.poll(() => scene.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1600);
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 430, height: 932 }]) {
    await page.setViewportSize(viewport);
    const bounds = await scene.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect((await saved(page)).chapter5.recoveryUsed).toBe(false);
});

test("a missing narrative image leaves the story and its choices usable", async ({ page }) => {
  await page.route("**/*same-night-approach-v02*", route => route.abort());
  await page.goto("/?tools=1");
  await page.getByRole("button", { name: "Begin Chapter 5 Playtest", exact: true }).click();
  await expect(page.getByTestId("ch5-scene-narrative")).toBeVisible();
  await choice(page, "ch5-follow-bearings").click();
  await choice(page, "ch5-mara-watch").click();
  await choice(page, "ch5-cross-ridge").click();
  await expect(frame(page)).toHaveAttribute("data-map-position", "overlook");
  await expect(page.getByTestId("ch5-scene-narrative")).toContainText("The shelter's roof has fallen");
  await expect(page.getByTestId("ch5-scene-art")).toHaveCount(0);
});

for (const success of [true, false]) test(`the culvert grate ${success ? "opens" : "wedges"} after its saved attempt`, async ({ page }) => {
  await page.addInitScript(roll => { Math.random = () => roll; }, success ? .99 : .01);
  await load(page, { ...start(), node: "culvert", view: "culvert" });
  await expect(page.getByTestId("ch5-culvert-grate")).toHaveAttribute("data-state", "closed");
  await choice(page, "ch5-open-culvert-grate").click();
  await expect(page.getByTestId("ch5-culvert-grate")).toHaveAttribute("data-state", success ? "open" : "wedged");
  await reload(page);
  await expect(page.getByTestId("ch5-culvert-grate")).toHaveAttribute("data-state", success ? "open" : "wedged");
  expect((await saved(page)).chapter5.briarhold.entry).toBeNull();
});

test("the legacy near-cell porter disappears when freed", async ({ page }) => {
  const oldCells = room({ node: "cells", view: "cells", brackenDefeated: true, carriageStage: "rescued", cellsOpened: true, porterAtWorkshop: false });
  await load(page, oldCells);
  await expect(page.locator('[data-ch5-actor="near-cell-prisoner"]')).toBeAttached();
  await expect(page.getByTestId("ch5-cell-bundle")).toHaveCount(0);
  await choice(page, "ch5-free-porter").click();
  await expect(page.locator('[data-ch5-actor="near-cell-prisoner"]')).toHaveCount(0);
  await reload(page); await expect(page.getByTestId("ch5-cell-bundle")).toHaveCount(0);
});
