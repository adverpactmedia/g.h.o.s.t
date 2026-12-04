import { expect, type Page } from "@playwright/test";

export async function signIn(page: Page) {
  const password = process.env.GHOST_ACCESS_PASSWORD;
  if (!password) throw new Error("GHOST_ACCESS_PASSWORD is required for browser tests.");

  await page.goto("/login");
  await page.getByLabel("Access password").fill(password);
  await page.getByRole("button", { name: "Enter G.H.O.S.T." }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3000/");
}
