import { expect, test } from "@playwright/test";
import { signIn } from "./auth";

const meeting = {
  title: "Candidate handoff acceptance",
  summary: "The team agreed to ship the reviewed release candidate.",
  objective: "Confirm the release handoff.",
  friction: "The browser handoff had not yet been verified.",
  alignment: "The team approved a controlled test.",
  spokenSummary: "Release handoff confirmed.",
  decisions: ["Run the controlled acceptance test"],
  actionItems: [
    {
      task: "Verify CRM import",
      owner: "QA owner",
      due: "2026-12-03",
      priority: "high",
      status: "confirmed",
      dependency: "Candidate CI",
      completionCriteria: "Imported Markdown is preserved",
      evidence: "Synthetic browser test",
      confidence: 0.99
    }
  ],
  efficiencyMeter: {
    meetingVolume: "Synthetic test",
    actionableVelocityPercent: 80,
    corporateNoiseFilteredPercent: 20,
    methodology: "Fixed synthetic fixture; not a real meeting metric."
  },
  executiveFollowUp: { subject: "Release test", body: "Review the acceptance result." },
  clientFollowUp: { subject: "Test update", body: "No customer data was used." },
  teamFollowUp: { subject: "QA action", body: "Verify the CRM import." },
  followUp: "Verify the CRM import.",
  transcript: "TRANSCRIPT_SENTINEL_MUST_NOT_BE_COPIED",
  createdAt: "2026-12-01T12:00:00.000Z",
  decisionRecords: [
    {
      decision: "Run the controlled acceptance test",
      status: "confirmed",
      rationale: "The test uses synthetic data.",
      evidence: "Approved test fixture",
      confidence: 0.99
    }
  ],
  revisions: [],
  processingVersion: "2"
};

test("Copy Blueprint writes the reviewed Markdown without the transcript", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript((record) => {
    localStorage.setItem("ghost-voice-meetings-v1", JSON.stringify([record]));
  }, meeting);

  await signIn(page);
  await page.goto("/");
  await expect(page.locator(".history-row").first()).toBeVisible();
  await page.locator(".history-row").first().click();

  const copyButton = page.getByRole("button", { name: "Copy Blueprint" });
  await expect(copyButton).toBeVisible();
  await copyButton.click();
  await expect(page.getByText("Copied to clipboard.")).toBeVisible();

  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("# G.H.O.S.T. Meeting Blueprint");
  expect(clipboard).toContain("# Candidate handoff acceptance");
  expect(clipboard).toContain("## Meeting Summary");
  expect(clipboard).toContain("## Decision Register");
  expect(clipboard).toContain("Run the controlled acceptance test");
  expect(clipboard).toContain("## Action Register");
  expect(clipboard).toContain("Verify CRM import");
  expect(clipboard).toContain("## Executive Follow-up");
  expect(clipboard).not.toContain("TRANSCRIPT_SENTINEL_MUST_NOT_BE_COPIED");
  expect(clipboard).not.toContain("## Original Transcript");
});
