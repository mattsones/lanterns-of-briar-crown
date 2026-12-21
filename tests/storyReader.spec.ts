import {test,expect} from "@playwright/test";
import {openCheckedInFixture} from "./helpers/saveFixtures";
import { STORAGE_KEY } from "../src/game/save";

for (const width of [1280,390]) test("reading, enlarging and paging preserve the checkpoint at "+width,async({page},info)=>{
  await page.setViewportSize({width,height:width===390?844:720});
  await openCheckedInFixture(page,"Begin Chapter 4 Playtest");
  const next=page.getByTestId("story-next");
  const copy=page.getByTestId("dialogue-copy");
  const choices=page.getByTestId("dialogue-choices");
  await expect(next).toBeInViewport({ratio:1});
  const state=()=>page.evaluate(key=>localStorage.getItem(key), STORAGE_KEY);
  const before=await state();
  const first=await copy.innerText();
  await expect(choices).toHaveCount(0);
  await page.screenshot({path:info.outputPath("reader"+width+".png")});
  await next.click();
  await expect(copy).not.toHaveText(first);
  await page.getByRole("button",{name:"Back",exact:true}).click();
  await expect(copy).toHaveText(first);
  await page.getByRole("button",{name:/View painting/}).click();
  await page.keyboard.press("Escape");
  await expect(next).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await next.click();
  await expect(next).toHaveCount(0);
  await expect(choices).toBeInViewport({ratio:1});
  expect(await state()).toEqual(before);
});
