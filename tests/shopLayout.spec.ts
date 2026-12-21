import { readScene } from "./helpers/readScene";
import {test,expect} from "@playwright/test";
import {openCheckedInFixture,choice} from "./helpers/saveFixtures";

test("the illustrated smithy header keeps shop controls visible on both layouts", async ({page})=>{
  await openCheckedInFixture(page,"Begin Chapter 4 Playtest");
  await page.getByTestId("story-next").waitFor();
  await readScene(page);
  for(const id of ['chapter4.begin','chapter4.lower-gate.meet-gatewright','chapter4.gatewright.open-smithy'])
    await choice(page,id).click();
  await page.getByRole("tab",{name:"Enhance"}).click();
  const shop=page.getByTestId("shop-modal");
  await expect(shop.locator(".shop-banner")).toHaveCSS("background-image",/lower-gate-smithy/);
  for(const width of [1280,390]){
    await page.setViewportSize({width,height:width===390?844:720});
    if(width===1280) await expect(shop.getByRole("button",{name:/Craft myself/})).toBeInViewport({ratio:1});
    await page.screenshot({path:test.info().outputPath("shop"+width+".png")});
    expect(await shop.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
    await expect(shop.getByRole("tab",{name:"Enhance"})).toBeInViewport();
  }
});
