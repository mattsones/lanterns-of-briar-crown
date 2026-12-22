import { test, expect } from "@playwright/test";
import { sceneMusic } from "../src/game/useSoundtrack";

test("music follows roads, combat, reunion and return", () => {
  const state = { started: false, view: "", departed: false, returnedToBramblecross: false };
  expect(sceneMusic("hearthhollow", state, false)).toBe("hearth");
  expect(sceneMusic("bramblecross", state, false)).toBe("bramblecross");
  expect(sceneMusic("rootCellar", state, false)).toBe("roots");
  expect(sceneMusic("lanternRoad", state, false)).toBe("road");
  expect(sceneMusic("underway", state, false)).toBe("roots");
  state.started = true;
  expect(sceneMusic("bramblecross", state, false)).toBe("briarhold");
  expect(sceneMusic("bramblecross", state, true)).toBe("thorns");
  state.view = "carriage";
  expect(sceneMusic("", state, true)).toBe("thorns");
  expect(sceneMusic("", state, false)).toBeNull();
  state.view = "map";
  state.departed = true;
  expect(sceneMusic("", state, false)).toBe("road");
  state.returnedToBramblecross = true;
  expect(sceneMusic("", state, false)).toBe("bramblecross");
});

test("independent switches persist and music starts only on interaction", async ({ page }) => {
  await page.addInitScript(() => {
    const AudioClass = window.Audio;
    window.Audio = class extends AudioClass {
      constructor(src?: string) {
        super(src);
        document.body.appendChild(this);
      }
    };
  });
  await page.goto("/");
  const track = page.locator("audio");
  await expect(track).toHaveCount(0);
  await page.getByRole("button", {name:"Settings"}).click();
  await page.getByRole("button", {name: /Music Off/}).click();
  await expect(track).toHaveJSProperty("paused", false);
  await expect.poll(() => track.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(.1);
  await page.getByRole("button", {name:"Effects Off"}).click();
  await page.reload();
  await expect(track).toHaveCount(0);
  await page.getByRole("button", {name:"New Adventure"}).click();
  await expect(track).toHaveJSProperty("paused", false);
  await page.getByRole("button", {name:"Settings"}).click();
  await page.getByRole("button", {name:/Music On/}).click();
  await expect(track).toHaveJSProperty("paused", true);
  await page.getByRole("button", {name:"Effects On"}).click();
  await expect(page.getByRole("button", {name:"Effects Off"})).toBeVisible();
});

test("songbook tracks decode, loop and play one at a time", async ({ page }) => {
  await page.goto("/music/listen.html");
  const tracks = page.locator("audio");
  await expect(tracks).toHaveCount(6);
  for (const track of await tracks.all()) {
    await track.evaluate((a: HTMLAudioElement) => a.play());
    await expect(track).toHaveJSProperty("loop", true);
    await expect.poll(() => tracks.evaluateAll((all: HTMLAudioElement[]) => all.filter(a => !a.paused).length)).toBe(1);
  }
});
