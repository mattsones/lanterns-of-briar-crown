import type { Page } from "@playwright/test";

export async function readScene(page: Page) {
  const next = page.getByTestId("story-next");
  const copy = page.getByTestId("dialogue-copy");
  const pages: string[] = [];
  while (await next.isVisible()) {
    if (pages.length > 20) throw Error("Reader failed to advance");
    pages.push(await copy.innerText());
    await next.click();
  }
  if (pages.length) pages.push(await copy.innerText());
  return pages.join("\n\n");
}
