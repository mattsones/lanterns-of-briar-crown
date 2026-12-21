import { desktopReview } from "./desktopReview";
import type { Page } from "@playwright/test";
import { getMapVisualConfig } from "../../src/data/mapVisuals";
import { journeyActions } from "./journeyActions";

async function move(page, direction, count = 1) {
  for (let step = 0; step < count; step += 1) {
    await page.getByTestId(`move-${direction}`).click();
  }
}

async function navigateWestroot(page, start, target, { holdOpen = false } = {}) {
  const links = getMapVisualConfig("westrootHub").navigationLinks || {};
  const startKey = `${start.x},${start.y}`;
  const targetKey = `${target.x},${target.y}`;
  const queue = [{ key: startKey, route: [] }];
  const seen = new Set([startKey]);

  while (queue.length) {
    const current = queue.shift();
    if (current.key === targetKey) {
      for (const [index, direction] of current.route.entries()) {
        await move(page, direction);
        const leaveRootmarket = page.getByRole("button", { name: "Leave Rootmarket.", exact: true });
        if (index < current.route.length - 1 && (await leaveRootmarket.count())) {
          await leaveRootmarket.click();
        }
      }
      return;
    }
    for (const [direction, destination] of Object.entries(links[current.key] || {})) {
      if (!destination || seen.has(destination)) continue;
      if (
        !holdOpen &&
        ((current.key === "5,0" && destination === "6,0") || (current.key === "6,0" && destination === "5,0"))
      )
        continue;
      seen.add(destination);
      queue.push({ key: destination, route: [...current.route, direction] });
    }
  }
  throw new Error(`No Westroot route from ${startKey} to ${targetKey}`);
}
export async function journey3(page: Page) {
  const { act, fight, grow, tick } = journeyActions(page);
  await tick();
  await grow();
  // Arrival from Chapter 2 opens the conversation. The isolated fixture starts on the map.
  if (!(await page.getByRole("dialog", { name: "First Westroot Gate" }).isVisible())) {
    await move(page, "down");
  }
  await act("The old phrase-lock opened after we restored its marks.");
  await act("Listen before asking for more.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 1, y: 3 }, { x: 3, y: 3 });
  await desktopReview(page,"westroot");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 3, y: 3 }, { x: 3, y: 6 });
  await act("Listen to the argument.");
  await act("Return to Rootmarket.", "Browse the provision stalls.");
  await page.locator('[data-shop-buy-item="fizzberry_handpie"]').click();
  const pie = page.getByTestId("shop-transaction");
  for (let i = 0; i < 7 && (await pie.isEnabled()); i++) await pie.click();
  await act("Close");
  await act("Talk to the Stonekin repairing the shutter.");
  await act("What does that shutter do?");
  await act("How did the old road keep its signals clear?");
  await act("Ask Quill about something else.");
  await act("What is the green wax in that ledger?");
  await act("Thank Quill and step back.");
  await act("Approach the Mossback baker.");
  await act("Thank you. We are looking for Lio Brindle.");
  await act("Ask Lume something else.");
  await act("You called it the Rootbread Promise. What does it ask of Westroot?");
  await act("Follow the Rootbread clue at the Transfer Checkpoint.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 3, y: 6 }, { x: 1, y: 3 });
  await act("What did the courier look like?");
  await act("Ask the child something else.");
  await act("Did you see how the knot got there?");
  await act("Restock the tray for the next traveler.");
  await act("Leave the restocked tray for the next traveler.");
  await act("Inspect");
  await act("Continue into Westroot.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 1, y: 3 }, { x: 3, y: 0 });
  await act("We need to find the truth about a missing courier.");
  await act("Ask Noma something else.");
  await act("Why is everyone preparing for the gate to close?");
  await act("Ask Noma something else.");
  await act("What are these names?");
  await act("Walk with Noma to the Witness Stones.");
  await act("Finish looking at the Witness Stones with Noma.");
  await act("Who moved a crate under hold?");
  await act("Go to Split Hall.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 6, y: 1 }, { x: 5, y: 2 });
  await act("Who is still outside the sealed routes?");
  await act("Ask the hall another question.");
  await act("How could the held cargo move?");
  await act("Volunteer to track down the missing Willow crate.");
  await act("Walk with Bramwell and Noma to the Witness Stones.");
  await act("Inspect the stone carvings.");
  await act("Return to the public renewal.");
  await act(/^Begin with Warning/);
  await act("Follow Bramwell and Noma toward the Cargo Siding.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 7, y: 2 }, { x: 7, y: 1 }, { holdOpen: true });
  await act("Check the rail marks and loading ledger.");
  await act("Compare this clue with the whole crate record.");
  await act("Call out whoever is hiding behind the crates.");
  await act("Fight the Briar Cargo Runner and Seal-Forged Sentry before he can escape.");
  await fight();
  await act("Signal Quill to close the runner's prepared escape route.");
  await act("Bring the evidence to Split Hall.");
  await tick();
  await grow();
  await navigateWestroot(page, { x: 7, y: 1 }, { x: 5, y: 2 });
  await act("Frame the compact around the four road promises.");
  await act("Name Enna, Captain Hollis, and Mayor Anwen together.");
  await act("Ask who can cross the First Gate now.", "Visit Noma in the Mossgarden.");
}
