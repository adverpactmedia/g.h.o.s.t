import { expect, type Page } from "@playwright/test";

// G.H.O.S.T. is intentionally public. This helper remains named signIn so
// existing browser specs can reuse it, but it only opens the public app.
export async function signIn(page: Page) {
  await page.goto("/");
  await expect(page).not.toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByText("Private access")).toHaveCount(0);
}
