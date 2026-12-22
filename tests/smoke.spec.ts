import { desktopReview } from "./helpers/desktopReview";
import { expect, test } from "@playwright/test";

test("player title, saved adventures and character creation have no developer controls", async ({page}) => {
  await page.goto("/");
  const checkCopy = async () => expect(await page.locator("body").innerText()).not.toMatch(/playtest|preview|prototype|testing branches|dev tools|graybox/i);
  await expect(page.getByRole("button", {name:"New Adventure"})).toBeVisible();
  const settings = page.getByRole("button", {name:"Settings",exact:true});
  await expect(page.getByRole("button", {name:/Music Off/})).toHaveCount(0);
  await settings.click();
  await expect(page.getByRole("group", {name:"Settings"}).getByRole("button")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(settings).toHaveAttribute("aria-expanded","false");
  await checkCopy();
  await page.getByRole("button", {name:"Load Save Slot"}).click();
  await checkCopy();
  await page.getByRole("button", {name:"Close",exact:true}).click();
  await page.getByRole("button", {name:"New Adventure"}).click();
  await expect(page.getByRole("heading", {name:"Create your hero"})).toBeVisible();
  await checkCopy();
  await page.getByRole("button", {name:"Begin Chapter 1"}).click();
  await expect(page.getByTestId("open-adventure-menu")).toBeVisible();
  await checkCopy();
});

test("starts a new adventure and passes built-in QA checks", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const runtimeErrors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

  await page.addInitScript(() => window.localStorage.clear());
  await page.goto("/?tools=1");

  await expect(
    page.getByRole("heading", { name: "Lanterns of Briar Crown" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New Adventure" }).click();
  await page.getByRole("button", { name: "Begin Chapter 1" }).click();

  await expect(page.getByText("Hearthhollow, Dawn")).toBeVisible();
  await expect(page.getByText("has always known Hearthhollow")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Step into the morning" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Step into the morning" }).click();
  await expect(page.getByText("Goal: Speak with Elder Brynn")).toBeVisible();

  const mapStage = page.getByTestId("map-stage");
  const mapStatusOverlay = page.getByTestId("map-status-overlay");
  const heroToken = page.getByTestId("hero-token");
  await expect(mapStage).toBeVisible();
  await expect(mapStatusOverlay).toBeVisible();
  await expect(mapStatusOverlay).toHaveCSS("position", "static");
  await expect(mapStatusOverlay).toHaveCSS("pointer-events", "auto");
  const mapBox = await mapStage.boundingBox();
  const statusBox = await mapStatusOverlay.boundingBox();
  expect(mapBox).not.toBeNull();
  expect(statusBox).not.toBeNull();
  expect(statusBox!.y).toBeGreaterThanOrEqual(mapBox!.y);
  expect(statusBox!.y).toBeGreaterThanOrEqual(mapBox!.y + mapBox!.height);
  await expect(mapStage.getByTestId("map-background")).toBeVisible();
  await page.getByRole("button", {name: "Settings"}).click();
  await expect(page.getByRole("button", { name: /^Map Markers (On|Off)$/ })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(mapStage.locator('[data-map-marker="home_door"]')).toBeVisible();
  await expect(heroToken).toBeVisible();
  await expect(heroToken.getByTestId("hero-token-art")).toBeVisible();
  await expect(page.getByTestId("map-grid")).toHaveCount(0);
  await expect(mapStage.locator("text=?")).toHaveCount(0);
  await expect(mapStage.locator(".map-token:not(.has-artwork)")).toHaveCount(0);
  await expect(mapStage.locator(".map-token--npc.has-artwork")).toHaveCount(5);

  const getHeroBox = async () => {
    const box = await heroToken.boundingBox();
    expect(box).not.toBeNull();
    return box!;
  };

  const startBox = await getHeroBox();
  await page.getByTestId("move-right").click();
  await page.waitForTimeout(250);
  const rightBox = await getHeroBox();
  expect(rightBox.x).toBeGreaterThan(startBox.x);

  await page.getByTestId("move-right").click();
  await page.waitForTimeout(250);
  const secondRightBox = await getHeroBox();
  expect(secondRightBox.x).toBeGreaterThan(rightBox.x);
  await expect(page.getByRole("dialog", { name: "Sela of the Loom" })).toBeVisible();
  await page.getByRole("button", { name: "I'll be careful." }).click();

  await page.getByTestId("move-down").click();
  await page.waitForTimeout(250);
  const downBox = await getHeroBox();
  expect(downBox.y).toBeGreaterThan(secondRightBox.y);

  await page.getByTestId("move-up").click();
  await page.waitForTimeout(250);
  const upBox = await getHeroBox();
  expect(upBox.y).toBeLessThan(downBox.y);
  await expect(page.getByRole("dialog", { name: "Sela of the Loom" })).toBeVisible();
  await page.getByRole("button", { name: "I'll be careful." }).click();

  await page.getByTestId("move-left").click();
  await page.waitForTimeout(250);
  const leftBox = await getHeroBox();
  expect(leftBox.x).toBeLessThan(upBox.x);

  await page.getByTestId("move-up").click();
  await page.getByTestId("move-up").click();
  await expect(page.getByText("Step inside your cozy home?")).toBeVisible();
  await expect(page.getByTestId("dialogue-map-vignette")).toHaveAttribute(
    "aria-label",
    /Hearthhollow home entrance/,
  );
  await expect(page.getByTestId("dialogue-map-vignette").locator("img")).toHaveAttribute(
    "src",
    /hearthhollow-gameplay-map-v04/,
  );
  await expect(page.getByRole("dialog").getByText("🚪", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Stay outside" }).click();

  await page.getByTestId("move-down").click();
  await page.getByTestId("move-down").click();
  await page.getByTestId("move-down").click();
  await page.getByTestId("move-left").click();
  await page.getByTestId("move-left").click();
  await expect(page.getByText("Head into the potion shed?")).toBeVisible();
  await expect(page.getByTestId("dialogue-map-vignette")).toHaveAttribute(
    "aria-label",
    /potion shed/,
  );
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.getByText("Potion Shed", { exact: true })).toBeVisible();
  await desktopReview(page,"crafting");
  await expect(page.getByText("What it does", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Restores 10 HP", { exact: true })).toBeVisible();
  await expect(page.getByText("Restores 6 HP", { exact: true })).toBeVisible();
  await expect(page.getByText("Restores 4 HP", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  await page.getByRole("button", {name: "Save & Load"}).click();
  await page.getByRole("button", { name: "Save Slot" }).click();
  await expect(page.getByText("Saved adventures")).toBeVisible();
  await desktopReview(page,"saves");
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", {name: "Save & Load"}).click();
  await page.getByRole("button", { name: "Load Slot" }).click();
  await expect(page.getByText("Saved adventures")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByTestId("open-adventure-menu").click();
  await page.getByText("More", { exact: true }).click();
  await page.getByRole("button", { name: "Dev Tools" }).click();
  const visibleMovementNodeCount = await page.locator(".map-node-hitbox").count();
  await page.getByRole("button", { name: "Show Map Debug" }).click();
  await expect(page.getByTestId("map-debug-bounds")).toBeVisible();
  const debugNodes = page.locator(".map-node-hitbox.is-debug");
  expect(await debugNodes.count()).toBeGreaterThan(visibleMovementNodeCount);
  expect(await page.locator(".map-node-hitbox.is-debug.is-clickable").count()).toBeGreaterThan(0);
  expect(await page.locator(".map-node-hitbox.is-debug.is-unreachable").count()).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Hide Map Debug" }).click();
  await expect(page.getByTestId("map-debug-bounds")).toHaveCount(0);
  await page.getByRole("button", { name: "Run QA Checks" }).click();

  await expect(page.getByText("Hearthhollow map is rectangular")).toBeVisible();
  await expect(
    page.getByText("Hearthhollow tiles have metadata"),
  ).toBeVisible();
  await expect(page.getByText("Lantern Road map is rectangular")).toBeVisible();
  await expect(
    page.getByText("Lantern Road tiles have metadata"),
  ).toBeVisible();
  await expect(
    page.getByText("Hearthhollow placement tweaks are tuned"),
  ).toBeVisible();
  await expect(page.getByText("Bramblecross map is rectangular")).toBeVisible();
  await expect(
    page.getByText("Bramblecross tiles have metadata"),
  ).toBeVisible();
  await expect(
    page.getByText("Old Root Cellar map is rectangular"),
  ).toBeVisible();
  await expect(
    page.getByText("Old Root Cellar tiles have metadata"),
  ).toBeVisible();
  await expect(page.getByText("Shop item IDs exist")).toBeVisible();
  await expect(page.getByText("Recipe item IDs exist")).toBeVisible();
  await expect(
    page.getByText("Companion definitions are complete"),
  ).toBeVisible();
  await expect(
    page.getByText("Root Cellar uses walkable-only graph nodes"),
  ).toBeVisible();
  await expect(page.locator("text=⚠")).toHaveCount(0);
  await page.getByRole("button", { name: "Old Root Cellar" }).click();
  const moveCellar = async (direction: string) => {
    await page.getByTestId(`move-${direction}`).click();
    const sigilChoice = page.getByRole("button", {
      name: "Copy the sigil into your notes.",
    });
    if (await sigilChoice.isVisible().catch(() => false)) {
      await sigilChoice.click();
    }
    await page.waitForTimeout(120);
  };
  for (const direction of [
    "right",
    "right",
    "right",
    "right",
    "right",
    "right",
    "right",
    "down",
    "down",
    "down",
    "down",
    "right",
    "right",
    "right",
    "up",
    "up",
  ]) {
    await moveCellar(direction);
  }
  await expect(page.getByText("Briar Knot Warden")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Stand and fight." }),
  ).toBeVisible();
  expect(runtimeErrors).toEqual([]);
});

test("creator compares starting HP and portraits before starting Chapter 1", async ({ page }, info) => {
  test.setTimeout(90000);
  await page.goto("/");
  await page.getByRole("button", { name: "New Adventure" }).click();
  const races = page.getByRole("group", { name: "Race", exact: true }).getByRole("button");
  const portrait = page.getByTestId("hero-artwork").locator("img");
  const begin = page.getByRole("button", { name: "Begin Chapter 1" });
  await expect(races).toHaveCount(8);
  await expect(page.locator("#health")).toHaveText("30 HP");
  await page.getByRole("button", { name: /^Vitality/ }).focus();
  await expect(page.locator("#help")).toContainText("2 to your maximum HP");
  await races.first().press("ArrowRight");
  await expect(races.nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Reset hero" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Rowan");
  const images = new Set();
  for (const gender of ["Male", "Female"]) {
    await page.getByLabel("Gender").selectOption(gender);
    await races.first().click();
    const origins = page.getByRole("group", { name: "Human heritage" }).getByRole("button");
    for (const choice of [...await origins.all(), ...(await races.all()).slice(1)]) {
      await choice.click();
      images.add(await portrait.evaluate(async img => {
        await (img as HTMLImageElement).decode();
        return (img as HTMLImageElement).src;
      }));
    }
  }
  expect(images.size).toBe(22);
  for (const [width, height] of [[1280,720], [1366,768], [1440,900], [1920,1080], [390,844]]) {
    await page.setViewportSize({ width, height });
    for (const race of await races.all()) {
      await race.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width >= 1280) {
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(height);
        await expect(begin).toBeInViewport({ ratio: 1 });
      }
    }
    await races.filter({ hasText: "Mossback" }).click();
    await page.getByRole("button", { name: /^Vitality/ }).focus();
    await expect(page.locator("#health")).toHaveText("32 HP");
    if (width === 1280) await page.screenshot({ path: info.outputPath("creator.png") });
  }
  expect(await page.evaluate(() => localStorage.getItem("liams-game-prototype-v2"))).toBeNull();
  await begin.click();
  await expect(page.getByText("Rowan has always known Hearthhollow")).toBeVisible();
});

test("saved adventures protect overwrites and load selected slots", async ({page}, info) => {
  test.setTimeout(60000);
  const click = (name: string) => page.getByRole("button", {name, exact:true}).click();
  const open = async () => { await click("Save & Load"); await click("Save Slot"); };
  const slots = page.locator("[data-save-slot]");
  const modal = page.getByRole("dialog",{name:"Saved adventures"});
  await page.goto("/");
  await click("New Adventure");
  await click("Begin Chapter 1");
  await click("Step into the morning");
  await open();
  await expect(slots).toHaveCount(10);
  await slots.first().click();
  await page.getByLabel("Save name").fill("Hearthhollow morning");
  await click("Save adventure");
  await open();
  await expect(slots.first()).toContainText("Hearthhollow morning");
  await slots.first().click();
  await page.getByLabel("Save name").fill("Discard this");
  await click("Cancel");
  await expect(slots.first()).toContainText("Hearthhollow morning");
  await slots.first().click();
  await page.getByLabel("Save name").fill("The first bell");
  await click("Overwrite slot 1");
  await open();
  await click("Load");
  await expect(slots.first()).toContainText("The first bell");
  await expect(slots.last()).toBeDisabled();
  await expect(slots.last()).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath("live-saves.png")});
  await page.setViewportSize({width:390,height:844});
  expect(await modal.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
  await slots.first().click();
  await click("Load adventure");
  await expect(modal).toHaveCount(0);
  await expect(page.locator(".mobile-adventure-bar")).toBeVisible();
});

test("keyboard focus stays in the adventure menu and returns to its opener", async ({ page }) => {
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("New Adventure").click();
  await button("Begin Chapter 1").click();
  await button("Step into the morning").click();
  const opener = button("Open inventory");
  await opener.click();
  const menu = page.getByTestId("adventure-workspace");
  const close = button("Close Adventure Menu");
  await expect(close).toBeFocused();
  await menu.getByRole("button", { name: "Companion", exact: true }).click();
  await close.focus();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("button", { name: "Recipes", exact:true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await button("Save & Load").click();
  await button("Save Slot").click();
  await page.locator("[data-save-slot]").first().click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", {name:"Saved adventures"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button("Save & Load")).toBeFocused();
});
