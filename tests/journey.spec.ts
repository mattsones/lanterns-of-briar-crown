import { desktopReview } from "./helpers/desktopReview";
import { journey3 } from "./helpers/journey3";
import { journey4 } from "./helpers/journey4";
import { journey5 } from "./helpers/journey5";
import { test, expect } from "@playwright/test";
import { journeyActions } from "./helpers/journeyActions";

test("illustrated adventure from New Adventure through Bramblecross", async ({ page }, info) => {
  test.setTimeout(900_000);
  page.setDefaultTimeout(30000);
  await page.clock.install();
  // A fixed roll keeps each replay on the same branch and exercises Defend Me.
  await page.addInitScript(() => {
    Math.random = () => 0.62;
  });
  const { act, fight, tick, grow } = journeyActions(page);
  const snapshot = async (name: string) => {
    await tick();
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].filter((img) => img.getClientRects().length).map((img) => img.decode()),
      );
    });
    await desktopReview(page,name);
    await page.screenshot({ path: info.outputPath(name + ".png"), fullPage: true });
  };
  await page.goto(process.env.LIAMS_PORTABLE_URL || "/", { timeout: 60000, waitUntil: "domcontentloaded" });
  await test.step("Hearthhollow and Lantern Road", async () => {
    await desktopReview(page,"title");
    await act("New Adventure");
    await desktopReview(page,"creation");
    await act("Begin Chapter 1");
    if (process.env.DESKTOP_REVIEW) await page.getByRole("button",{name:"Step into the morning"}).waitFor();
    await desktopReview(page,"onboarding");
    await act("Step into the morning");
    await snapshot("01-hearthhollow");
    if (process.env.DESKTOP_REVIEW) {
      await page.getByRole("button", {name: "Save & Load"}).click();
      await page.getByRole("button",{name:"Save Slot", exact:true}).click();
      await page.getByText("Saved adventures",{exact:true}).waitFor();
      await desktopReview(page,"save-player");
      await page.getByRole("button",{name:"Close",exact:true}).click();
    }
    await act(
      "ruu",
      "Enter",
      "Take your old hatchet",
      "Leave",
      "rrr",
      /^I'll help/,
      "rrrr",
      "Enter",
      /Pebbleknock Hammer/,
      "Buy • 15g",
      "Close",
    );
    await tick();
    await page.getByTestId("open-adventure-menu").click();
    if (process.env.DESKTOP_REVIEW) {
      for (const label of ["Character","Quests","Equipment","Battle Pouch","Companion","Recipes","Inventory"]) {
        await page.locator(".adventure-workspace-backdrop").getByRole("button",{name:label,exact:true}).first().click();
        await tick();
        await desktopReview(page,label.replace(" ","-"));
      }
    }
    await act("Inventory");
    await tick();
    await page
      .getByTestId("inventory-item-card")
      .filter({ hasText: "Pebbleknock Hammer" })
      .click();
    await page.getByRole("button",{name:"Equip",exact:true}).click();
    await act("Close Adventure Menu", "ddllldddd", /^Stand and fight before/);
    await fight();
    await act(
      /^Take the satchel/,
      "uuuuu",
      /^Respect local/,
      "u",
      /report it in Bramblecross/,
      "dddddd",
      /^Take a deep breath/,
    );
    await act(
      "ruurrrurr",
      "Rest",
      "Leave camp",
      "llul",
      /^How can you tell/,
      /^Then let's stop/,
      "urrrru",
      "Take the planted order.",
    );
    // Discovering the well brings the first level forward to the milestone.
    await page.clock.runFor(8000);
    await expect(page.getByRole("button", { name: "Confirm growth" })).toBeVisible({ timeout: 10000 });
    await act(
      "ddddd",
      "Break up the ambush.",
    );
    await fight();
    await act("Continue");
    await act("uul", "Rest", "Leave camp", "rrrdddrr", /^Enter Bramblecross/);
  });
  await test.step("Recruit Rowan, defeat the Warden and report the evidence", async () => {
    await act(
      "uuuuuu",
      "Enter",
      "Talk with Enna",
      /^Add my field/,
      "Leave",
      "ddr",
      /^Collect the cellar/,
      /^Step away/,
      "luullllu",
      "Enter",
      "Talk",
      /^People are in/,
      "Welcome Rowan to the Team",
      "Close Adventure Menu",
    );
    await act(
      "rrrru",
      "Enter",
      /^Study the completed/,
      /^That pattern/,
      "Talk with Hollis",
      /investigate the Root/,
    );
    await act("rrrr", /^Copy the sigil/, "rrrddddrrruu", "Stand and fight.");
    await fight();
    await act(/^Approach the sealed/, /^Study the Briar/, /^Take the Warden/, /^Return with the truth/);
    await act(
      "lddllluuuuulllllll",
      "drrruuuu",
      "Enter",
      "Talk with Hollis",
      /^Tell them what/,
      /^Edden reached/,
      /^Let Enna/,
      /^Show them/,
      /^Ask about Westroot/,
    );
    await tick();
    if (await page.getByRole("button", { name: /^Trace the marks/ }).isVisible())
      await act(/^Trace the marks/);
    await act("I'll follow Westroot.");
    await expect(page.getByText("Chapter 2: The Westroot Trail").first()).toBeVisible();
    await snapshot("02-report");
  });
  await act(
    "Continue",
    "Visit Edden's recovery room",
    /^Take Edden/,
    "Call Mara to the table",
    /^Then help us/,
    "Leave",
    "llllu",
    "Enter",
    "Rest for the night",
    "Leave",
    "rrrrdddddd",
    "Take the Westroot Trail.",
  );
  await test.step("Restore the Westroot signs and defeat the Roadwatcher", async () => {
    await act(/^Leave without/, /^Walk the Westroot Trail with Mara/);
    await desktopReview(page,"trail");
    await page.getByTestId("open-adventure-menu").click();
    await act("Companion");
    await page.getByLabel("Companion battle order").getByRole("button",{name:/^Defend/}).click();
    await act("Inventory");
    await page
      .getByTestId("inventory-item-card")
      .filter({ hasText: "Warden Chain" })
      .click();
    await page.getByRole("button",{name:"Equip",exact:true}).click();
    await act("Close Adventure Menu");
    const toDoor = "rrrrrrrrrrddrrrrdddlllluu";
    await act("rrrrrrrruu", toDoor, /^Approach the No/, /^Back to the threshold/, "Step back.", "u");
    await act(
      /^Approach the Lantern/,
      /^Try the Lantern/,
      /^Back to the Lantern Door/,
      /^Inspect the Lantern/,
      /^Clean the Lantern/,
      /^Compare/,
      /^Back to the Lantern Door/,
      /^Back to the threshold/,
      "Step back.",
    );
    await act(
      "rrrruuuullllllllllluu",
      /^Clear the moss/,
      /^Step away/,
      "ddluu",
      /^Take down/,
      /^Search for Lio/,
      /^Rest briefly/,
      /^Leave the shelter/,
    );
    await act("dd", toDoor, /^Approach the No/, /^Ask Mara to/, /^Say: A road/, /^Meet the watcher/);
    await fight();
    await act("Continue");
    await grow();
    await expect(page.getByText(/^Level 3 · Rainroot Human/)).toBeVisible();
    await act("Inspect", /^Approach the Crown/, /^Open the Crown/);
    await expect(page.getByText("Investigate the Crown Door Den", { exact: true }).first()).toBeVisible();
    await snapshot("03-crown-den");
  });
  await test.step("Clear the signworks and open the First Westroot Gate", async () => {
    await act(
      "dd",
      /^Copy the witness/,
      /^Leave the ledger/,
      "d",
      /^Ease the hound/,
      /^Leave the kennel/,
      "u",
      "Stand and fight.",
    );
    await fight();
    await act(
      "Continue",
      "uurr",
      /^Scrape the wax/,
      /^Leave the wax/,
      "rru",
      /^Break the half/,
      /^Leave the slat/,
    );
    await page.getByTestId("open-adventure-menu").click();
    await act("Inventory");
    for (const name of [
      /^Give Healing Fizzpop/,
      /^Use Healing Fizzpop/,
      /^Give Trail Snack/,
      /^Use Trail Snack/,
    ]) {
      const dose = page.getByRole("button", { name, disabled: false }).first();
      if (await dose.isVisible()) await dose.click();
    }
    await act("Close Adventure Menu", "ddr", /^Clear the sign/);
    await fight();
    await act("Continue", "dll", /^Pull the false/, /^Return to the Three/);
    await act("Inspect", /^Approach the No/, /^Say: A road/, /^Step to the First/, /^Step through the gate/);
    await snapshot("04-westroot");
    await act("Continue");
  });
  await test.step("Westroot and the public renewal", () => journey3(page));
  await snapshot("05-westward-record");
  await test.step("Folded Map and the Relay", () => journey4(page));
  await snapshot("06-rescue");
  await test.step("Rescue and homecoming", () => journey5(page));
  await snapshot("07-homecoming");
});
