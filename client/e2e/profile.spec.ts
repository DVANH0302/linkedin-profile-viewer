import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../src/types";

// Main flow: open the page -> type a URL -> click the button -> check what the user sees.

const anna: Profile = {
  name: "Anna Example",
  headline: "Software Engineer",
  photoUrl: null,
  location: "Hanoi, Vietnam",
  about: "I like simple code.",
  experience: [
    {
      title: "Developer",
      company: "Example Company",
      start: "Jan 2022",
      end: "Present",
      description: null,
    },
  ],
  education: [
    {
      school: "Example University",
      degree: "Bachelor",
      field: "Computer Science",
      start: "2018",
      end: "2022",
    },
  ],
  skills: ["React", "TypeScript"],
};

// Answers the page's API request with this profile, so our backend is not called.
async function fakeProfile(page: Page, profile: Profile) {
  await page.route("**/api/profile?*", (route) => route.fulfill({ json: profile }));
}

async function searchFor(page: Page, url: string) {
  await page.goto("/");
  await page.getByLabel("LinkedIn profile URL").fill(url);
  await page.getByRole("button", { name: "View profile" }).click();
}

test("shows a profile", async ({ page }) => {
  await fakeProfile(page, anna);

  await searchFor(page, "linkedin.com/in/anna");

  await expect(page.getByRole("heading", { name: "Anna Example" })).toBeVisible();
  await expect(page.getByText("Example Company")).toBeVisible();
  await expect(page.getByText("Jan 2022 – Present")).toBeVisible();
  await expect(page.getByText("Example University")).toBeVisible();
  await expect(page.getByText("TypeScript")).toBeVisible();
});

// Uses our real backend. It rejects the URL before it would call HarvestAPI.
test("explains an invalid URL", async ({ page }) => {
  await searchFor(page, "google.com");

  await expect(page.getByRole("alert")).toContainText("Please enter a LinkedIn profile URL");
});

test("fits on a phone without sideways scrolling", async ({ page }) => {
  const longSkill = "long".repeat(100);
  await page.setViewportSize({ width: 360, height: 640 });
  await fakeProfile(page, { ...anna, skills: [longSkill] });

  await searchFor(page, "linkedin.com/in/anna");

  // The cards hide text that is too wide, so we also check that the skill itself fits.
  const skill = await page.getByText(longSkill).boundingBox();
  expect(skill!.x + skill!.width).toBeLessThanOrEqual(360);

  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth).toBe(360);
});
