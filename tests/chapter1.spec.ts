import { desktopReview } from "./helpers/desktopReview";
import { expect, test } from "@playwright/test";
import { buildDefaultCompanion, buildDefaultFlags, buildPlayer } from "../src/game/state";
import { buildVisitedMap } from "../src/game/map";
import { MAPS } from "../src/data/maps";
import { STORAGE_KEY, SAVE_SLOTS_KEY } from "../src/game/save";
import { fitFieldGear } from "./helpers/fieldGear";

function buildChapterOneClimaxCheckpoint() {
  const player = buildPlayer({
    name: "Liam",
    gender: "Male",
    raceId: "human",
    humanHeritageId: "rainroot",
    appearanceId: "default",
  });
  player.level = 3;
  player.maxHp = 140;
  player.hp = 140;
  player.inventory = { ...player.inventory, old_hatchet: 1, healing_fizzpop: 3 };
  player.equipment.weapon = "old_hatchet";

  const companion = {
    ...buildDefaultCompanion(),
    recruited: true,
    id: "rowan",
    name: "Rowan Reedshield",
    hp: 60,
    maxHp: 60,
    style: "guardian",
    command: "Attack Freely",
    icon: "🛡️",
    role: "Guardian",
  };

  return {
    screen: "play",
    chapterId: 1,
    player,
    region: "rootCellar",
    position: { x: 9, y: 4 },
    visited: {
      rootCellar: buildVisitedMap("rootCellar", 9, 4, 10),
      bramblecross: buildVisitedMap("bramblecross", 6, 8, 10),
    },
    companion,
    guestNpc: null,
    flags: {
      ...buildDefaultFlags(),
      metElder: true,
      gotSmithGift: true,
      beatGateBattle: true,
      reportedSatchelToElder: true,
      metNix: true,
      foundRuinNote: true,
      clearedWildBattle: true,
      reachedBramblecross: true,
      enteredBramblecross: true,
      readBoard: true,
      ennaBriefed: true,
      watchEvidenceRead: true,
      gotDungeonLead: true,
      enteredRootCellar: true,
      companionChosen: true,
      companionChoice: "rowan",
    },
    quest: {
      title: "Investigate the Old Root Cellar",
      description: "Find what is using the old ways beneath Bramblecross.",
    },
    toast: "Loaded Chapter 1 climax checkpoint.",
  };
}

function buildPostWardenDoorCheckpoint(companionHp: number) {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  return {
    ...checkpoint,
    position: { x: 10, y: 4 },
    visited: {
      ...checkpoint.visited,
      rootCellar: buildVisitedMap("rootCellar", 10, 4, 3),
    },
    companion: {
      ...checkpoint.companion,
      hp: companionHp,
    },
    flags: {
      ...checkpoint.flags,
      beatCellarBoss: true,
    },
  };
}

function buildPostBoarElderCheckpoint() {
  const player = buildPlayer({
    name: "Liam",
    gender: "Male",
    raceId: "human",
    humanHeritageId: "rainroot",
    appearanceId: "default",
  });
  player.inventory = { ...player.inventory, old_hatchet: 1 };
  player.equipment.weapon = "old_hatchet";

  return {
    screen: "play",
    chapterId: 1,
    player,
    region: "hearthhollow",
    position: { x: 6, y: 4 },
    visited: {
      hearthhollow: buildVisitedMap("hearthhollow", 6, 4, 10),
    },
    companion: buildDefaultCompanion(),
    guestNpc: null,
    flags: {
      ...buildDefaultFlags(),
      metElder: true,
      elderGavePurse: true,
      homeStashClaimed: true,
      gotSmithGift: true,
      beatGateBattle: true,
      reportedSatchelToElder: false,
    },
    quest: {
      title: "Bring Lio's Satchel to Elder Brynn",
      description: "Show Brynn what the boar carried.",
    },
    toast: "Loaded post-boar report checkpoint.",
  };
}

function buildWellCheckpoint() {
  const checkpoint = buildPostBoarElderCheckpoint();
  return {
    ...checkpoint,
    position: { x: 5, y: 4 },
    flags: {
      ...checkpoint.flags,
      beatGateBattle: false,
      wellVisited: false,
    },
    quest: {
      title: "Explore Hearthhollow",
      description: "Walk through the village square.",
    },
  };
}

function buildRoadCampCheckpoint() {
  const checkpoint = buildPostBoarElderCheckpoint();
  checkpoint.player.hp = checkpoint.player.maxHp - 7;
  checkpoint.position = { x: 5, y: 4 };
  checkpoint.flags.reportedSatchelToElder = true;
  return {
    ...checkpoint,
    region: "lanternRoad",
    visited: {
      lanternRoad: buildVisitedMap("lanternRoad", 5, 4, 10),
    },
    quest: {
      title: "Find What Happened to Lio Brindle",
      description: "Follow Lantern Road toward Bramblecross.",
    },
  };
}

function buildWorriedTravelerCheckpoint() {
  const checkpoint = buildRoadCampCheckpoint();
  checkpoint.position = { x: 5, y: 6 };
  checkpoint.flags.sawRoadCamp = true;
  checkpoint.visited = {
    lanternRoad: buildVisitedMap("lanternRoad", 5, 6, 10),
  };
  return checkpoint;
}

function buildBramblecrossInvestigationCheckpoint() {
  const checkpoint = buildPostBoarElderCheckpoint();
  return {
    ...checkpoint,
    region: "bramblecross",
    position: { x: 6, y: 3 },
    visited: {
      bramblecross: buildVisitedMap("bramblecross", 6, 3, 10),
    },
    flags: {
      ...checkpoint.flags,
      reportedSatchelToElder: true,
      metNix: true,
      foundRuinNote: true,
      clearedWildBattle: true,
      reachedBramblecross: true,
      enteredBramblecross: true,
      ennaBriefed: true,
      watchEvidenceRead: true,
      readBoard: true,
      gotDungeonLead: false,
    },
    quest: {
      title: "Speak with Captain Hollis",
      description: "Ask Hollis about the Old Root Cellar.",
    },
  };
}

test("the village well dialogue only opens on the first visit", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildWellCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-right").click();
  await expect(page.getByRole("dialog", { name: "Village Well" })).toBeVisible();
  await expect(page.locator('[data-map-marker="well"]')).toHaveCount(0);
  await expect(page.getByTestId("dialogue-feedback")).toContainText("XP +3");
  await page.getByRole("button", { name: "Respect local infrastructure." }).click();

  await page.getByTestId("move-left").click();
  await page.getByTestId("move-right").click();
  await expect(page.getByRole("dialog", { name: "Village Well" })).toHaveCount(0);

  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Village Well" })).toHaveCount(0);
  await expect(
    page.getByText("The village well continues to sit exactly where you left it."),
  ).toBeVisible();
});

test("the cellar marks hidden-path enemies but not the guardian painted into the map", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.position = { x: 8, y: 5 };
  checkpoint.visited.rootCellar = buildVisitedMap("rootCellar", 8, 5, 12);
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await expect(page.locator('.map-token[title="Rustroot Skulk"] .map-token-enemy')).toHaveAttribute(
    "src",
    /rustroot-skulk/,
  );
  await expect(page.locator('.map-token[title="Cellar Guardian"]')).toHaveCount(0);
});

test("the forged-order reveal happens when the satchel is returned to Elder Brynn", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildPostBoarElderCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await expect(page.getByText("Goal: Bring Lio's Satchel to Elder Brynn")).toBeVisible();
  await page.getByTestId("move-up").click();

  const elderDialogue = page.getByRole("dialog", { name: "Elder Brynn" });
  await expect(elderDialogue).toContainText("This did not come from the Crown");
  await expect(elderDialogue).toContainText("false order to the watch in Bramblecross");
  await page
    .getByRole("button", { name: "I'll report it in Bramblecross and look for Lio." })
    .click();

  await expect(page.getByText("Goal: Find What Happened to Lio Brindle")).toBeVisible();
});

test("the south gate departure is an internal pause with a stay option", async ({ page }) => {
  const checkpoint = buildPostBoarElderCheckpoint();
  checkpoint.position = { x: 6, y: 8 };
  checkpoint.flags.reportedSatchelToElder = true;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-down").click();
  const gateDialogue = page.getByRole("dialog", { name: "South Gate" });
  await expect(gateDialogue).toContainText("Deep breath. Am I really ready for this?");
  await expect(gateDialogue).not.toContainText("Brynn");
  await expect(gateDialogue).not.toContainText("Mara");
  await expect(
    page.getByRole("button", { name: "Take a deep breath and step onto Lantern Road." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Not yet. Stay in Hearthhollow." }).click();
  await expect(gateDialogue).toHaveCount(0);
});

for (const outcome of ["clear", "scrape", "protected", "fragile"]) test(`Lantern Road binding always preserves the vest and survival: ${outcome}`, async ({ page }) => {
  const payload = buildRoadCampCheckpoint();
  payload.position = { x: 10, y: 4 };
  if (outcome === "protected") payload.player = fitFieldGear(payload.player, "briarproof_weave");
  payload.player.baseStats.Precision = outcome === "clear" ? 10 : 1;
  payload.player.hp = outcome === "fragile" ? 1 : 8;
  await page.addInitScript(({ key, value }) => {
    Math.random = () => 0;
    localStorage.setItem(key, JSON.stringify(value));
  }, { key: STORAGE_KEY, value: payload });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-right").click();
  await page.getByRole("button", { name: /reach through the thorns/ }).click();
  await page.getByRole("button", {name: "Save & Load"}).click();
  await page.getByRole("button", { name: "Save Slot", exact: true }).click();
  await page.locator("[data-save-slot=\"1\"]").click();
  await page.getByTestId("slot-confirm").click();
  const after = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!)[0].payload, SAVE_SLOTS_KEY);
  expect(after.flags.openedWildChest).toBe(true);
  expect(after.player.inventory.briar_vest).toBe((payload.player.inventory.briar_vest ?? 0) + 1);
  expect(after.player.inventory.treated_root_fiber ?? 0).toBe((payload.player.inventory.treated_root_fiber ?? 0) + Number(outcome === "clear"));
  expect(after.player.hp).toBe({ clear: 8, scrape: 6, protected: 7, fragile: 1 }[outcome]);
});

test("road camp actions return to the camp and report what happened", async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .8; });
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildRoadCampCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-right").click();
  let campDialogue = page.getByRole("dialog", { name: "Road Camp" });
  await expect(campDialogue).toBeVisible();

  await page.getByRole("button", { name: "Rest", exact: true }).click();
  await expect(campDialogue).toBeVisible();
  await expect(page.getByTestId("dialogue-feedback")).toContainText(
    "recovers 7 HP",
  );
  await expect(page.getByTestId("dialogue-feedback")).toContainText(
    "Checkpoint saved at Road Camp.",
  );

  const savedHp = await page.evaluate((key) => {
    const payload = JSON.parse(window.localStorage.getItem(key) || "null");
    return { hp: payload.player.hp, maxHp: payload.player.maxHp };
  }, STORAGE_KEY);
  expect(savedHp.hp).toBe(savedHp.maxHp);

  await page.getByRole("button", { name: "Craft", exact: true }).click();
  await expect(page.getByText("Camp Crafting", { exact: true })).toBeVisible();
  const brew = page.locator('[data-recipe-id="healing_fizzpop"]');
  await expect(brew).toContainText("Moonmint · 1 held / 1 needed");
  await expect(brew).toContainText("Healing Fizzpop in pack · 0");
  await expect(brew.getByRole("button")).toBeInViewport({ ratio: 1 });
  await page.screenshot({path:test.info().outputPath("camp.png")});
  await brew.getByRole("button", { name: "Brew Healing Fizzpop" }).click();
  await expect(brew).toContainText("Moonmint · 0 held / 1 needed");
  await expect(brew).toContainText("Healing Fizzpop in pack · 1");
  await expect(brew.getByRole("button")).toBeDisabled();
  await page.getByRole("button", { name: "Close", exact: true }).click();

  campDialogue = page.getByRole("dialog", { name: "Road Camp" });
  await expect(campDialogue).toBeVisible();
  await expect(page.getByTestId("dialogue-feedback")).toContainText(
    "You craft Healing Fizzpop ×1",
  );
  await expect(page.getByRole("button", { name: "Rest", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Leave camp", exact: true })).toBeVisible();
});

test("crafting misses preserve one ingredient or make a weaker tonic", async ({ page }) => {
  const checkpoint = buildRoadCampCheckpoint();
  checkpoint.player.baseStats.Craft = 3;
  checkpoint.player.inventory.moonmint = 2;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(({ key, value }) => {
    Math.random = () => .01;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, { key: STORAGE_KEY, value: checkpoint });
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-right").click();
  await page.getByRole("button", { name: "Craft", exact: true }).click();
  await page.locator('[data-recipe-choice="trail_snack"]').click();
  const snack = page.locator('[data-recipe-id="trail_snack"]');
  await expect(snack).toContainText("92% chance");
  await snack.getByRole("button").click();
  await expect(snack).toContainText("Moonmint · 1 held / 2 needed");
  await expect(snack.getByRole("button")).toBeDisabled();
  const brew = page.locator('[data-recipe-id="healing_fizzpop"]');
  await page.locator('[data-recipe-choice="healing_fizzpop"]').click();
  await expect(brew).toContainText("83% chance");
  await brew.getByRole("button").click();
  await expect(brew.getByRole("status")).toContainText("Complication");
  await expect(brew).toContainText("Healing Fizzpop in pack · 0");
  await expect(brew).toContainText("Bubblecap Mushroom · 0 held / 1 needed");
  await expect(page.locator('[data-recipe-choice="bubbleburst_tonic"]')).toContainText("1 in pack");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("narrow combat keeps party status beside actions without duplicate health meters", async ({ page }) => {
  const checkpoint = buildPostBoarElderCheckpoint();
  checkpoint.position = { x: 6, y: 8 };
  checkpoint.flags.beatGateBattle = false;
  checkpoint.flags.reportedSatchelToElder = false;
  checkpoint.visited = {
    hearthhollow: buildVisitedMap("hearthhollow", 6, 8, 10),
  };

  await page.setViewportSize({ width: 430, height: 932 });
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.addInitScript(()=>localStorage.setItem("briar.animateChecks","on"));
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-down").click();
  await page
    .getByRole("button", { name: "Stand and fight before it reaches the square." })
    .click();

  const dock = page.getByTestId("battle-action-dock");
  await expect(dock).toBeVisible();
  await expect(page.locator("dialog.skill-dice")).toHaveCount(0);
  await expect(dock.getByText("Liam HP", { exact: true })).toHaveCount(0);
  await expect(dock.getByText("Bramble Boar HP", { exact: true })).toHaveCount(0);
  await expect(dock.getByRole("button", { name: /Strike/ })).toBeVisible();
  await expect(dock.getByRole("button", { name: /Focus Step/ })).toBeVisible();

  await dock.scrollIntoViewIfNeeded();
  const box = await dock.boundingBox();
  expect(box).not.toBeNull();
  expect((box?.y || 0) + (box?.height || 0)).toBeLessThanOrEqual(932);
});

test("inventory cards stay readable instead of squeezing into narrow columns", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.player.inventory = {
    ...checkpoint.player.inventory,
    turnipwood_blade: 1,
    briar_vest: 1,
  };

  await page.setViewportSize({ width: 894, height: 900 });
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("open-adventure-menu-mobile").click();
  await page.getByRole("button", { name: "Inventory" }).click();

  await page.getByRole("button",{name:"Filter by Equipment"}).click();
  const equipmentGrid = page.getByTestId("inventory-grid").first();
  const cards = equipmentGrid.getByTestId("inventory-item-card");
  await expect(cards).toHaveCount(3);
  const firstBox = await cards.nth(0).boundingBox();
  const secondBox = await cards.nth(1).boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  expect(firstBox?.width || 0).toBeGreaterThan(320);
  await expect(page.getByRole("complementary",{name:"Selected item"})).toBeInViewport({ratio:1});
  expect(secondBox?.y || 0).toBeGreaterThan((firstBox?.y || 0) + (firstBox?.height || 0));
});

test("field restorative items can heal the active companion without healing Liam", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.companion.hp = 8;
  checkpoint.companion.maxHp = 18;
  checkpoint.player.inventory.healing_fizzpop = 2;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button", { name: "Inventory", exact: true }).click();

  const itemCard = page
    .getByTestId("inventory-item-card")
    .filter({ hasText: "Healing Fizzpop" });
  await expect(itemCard).toContainText("×2");
  await itemCard.click();
  const detail=page.getByRole("complementary",{name:"Selected item"});
  await expect(
    detail.getByRole("button", { name: "Use Healing Fizzpop on Liam" }),
  ).toBeDisabled();
  await detail
    .getByRole("button", {
      name: "Give Healing Fizzpop to Rowan Reedshield",
    })
    .click();

  await expect(itemCard).toContainText("×1");
  await expect(
    detail.getByRole("button", {
      name: "Give Healing Fizzpop to Rowan Reedshield",
    }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Companion", exact: true }).click();
  await expect(page.getByText("18/18", { exact: true })).toBeVisible();
});

test("the exploration shell keeps the map primary and opens menus in a drawer", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  const mapBox = await page.getByTestId("map-stage").boundingBox();
  const railBox = await page.getByRole("complementary", { name: "Adventure status" }).boundingBox();
  expect(mapBox).not.toBeNull();
  expect(railBox).not.toBeNull();
  expect(mapBox?.width || 0).toBeGreaterThan((railBox?.width || 0) * 2);
  await expect(page.getByTestId("adventure-workspace")).toHaveCount(0);

  for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await expect(page.getByTestId("open-adventure-menu")).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId("move-right")).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(height);
  }
  for (const [shortcut, tab] of [["Open inventory", "Inventory"], ["Open quest journal", "Quests"]]) {
    await page.getByRole("button", { name: shortcut }).click();
    await expect(page.getByTestId("adventure-workspace").getByRole("button", { name: tab, exact: true })).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Escape");
  }
  await page.keyboard.press("m");
  const workspace = page.getByTestId("adventure-workspace");
  await expect(workspace).toBeVisible();
  await expect(page.getByTestId("map-stage")).toBeVisible();
  await workspace.getByRole("button", { name: "Character", exact: true }).click();
  await expect(workspace.getByText("Attributes",{exact:true})).toBeVisible();
  await workspace.getByRole("button", { name: "Close Adventure Menu" }).click();
  await expect(workspace).toHaveCount(0);
});

test("desktop adventure tabs and save slots share the inventory width", async ({ page }, info) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildBramblecrossInvestigationCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  const workspace = page.getByTestId("adventure-workspace");
  for (const [width, height] of [[1280, 720], [1920, 1080]]) {
    await page.setViewportSize({width, height});
    await page.getByRole("button", { name: "Open inventory" }).click();
    const menuWidth = Math.round(Math.min(width * .96, 1400));
    for (const name of ["Inventory","Character","Quests","Equipment","Battle Pouch","Companion","Recipes"]) {
      await workspace.getByRole("button", {name, exact:true}).click();
      await expect(workspace.getByRole("heading", {name, level:2, exact:true}).first()).toBeVisible();
      await expect(workspace.getByText(/^Opening adventure menu/)).toHaveCount(0);
      expect(await workspace.evaluate(el => el.offsetWidth)).toBe(menuWidth);
      expect(await workspace.locator(".adventure-workspace-content").evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      if (process.env.MENU_REVIEW) await page.screenshot({path:info.outputPath(name+"-"+width+".png")});
    }
    await page.keyboard.press("Escape");
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
    await page.getByRole("button", {name:"Save & Load"}).click();
    await page.getByRole("button", {name:"Save Slot", exact:true}).click();
    const slots = page.getByRole("dialog",{name:"Saved adventures"});
    await expect(slots).toBeVisible();
    expect(await slots.evaluate(el => el.offsetWidth)).toBe(menuWidth);
    await page.keyboard.press("Escape");
  }
});

test("phone exploration uses a bottom status bar and full-width menu sheet", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();

  await page.setViewportSize({ width: 430, height: 932 });
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  const mobileBar = page.getByLabel("Adventure status and menu");
  await expect(mobileBar).toBeVisible();
  await expect(page.getByLabel("Map movement controls")).toBeVisible();
  const barBox = await mobileBar.boundingBox();
  expect((barBox?.y || 0) + (barBox?.height || 0)).toBeLessThanOrEqual(932);

  await page.getByTestId("open-adventure-menu-mobile").click();
  const workspace = page.getByTestId("adventure-workspace");
  await expect(workspace).toBeVisible();
  const workspaceBox = await workspace.boundingBox();
  expect(workspaceBox?.width || 0).toBeGreaterThanOrEqual(420);
  expect(workspaceBox?.height || 0).toBeLessThanOrEqual(932 * 0.9);
  await workspace.getByRole("button", { name: "Close Adventure Menu" }).click();
});

test("the worried traveler portrait and testimony show that the false seal fooled him", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildWorriedTravelerCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-right").click();
  let travelerDialogue = page.getByRole("dialog", { name: "Worried Traveler" });
  await expect(travelerDialogue).toBeVisible();
  await expect(
    travelerDialogue.getByRole("img", { name: "Portrait of a worried road traveler" }),
  ).toBeVisible();
  await expect(travelerDialogue).toContainText("royal crown pressed into red wax");
  await expect(travelerDialogue).toContainText("road was under Crown inspection");

  await page.getByRole("button", { name: "Did you get a look at the order?" }).click();
  travelerDialogue = page.getByRole("dialog", { name: "Worried Traveler" });
  await expect(travelerDialogue).toContainText("The royal crown was pressed right into the red wax");
  await expect(travelerDialogue).toContainText("So I trusted it");
  await expect(travelerDialogue).toContainText("A Crown seal is supposed to mean somebody responsible has named a real danger");
  await expect(travelerDialogue).toContainText("the seal was the only responsible-looking thing about them");
  await expect(travelerDialogue).not.toContainText("copied the shape of command");
  await expect(travelerDialogue).not.toContainText("too clean");
  await expect(
    travelerDialogue.getByRole("img", { name: "Portrait of a worried road traveler" }),
  ).toBeVisible();
});

test("the worried traveler moves from the road to the camp after Liam sends him there", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildWorriedTravelerCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await expect(page.locator('.map-token[title="Road Traveler"]')).toHaveCount(1);
  await page.getByTestId("move-right").click();
  await page
    .getByRole("button", {
      name: "I found a camp north of the road. Head there and keep low.",
    })
    .click();

  await expect(page.locator('.map-token[title="Road Traveler"]')).toHaveCount(0);
  await expect(page.getByTestId("map-npc-token-worried-traveler-camp")).toBeVisible();
  await page.getByTestId("move-up").click();
  await page.getByTestId("move-up").click();
  await expect(page.getByRole("dialog", { name: "Road Camp" })).toContainText(
    "The traveler you guided here sits near the coals",
  );
});

test("Bramblecross points the player to the watchhouse and aligns the notice board", async ({ page }) => {
  const mayorCheckpoint = buildBramblecrossInvestigationCheckpoint();
  mayorCheckpoint.position = { x: 4, y: 3 };
  mayorCheckpoint.flags.ennaBriefed = false;
  mayorCheckpoint.flags.watchEvidenceRead = false;
  mayorCheckpoint.flags.readBoard = false;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: mayorCheckpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-down").click();
  const mayorDialogue = page.getByRole("dialog", { name: "Mayor Anwen" });
  await expect(mayorDialogue).toContainText("Enna inside the watchhouse");
  await expect(mayorDialogue).toContainText("north end of the square");
  await page.getByRole("button", { name: "I'll find Enna in the watchhouse." }).click();

  await page.getByTestId("move-up").click();
  await page.getByTestId("move-right").click();
  await page.getByTestId("move-right").click();
  await page.getByTestId("move-down").click();
  await page.getByTestId("move-down").click();
  await page.getByTestId("move-right").click();
  let boardDialogue = page.getByRole("dialog", { name: "Notice Board" });
  await expect(boardDialogue).toBeVisible();
  await expect(boardDialogue).not.toContainText("the seal is copied too cleanly");

  await boardDialogue
    .getByRole("button", {
      name: "Collect the cellar notices and copied route order.",
    })
    .click();

  boardDialogue = page.getByRole("dialog", { name: "Notice Board" });
  await expect(boardDialogue).toBeVisible();
  await expect(boardDialogue).toContainText(
    "You collect the cellar reports and copied route order for the case.",
  );
  await expect(
    boardDialogue.getByRole("button", {
      name: "Collect the cellar notices and copied route order.",
    }),
  ).toHaveCount(0);
  await expect(
    boardDialogue.getByRole("button", { name: "Take Ada's missing-crate notice." }),
  ).toBeVisible();
  await boardDialogue
    .getByRole("button", { name: "Take Ada's missing-crate notice." })
    .click();

  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  boardDialogue = page.getByRole("dialog", { name: "Notice Board" });
  await expect(boardDialogue).toContainText("Two gaps break up the paper storm");
  await expect(
    boardDialogue.getByRole("button", {
      name: "Collect the cellar notices and copied route order.",
    }),
  ).toHaveCount(0);
  await expect(
    boardDialogue.getByRole("button", { name: "Take Ada's missing-crate notice." }),
  ).toHaveCount(0);
  await expect(
    boardDialogue.getByRole("button", { name: "Step away from the board." }),
  ).toBeVisible();
});

test("Mayor Anwen stops warning about the cellar after the Chapter 1 report", async ({ page }) => {
  const mayorCheckpoint = buildBramblecrossInvestigationCheckpoint();
  mayorCheckpoint.position = { x: 4, y: 3 };
  mayorCheckpoint.flags.chapterOneClear = true;
  mayorCheckpoint.flags.chapterReported = true;
  mayorCheckpoint.flags.chapterTwoStarted = true;
  mayorCheckpoint.flags.chapterTwoBriefed = true;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: mayorCheckpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-down").click();

  const mayorDialogue = page.getByRole("dialog", { name: "Mayor Anwen" });
  await expect(mayorDialogue).toContainText("looks west instead of toward the cellar");
  await expect(mayorDialogue).toContainText("Follow the Westroot lead");
  await expect(mayorDialogue).not.toContainText("Go carefully");
});

test("Hollis explains why the cellar notices matter before sending anyone below", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.flags.readBoard = false;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-up").click();
  await page.getByRole("button", { name: "Enter" }).click();
  const watchhouse = page.getByRole("dialog", { name: "Inside the Watchhouse" });
  await expect(watchhouse).toContainText("a closed door farther down the hall");
  await expect(watchhouse).not.toContainText("Edden's door");
  await expect(watchhouse).not.toContainText("A focused interior scene.");
  await expect(page.getByTestId("watchhouse-enna").getByRole("img", { name: "Portrait of Enna" })).toBeVisible();
  await expect(page.getByTestId("watchhouse-hollis").getByRole("img", { name: "Portrait of Captain Hollis" })).toBeVisible();
  for (const artKey of [
    "watchhouse-card-lio-satchel",
    "watchhouse-card-planted-order",
    "watchhouse-card-willow-seal",
    "watchhouse-card-root-cellar",
    "briar-crown-mark",
  ]) {
    await expect(page.locator(`[data-art-key="${artKey}"]`)).toBeVisible();
  }
  await expect(
    page.locator('[data-art-key="watchhouse-card-willow-seal"] img'),
  ).toHaveAttribute("src", /willowmark-seal-v02/);
  await page.getByRole("button", { name: "Talk with Hollis" }).click();

  const hollisDialogue = page.getByRole("dialog", { name: "Captain Hollis" });
  await expect(hollisDialogue).toContainText("collect every notice about it");
  await expect(hollisDialogue).toContainText("Edden came back badly shaken");
  await expect(hollisDialogue).toContainText("The other two did not");
  await expect(hollisDialogue).toContainText("the full shape of this");
  await page.getByRole("button", { name: "I'll collect every cellar notice, then come back." }).click();
  await expect(watchhouse).toContainText("Edden's door");
});

test("the incomplete Watchhouse case wall uses evidence art and a deliberate empty state", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.flags.ennaBriefed = false;
  checkpoint.flags.watchEvidenceRead = false;
  checkpoint.flags.heardAboutEdden = false;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-up").click();
  await page.getByRole("button", { name: "Enter" }).click();

  await expect(page.locator('[data-art-key="watchhouse-card-missing-porters"]')).toBeVisible();
  await expect(page.locator('[data-art-key="watchhouse-card-copied-orders"]')).toBeVisible();
  await expect(page.locator('[data-art-key="watchhouse-card-supply-delays"]')).toBeVisible();
  await expect(page.getByText("Awaiting field evidence", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Inside the Watchhouse" })).not.toContainText("📦");
});

test("the Root Cellar fog opens whole rooms while passages stay narrow", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.position = { x: 1, y: 5 };
  checkpoint.visited.rootCellar = {
    "1,4": true,
    "1,5": true,
    "1,6": true,
    "2,5": true,
  };

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await expect(page.locator('[data-fog-area="route-mural-room"]')).toHaveCount(1);
  await expect(page.locator('[data-fog-area="cellar-cache-room"]')).toHaveCount(0);

  await page.getByTestId("move-down").click();
  await expect(page.locator('[data-fog-area="cellar-cache-room"]')).toHaveCount(1);
  await expect(page.locator('[data-fog-area="guardian-vault"]')).toHaveCount(0);
});

test("the Lantern Road ambush catches the player on the road corridor", async ({ page }) => {
  const checkpoint = buildRoadCampCheckpoint();
  checkpoint.position = { x: 6, y: 6 };
  checkpoint.flags.foundRuinNote = true;
  checkpoint.flags.clearedWildBattle = false;
  checkpoint.visited = {
    lanternRoad: buildVisitedMap("lanternRoad", 6, 6, 10),
  };

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-right").click();
  let ambushDialogue = page.getByRole("dialog", { name: "Roadside Ambush" });
  await expect(ambushDialogue).toBeVisible();
  await expect(ambushDialogue).toContainText("waiting to ambush whoever carried the order east");
  await page.getByRole("button", { name: "Try to run and draw them away." }).click();
  await page.getByRole("button", { name: "Retreat for now." }).click();

  await page.getByTestId("move-right").click();
  ambushDialogue = page.getByRole("dialog", { name: "Roadside Ambush" });
  await expect(ambushDialogue).toBeVisible();
});

test("Hollis recommends the inn and personally leads the player into the cellar", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildBramblecrossInvestigationCheckpoint() },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-up").click();
  await page.getByRole("button", { name: "Enter" }).click();
  await expect(page.locator('[data-art-key="watchhouse-case-wall"]')).toBeVisible();
  await page.getByRole("button", { name: "Talk with Hollis" }).click();
  await page.getByRole("button", { name: "I'll investigate the Root Cellar." }).click();

  let hollisDialogue = page.getByRole("dialog", { name: "Captain Hollis" });
  await expect(hollisDialogue).toContainText("rather not send another person below alone");
  await expect(hollisDialogue).toContainText("Bramblecross Inn");
  await expect(
    page.getByRole("button", { name: "I'll recruit someone at the Bramblecross Inn first." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "I'll recruit someone at the Bramblecross Inn first." })
    .click();

  await page.getByRole("button", { name: "Talk with Hollis" }).click();
  await page.getByRole("button", { name: "I'm ready to go below." }).click();
  hollisDialogue = page.getByRole("dialog", { name: "Captain Hollis" });
  await expect(hollisDialogue).toContainText("Rowan, Tilda, and Moss");
  await page.getByRole("button", { name: "I'll go alone. Take me to the cellar." }).click();

  await expect(page.getByText(/Hollis leads you behind the watchhouse/)).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Old Root Cellar" })).toHaveCount(0);
  await expect(page.getByTestId("map-stage")).toBeVisible();
});

test("the Root Sigil uses the recent-mark crop of the cellar evidence master", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.position = { x: 3, y: 1 };
  checkpoint.visited.rootCellar = buildVisitedMap("rootCellar", 3, 1, 2);
  checkpoint.flags.readCellarSigil = false;
  checkpoint.flags.readCellarMural = false;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-right").click();
  await expect(page.getByRole("dialog", { name: "Root Sigil" })).toBeVisible();
  await expect(page.locator('[data-art-key="root-cellar-sigil"]')).toBeVisible();
});

test("the Route Mural uses the older-history crop of the cellar evidence master", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.position = { x: 3, y: 4 };
  checkpoint.visited.rootCellar = buildVisitedMap("rootCellar", 3, 4, 2);
  checkpoint.flags.readCellarMural = false;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();

  await page.getByTestId("move-left").click();

  await expect(page.getByRole("dialog", { name: "Route Mural" })).toBeVisible();
  await expect(page.locator('[data-art-key="root-cellar-mural"]')).toBeVisible();
});

test("the Companion menu connects every battle order to its named ability", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.companion = {
    ...checkpoint.companion,
    id: "tilda",
    name: "Tilda Quickstep",
    hp: 14,
    maxHp: 14,
    style: "skirmisher",
    role: "Skirmisher",
  };
  checkpoint.flags.companionChoice = "tilda";

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button", { name: "Companion", exact: true }).click();

  await expect(page.getByRole("img", { name: "Portrait of Tilda Quickstep" })).toBeVisible();

  const order = page.getByLabel("Companion battle order");
  const preview = page.getByTestId("companion-command-preview");

  await expect(order.getByRole("button",{name:/^Attack/})).toHaveAttribute("aria-pressed","true");
  await expect(preview).toContainText("Quick Feint");
  await expect(preview).toContainText("1d6+1 damage");
  await expect(page.getByText("Quick Feint", { exact: true }).locator("..")).toContainText(
    "Attack",
  );

  await order.getByRole("button",{name:/^Defend/}).click();
  await expect(preview).toContainText("Spoil the Timing");
  await expect(preview).toContainText("reducing its next attack by 2");

  await order.getByRole("button",{name:/^Support/}).click();
  await expect(preview).toContainText("Pocket Tricks");
  await expect(preview).toContainText("1d4 damage and 2 Guard");
});

test("a downed companion does not offer cellar-door reactions", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildPostWardenDoorCheckpoint(0) },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();

  const door = page.getByRole("dialog", { name: "Sealed Iron Door" });
  await expect(door).toBeVisible();
  await expect(door.getByRole("button", { name: /Ask Rowan Reedshield/ })).toHaveCount(0);
});

test("a living companion can discuss the door after the proof is taken", async ({ page }) => {
  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildPostWardenDoorCheckpoint(60) },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await expect(page.getByRole("button", { name: "Ask Rowan Reedshield about the door." })).toBeVisible();
  await page.getByRole("button", { name: "Study the Briar Crown mark." }).click();
  await expect(page.getByRole("button", { name: /about the door/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Ask Rowan Reedshield about the mark." }).click();
  await expect(page.getByText(/That mark wants trust/)).toBeVisible();
  await page.getByRole("button", { name: "Take the Warden Chain and Edden's cloth." }).click();

  let ending = page.getByRole("dialog", { name: "Chapter 1 Complete: The Road That Lied" });
  await ending.getByRole("button", { name: "Ask Rowan Reedshield about the door." }).click();
  const reaction = page.getByRole("dialog", { name: "Rowan Reedshield" });
  await expect(reaction).toBeVisible();
  await reaction.getByRole("button", { name: "Return to the chapter ending." }).click();

  ending = page.getByRole("dialog", { name: "Chapter 1 Complete: The Road That Lied" });
  await expect(ending.getByRole("button", { name: "Return with the truth." })).toBeVisible();
  await expect(
    ending.getByRole("button", { name: "Ask Rowan Reedshield about the door." }),
  ).toHaveCount(0);
});

test("a battle item revives a downed companion in time for their next turn", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.companion.hp = 0;
  checkpoint.player.battlePouch = {
    ...checkpoint.player.battlePouch,
    slot1: "healing_fizzpop",
  };

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page.getByRole("button", { name: "Stand and fight." }).click();
  await page.getByRole("button", { name: "Items", exact: true }).click();
  await page.getByRole("button", { name: "Give to Rowan Reedshield" }).click();

  await page.getByText("Recent Events", { exact: true }).click();
  await expect(
    page.getByText(/Rowan Reedshield uses Linebreaker/).last(),
  ).toBeVisible({ timeout: 3000 });
});

test("a downed companion receives no victory XP", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.companion.hp = 0;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page.getByRole("button", { name: "Stand and fight." }).click();

  const attack = page.getByRole("button", { name: /Scrappy Chop/ });
  for (let turn = 0; turn < 30; turn += 1) {
    const claim = page.getByRole("button", { name: "Claim Victory" });
    if (await claim.count()) {
      await claim.first().click();
      break;
    }
    if (await attack.isEnabled().catch(() => false)) await attack.click();
    await page.waitForTimeout(900);
  }

  await expect(page.getByText("Briar Knot Warden", { exact: true })).toBeVisible();
  await expect(page.getByTestId("ally-xp")).toHaveCount(0);
  await page.getByRole("button", { name: "Approach the sealed door." }).click();
  await expect(page.getByRole("dialog", { name: "Sealed Iron Door" })).toBeVisible();
  await page.getByRole("button", { name: "Take the Warden Chain and Edden's cloth." }).click();
  await page.getByRole("button", { name: "Return with the truth." }).click();
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button", { name: "Companion", exact: true }).click();
  await expect(page.getByText(/Companion XP: 0/)).toBeVisible();
});

test("chapter one golden path completes at the cellar proof and folds the report into the Westroot briefing", async ({ page }) => {
  const runtimeErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: buildChapterOneClimaxCheckpoint() },
  );
  await page.goto("/?tools=1");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await expect(page.getByRole("button", { name: "Inspect Cellar Guardian", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page.getByRole("button", { name: "Stand and fight." }).click();

  const attack = page.getByRole("button", { name: /Scrappy Chop/ });
  for (let turn = 0; turn < 30; turn += 1) {
    const claim = page.getByRole("button", { name: "Claim Victory" });
    if (await claim.count()) {
      await claim.first().click();
      break;
    }
    if (await attack.isEnabled().catch(() => false)) await attack.click();
    await page.waitForTimeout(900);
  }

  await expect(page.getByText("Briar Knot Warden", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Approach the sealed door." }).click();
  await expect(page.getByTestId("map-background")).toHaveAttribute(
    "src",
    /root-cellar-no-boss-map-v01/,
  );
  await expect(page.getByRole("dialog", { name: "Sealed Iron Door", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Step back for now." })).toHaveCount(0);
  await page.getByRole("button", { name: "Study the Briar Crown mark." }).click();
  await expect(
    page.getByRole("dialog").locator('[data-art-key="briar-crown-mark"]'),
  ).toBeVisible();
  await page.getByRole("button", { name: "Take the Warden Chain and Edden's cloth." }).click();
  await expect(
    page.getByRole("dialog", { name: "Chapter 1 Complete: The Road That Lied" }),
  ).toBeVisible();
  await expect(page.getByTestId("dialogue-scene-image")).toHaveAttribute(
    "src",
    /chapter-1-ending-the-road-that-lied-v01/,
  );
  await expect(
    page.getByText("Chapter 1 complete. Report back to Hollis and Enna.").first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Return with the truth." }).click();

  await page.getByTestId("open-adventure-menu").click();
  await page.getByText("More", { exact: true }).click();
  await page.getByRole("button", { name: "Dev Tools" }).click();
  await page.getByRole("button", { name: "Bramblecross", exact: true }).click();
  for (let step = 0; step < 6; step += 1) {
    await page.getByTestId("move-up").click();
    await page.waitForTimeout(120);
  }
  await page.getByRole("button", { name: "Enter" }).click();
  await page.getByRole("button", { name: "Talk with Hollis" }).click();
  await page.getByRole("button", { name: "Tell them what the cellar revealed." }).click();
  await page.getByRole("button", { name: "Edden reached the door. He left proof." }).click();
  await page.getByRole("button", { name: "Let Enna connect the threads." }).click();
  await page.getByRole("button", { name: "Show them the Briar Crown mark." }).click();
  await expect(
    page
      .getByRole("dialog", { name: "The Briar Crown" })
      .locator('[data-art-key="briar-crown-mark"]'),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ask about Westroot." }).click();
  await expect(page.getByRole("button", { name: "I'll follow Westroot." })).toHaveCount(0);
  await page.getByRole("button", { name: "Trace the marks west from Bramblecross." }).click();
  await expect(page.getByText("Mara Brindle knows Lio's private courier marks.")).toBeVisible();
  await page.getByRole("button", { name: "I'll follow Westroot." }).click();

  await expect(
    page.getByRole("dialog", { name: "Chapter 2: The Westroot Trail" }),
  ).toBeVisible();
  await expect(page.getByText("The report and the plan have become the same piece of work.")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("button", { name: "Call Mara to the table" })).toBeVisible();
  await expect(page.getByTestId("chapter-one-case-archive")).toBeVisible();
  await expect(page.getByRole("button", { name: "Study the completed evidence board" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Read the duty ledger" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Examine the wall map" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Read the forged orders file" })).toHaveCount(0);
  expect(runtimeErrors).toEqual([]);
});

test("cellar stairs return to the painted Bramblecross entrance", async ({ page }) => {
  const checkpoint = buildChapterOneClimaxCheckpoint();
  checkpoint.position = { x: 0, y: 1 };
  checkpoint.visited.rootCellar = buildVisitedMap("rootCellar", 0, 1, 2);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  for (const viewport of [{ width: 1061, height: 889 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const map = await page.getByTestId("map-stage").boundingBox();
    const update = await page.getByTestId("map-status-overlay").boundingBox();
    expect(update!.y).toBeGreaterThanOrEqual(map!.y + map!.height);
  }
  await page.getByRole("button", { name: "Inspect", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Bramblecross" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Inspect Old Root Cellar", exact: true })).toBeVisible();
});

test("a post-Warden cellar cannot be exited before the sealed-door proof", async ({ page }) => {
  const checkpoint = buildPostWardenDoorCheckpoint(60);
  checkpoint.position = { x: 0, y: 1 };
  checkpoint.visited.rootCellar = buildVisitedMap("rootCellar", 0, 1, 2);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();

  await expect(page.getByRole("heading", { name: "Old Root Cellar" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Sealed Iron Door" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Step back for now." })).toHaveCount(0);
});

test("an older post-Warden save outside the cellar returns directly to the sealed door", async ({ page }) => {
  const checkpoint = buildPostWardenDoorCheckpoint(60);
  checkpoint.region = "bramblecross";
  checkpoint.position = { x: 3, y: 5 };
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 3, 5, 2);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();

  await expect(page.getByText("the iron door is still sealed")).toBeVisible();
  await page.getByRole("button", { name: "Return to the sealed door." }).click();
  await expect(page.getByRole("heading", { name: "Old Root Cellar" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Sealed Iron Door" })).toBeVisible();
});

test("welcoming the first companion opens their orders, while later swaps stay at the inn", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.position = { x: 2, y: 3 };
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 2, 3, 3);
  await page.addInitScript(({ key, value }) => {
    window.localStorage.setItem(key, JSON.stringify(value));
    Math.random = () => 0.99;
  }, { key: STORAGE_KEY, value: checkpoint });
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Continue Checkpoint").click();
  await page.getByTestId("move-up").click();
  await button("Enter").click();
  await button("Talk").nth(1).click();
  await page.getByRole("button", { name: /I need someone clever/ }).click();
  await button("Welcome Tilda to the Team").click();
  await expect(button("Companion")).toHaveAttribute("aria-current", "page");
  await expect(page.getByLabel("Companion battle order")).toBeVisible();
  await expect(page.getByText(/Companion XP: 5/)).toBeVisible();
  await button("Close Adventure Menu").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByTestId("move-up").click();
  await button("Enter").click();
  await button("Talk").first().click();
  await page.getByRole("button", { name: /People are in danger/ }).click();
  await button("Welcome to the party.").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the active companion cannot be dismissed or recruited twice and keeps progress", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.position = { x: 2, y: 3 };
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 2, 3, 3);
  checkpoint.companion = {
    ...buildDefaultCompanion(),
    recruited: true,
    id: "rowan",
    name: "Rowan Reedshield",
    hp: 18,
    maxHp: 18,
    level: 2,
    xp: 23,
    style: "guardian",
    role: "Guardian",
  };
  checkpoint.flags.companionChosen = true;
  checkpoint.flags.companionChoice = "rowan";
  checkpoint.flags.rowanStatus = "joined";

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-up").click();
  await page.getByRole("button", { name: "Enter" }).click();

  await expect(page.getByRole("button", { name: "Traveling" })).toBeDisabled();
  await expect(page.getByRole("button", { name: /companion to wait/i })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button", { name: "Companion", exact: true }).click();

  await expect(page.getByRole("button", { name: /companion to wait/i })).toHaveCount(0);
  await expect(page.getByText(/Companion XP: 23/)).toBeVisible();
  await expect(page.getByText(/Guardian.*Lv 2/)).toBeVisible();
});

test("the searched pond no longer offers another one-time search", async ({ page }) => {
  const checkpoint = buildRoadCampCheckpoint();
  checkpoint.position = { x: 2, y: 6 };
  checkpoint.visited.lanternRoad = buildVisitedMap("lanternRoad", 2, 6, 2);
  checkpoint.flags.pondVisited = true;
  checkpoint.flags.pondForaged = true;

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByRole("button", { name: "Inspect", exact: true }).click();

  const pond = page.getByRole("dialog", { name: "Pond Edge" });
  await expect(pond.getByRole("button", { name: "Search the pond edge carefully." })).toHaveCount(0);
  await expect(pond.getByRole("button", { name: "Leave the pond alone." })).toBeVisible();
});

test("Bramblecross has a separate equipment smithy in the southwest forge", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.position = { x: 3, y: 7 };
  checkpoint.player.gold = 100;
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 3, 7, 10);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-left").click();

  await expect(page.getByRole("dialog", { name: "Bramblecross Smithy" })).toBeVisible();
  await page.getByRole("button", { name: "Enter", exact: true }).click();
  const smithy = page.getByTestId("shop-modal");
  await expect(smithy).toHaveAttribute("data-shop-mode", "brambleSmith");
  await expect(smithy.getByText("Bramblecross Smithy", { exact: true })).toBeVisible();
  await expect(smithy.locator('[data-shop-buy-item="turnipwood_blade"]')).toBeVisible();
  await expect(smithy.locator('[data-shop-buy-item="briar_vest"]')).toBeVisible();
  await expect(smithy.locator('[data-shop-buy-item="trail_snack"]')).toHaveCount(0);
  await expect(smithy.locator('[data-shop-buy-item="healing_fizzpop"]')).toHaveCount(0);
});

test("the Bramblecross gate offers only known routes and preserves the road home", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.position = { x: 6, y: 8 };
  checkpoint.flags.chapterTwoBriefed = false;
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 6, 8, 10);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-down").click();

  const gate = page.getByRole("dialog", { name: "Bramblecross Gate" });
  await expect(gate.getByRole("button", { name: "Take Lantern Road back toward Hearthhollow." })).toBeVisible();
  await expect(gate.getByRole("button", { name: "Take the Westroot Trail." })).toHaveCount(0);
  await gate.getByRole("button", { name: "Take Lantern Road back toward Hearthhollow." }).click();
  await expect(page.getByRole("heading", { name: "Lantern Road" })).toBeVisible();
});

test("the Bramblecross gate adds Westroot after the route is known", async ({ page }) => {
  const checkpoint = buildBramblecrossInvestigationCheckpoint();
  checkpoint.position = { x: 6, y: 8 };
  checkpoint.flags.chapterTwoBriefed = true;
  checkpoint.flags.chapterTwoClear = true;
  checkpoint.visited.bramblecross = buildVisitedMap("bramblecross", 6, 8, 10);

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, JSON.stringify(value)),
    { key: STORAGE_KEY, value: checkpoint },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Continue Checkpoint" }).click();
  await page.getByTestId("move-down").click();

  const gate = page.getByRole("dialog", { name: "Bramblecross Gate" });
  await expect(gate.getByRole("button", { name: "Take Lantern Road back toward Hearthhollow." })).toBeVisible();
  await gate.getByRole("button", { name: "Take the Westroot Trail." }).click();
  await expect(page.getByRole("heading", { name: "Westroot Trail" })).toBeVisible();
});

for (const [tile, battle, loot] of [
  ["gate", /^Stand and fight before/, /Boar Bristles.*× 1/],
  ["skulk", /^Fight the skulk/, /Treated Root Fiber.*× 2/],
] as const) {
  test(`the ${tile} victory awards smithing materials alongside supplies`, async ({ page }) => {
    const checkpoint = tile === "gate" ? buildWellCheckpoint() : buildChapterOneClimaxCheckpoint();
    checkpoint.player.baseStats.Might = 100;
    const rows = MAPS[checkpoint.region].tiles;
    const y = rows.findIndex(row => row.includes(tile));
    const x = rows[y].indexOf(tile);
    checkpoint.position = { x, y };
    checkpoint.visited[checkpoint.region] = buildVisitedMap(checkpoint.region, x, y, 10);
    await page.addInitScript(({ key, value }) => {
      localStorage.setItem(key, JSON.stringify(value));
      Math.random = () => .8;
    }, { key: STORAGE_KEY, value: checkpoint });
    await page.goto("/");
    await page.getByRole("button", { name: "Continue Checkpoint" }).click();
    await page.getByRole("button", { name: "Inspect", exact: true }).click();
    await page.getByRole("button", { name: battle }).click();
    await page.getByRole("button", { name: /^Strike/ }).click();
    await page.getByRole("button", { name: "Claim Victory" }).click();
    const receipt = page.getByTestId("victory-rewards");
    await expect(receipt).toContainText(loot);
    await expect(receipt).toBeInViewport({ ratio: 1 });
    await expect(receipt).toContainText(tile === "gate" ? "+12 gold" : "+10 gold");
    await expect(receipt).toContainText(tile === "gate" ? "Liam +12 XP" : "Liam +16 XP");
    if (tile === "skulk") await expect(receipt).toContainText("Rowan Reedshield +8 XP");
    await expect(page.getByRole("button", { name: /Loot found/ })).toHaveCount(0);
    await page.screenshot({path:test.info().outputPath(tile+"-receipt.png")});
    if (tile === "skulk") await desktopReview(page,"loot");
    await expect(receipt).toContainText(tile === "gate" ? /Bubblecap/ : /Trail Snack/);
  });
}

for (const tile of ["gate", "fungus", "pond", "home_door"]) {
  for (const success of tile === "home_door" ? [true] : [false, true]) {
    test(`playtest revision · ${tile} · ${success ? "high" : "low"} roll`, async ({ page }) => {
      const checkpoint = tile === "fungus" ? buildChapterOneClimaxCheckpoint()
        : tile === "pond" ? buildRoadCampCheckpoint() : buildWellCheckpoint();
      const rows = MAPS[checkpoint.region].tiles;
      const y = rows.findIndex(row => row.includes(tile));
      const x = rows[y].indexOf(tile);
      checkpoint.position = { x, y: tile === "home_door" ? y + 1 : y };
      checkpoint.visited[checkpoint.region] = buildVisitedMap(checkpoint.region, x, y, 10);
      checkpoint.player.hp = 1;
      await page.addInitScript(({ key, value, high }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
        Math.random = () => high ? .99 : .01;
      }, { key: STORAGE_KEY, value: checkpoint, high: success });
      const saved = async () => {
        await page.getByRole("button", {name: "Save & Load"}).click();
        await page.getByRole("button", { name: "Save Slot", exact: true }).click();
        await page.locator("[data-save-slot=\"1\"]").click();
        await page.getByTestId("slot-confirm").click();
        return page.evaluate(key => JSON.parse(localStorage.getItem(key)!)[0].payload, SAVE_SLOTS_KEY);
      };
      const click = (name: string | RegExp) => page.getByRole("button", { name, exact: true }).click();
      await page.goto("/");
      await click("Continue Checkpoint");
      if (tile === "home_door") {
        await page.getByTestId("move-up").click();
        await click("Enter");
        await click("Rest");
        await expect(page.getByText("Full health", { exact: true })).toBeVisible();
        await page.keyboard.press("Escape");
        expect((await saved()).player.hp).toBe(checkpoint.player.maxHp);
        return;
      }
      await click("Inspect");
      if (tile === "pond") {
        await expect(page.locator('[data-map-marker="pond"]')).toHaveCount(0);
        await click("Search the pond edge carefully.");
        expect((await saved()).player.xp).toBe(checkpoint.player.xp + 3);
        await click("Inspect");
        await expect(page.getByText("Search the pond edge carefully.")).toHaveCount(0);
      } else if (tile === "fungus") {
        await click("Harvest the cluster carefully.");
        await expect(page.getByTestId("dialogue-feedback")).toContainText(success ? "Bubblecaps +2" : "Bubblecaps +1");
        await click("Pack the harvest.");
        await click("Inspect");
        await expect(page.getByText("Harvest the cluster carefully.")).toHaveCount(0);
      } else {
        await expect(page.getByText(/Charm \+\d+.*2d6 vs 9/)).toBeVisible();
        await click("Try to draw it away from town.");
        await expect(page.getByTestId("dialogue-feedback")).toContainText(success ? "Success" : "Complication");
        await click("Back away for now.");
        expect((await saved()).flags.boarLure?.success).toBe(success);
        await page.reload();
        await click("Load Save Slot");
        await page.locator("[data-save-slot=\"1\"]").click();
        await page.getByTestId("slot-confirm").click();
        await click("Inspect");
        await expect(page.getByText("Try to draw it away from town.")).toHaveCount(0);
        await click("Return to the edge of the square.");
        await expect(page.getByTestId("dialogue-feedback")).toContainText(success ? "Success" : "Complication");
      }
    });
  }
}

test("attribute explanations work on the status rail and narrow character menu", async ({page}) => {
  await page.addInitScript(({key, value}) => localStorage.setItem(key, JSON.stringify(value)),
    {key: STORAGE_KEY, value: buildWellCheckpoint()});
  await page.goto("/");
  await page.getByRole("button", {name: "Continue Checkpoint"}).click();
  const rail = page.getByRole("complementary", { name: "Adventure status" });
  for (const stat of ["Might", "Guard", "Agility", "Precision", "Vitality", "Will", "Wit", "Instinct", "Charm", "Heart", "Craft", "Grit"]) {
    const badge = rail.getByRole("button", { name: new RegExp("^" + stat + " ") });
    await badge.hover();
    await expect(rail.getByRole("tooltip")).toBeVisible();
  }
  await page.setViewportSize({width: 390, height: 844});
  await page.getByTestId("open-adventure-menu-mobile").click();
  await page.getByRole("button", {name: "Character", exact: true}).click();
  await page.getByRole("button", {name: /^Charm /}).click();
  await expect(page.locator(".journal-view .source")).toContainText("Influence people");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test("dice use the original check once, remember the preference and skip without rerolling", async ({page},info)=>{
  const checkpoint=buildChapterOneClimaxCheckpoint();
  const rows=MAPS[checkpoint.region].tiles;
  const y=rows.findIndex(row=>row.includes("fungus"));
  const x=rows[y].indexOf("fungus");
  checkpoint.position={x,y};
  checkpoint.visited[checkpoint.region]=buildVisitedMap(checkpoint.region,x,y,10);
  await page.addInitScript(({key,value})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value));
    Math.random=()=>.75;
  },{key:STORAGE_KEY,value:checkpoint});
  await page.goto("/");
  await page.getByRole("button",{name:"Settings"}).click();
  await page.getByRole("button",{name:"Dice Off",exact:true}).click();
  await page.reload();
  await page.getByRole("button",{name:"Settings"}).click();
  await expect(page.getByRole("button",{name:"Dice On",exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Continue Checkpoint"}).click();
  await page.getByRole("button",{name:"Inspect",exact:true}).click();
  await page.getByRole("button",{name:"Harvest the cluster carefully."}).click();
  const dice=page.locator("dialog.skill-dice");
  await expect(dice).toBeVisible();
  await expect(dice.locator('[data-face="5"]')).toHaveCount(2);
  await dice.getByRole("button",{name:"Skip"}).click();
  await expect(dice).toContainText("5 + 5");
  await page.screenshot({path:info.outputPath("dice.png")});
  await page.keyboard.press("Escape");
  await expect(dice).toHaveCount(0);
  await expect(page.getByTestId("dialogue-feedback")).toContainText("5 + 5");
  await expect(page.getByTestId("dialogue-feedback")).toContainText("Bubblecaps +2");
});

test("pack shows projected weapon effects, filters, assigns healing and preserves selection",async({page},info)=>{
  const checkpoint=buildChapterOneClimaxCheckpoint();
  Object.assign(checkpoint.player.inventory,{gatewright_hookblade:1,healing_fizzpop:3,trail_snack:2,
    thorn_scraps:2,sentry_plate:1,treated_root_fiber:3,ironroot_ribplate:1,old_waykeeper_helm:1,
    briar_vest:1,giggleleaf_cloak:1,warden_chain:1,gatewright_passage_pike:1,turnipwood_blade:1});
  checkpoint.player.hp=2;
  checkpoint.player.battlePouch={slot1:null,slot2:null};
  await page.addInitScript(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:STORAGE_KEY,value:checkpoint});
  await page.goto("/");
  await page.getByRole("button",{name:"Continue Checkpoint"}).click();
  await page.getByTestId("open-adventure-menu").click();
  await page.getByRole("button",{name:"Inventory",exact:true}).click();
  const cards=page.getByTestId("inventory-item-card");
  const detail=page.getByRole("complementary",{name:"Selected item"});
  await cards.filter({hasText:"Gatewright Hookblade"}).click();
  await expect(detail).toContainText(/Passage Gatehook.*1d10\+\d/);
  await expect(detail).toContainText("Breaks temporary Guard");
  await expect(detail).toContainText("1d10 + 1 + (Might + Precision) ÷ 3");
  await expect(detail).toContainText("Round down. Next +1 damage at 12 combined.");
  await expect(detail).toContainText("1d6 + 1 + Might ÷ 2");
  for(const [width,height] of [[1280,720],[1440,900],[390,844]]){
    await page.setViewportSize({width,height});
    await page.screenshot({path:info.outputPath("pack"+width+".png")});
    const nav=await page.getByRole("navigation",{name:"Adventure menus"}).boundingBox();
    const tools=await page.getByRole("group",{name:"Inventory categories"}).boundingBox();
    expect(tools.y).toBeGreaterThanOrEqual(nav.y+nav.height-1);
    expect(await cards.evaluateAll(nodes=>nodes.every(n=>n.scrollHeight<=n.clientHeight+1))).toBe(true);
    expect(await detail.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
    if(width>=1280)await expect(detail.getByRole("button",{name:"Equip",exact:true})).toBeInViewport({ratio:1});
  }
  await page.getByRole("button",{name:"Filter by Healing"}).click();
  await cards.filter({hasText:"Healing Fizzpop"}).click();
  await detail.getByRole("button",{name:"1 · Empty"}).click();
  await expect(detail.getByRole("button",{name:"1 · Healing Fizzpop"})).toBeDisabled();
  const use=detail.getByRole("button",{name:/Use Healing Fizzpop/});
  await use.click();
  await expect(use).toBeFocused();
  await expect(detail).toContainText("2 owned");
  await page.getByRole("button",{name:"Filter by All"}).click();
  await page.getByRole("searchbox").fill("passage gatehook");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Gatewright Hookblade");
});

test("animated crafting rolls finish on their own and honor reduced motion",async({page},info)=>{
  const checkpoint=buildRoadCampCheckpoint();
  checkpoint.player.baseStats.Craft=3;
  checkpoint.player.inventory.moonmint=2;
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(({key,value})=>{
    localStorage.setItem(key,JSON.stringify(value));
    localStorage.setItem("briar.animateChecks","on");
    Math.random=()=>.01;
  },{key:STORAGE_KEY,value:checkpoint});
  await page.goto("/");
  await page.getByRole("button",{name:"Continue Checkpoint"}).click();
  await page.getByTestId("move-right").click();
  await page.getByRole("button",{name:"Craft",exact:true}).click();
  await page.locator('[data-recipe-choice="trail_snack"]').click();
  const snack=page.locator('[data-recipe-id="trail_snack"]');
  await snack.getByRole("button").click();
  const dice=page.locator("dialog.skill-dice");
  await expect(dice).toBeVisible();
  await expect(dice).toContainText("Complication");
  await page.screenshot({path:info.outputPath("phone-roll.png")});
  await expect(dice).toHaveCount(0);
  await expect(snack).toContainText("Moonmint · 1 held / 2 needed");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator('[data-recipe-choice="healing_fizzpop"]').click();
  await page.locator('[data-recipe-id="healing_fizzpop"]').getByRole("button").click();
  await expect(dice.getByRole("button",{name:"Skip"})).toHaveCount(0);
  await expect(dice).toContainText("1 + 1");
  await dice.getByRole("button",{name:"Done"}).click();
  await expect(page.locator('[data-recipe-choice="bubbleburst_tonic"]')).toContainText("1 in pack");
});
