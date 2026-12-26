import { describe, expect, it } from "vitest";
import { cleanLinkedInUrl } from "../src/utils/linkedinUrl";

// Main flow: a pasted link -> cleanLinkedInUrl() -> one standard link, or null if invalid.
describe("cleanLinkedInUrl", () => {
  it.each([
    "https://www.linkedin.com/in/anna",
    "http://linkedin.com/in/anna",
    "linkedin.com/in/anna",
    "https://vn.linkedin.com/in/anna",
    "https://www.linkedin.com/in/Anna/",
    "https://www.linkedin.com/in/anna?trk=abc",
    "https://www.linkedin.com/in/anna/details/skills/",
    "  https://www.linkedin.com/in/anna  ",
  ])("cleans %s", (link) => {
    expect(cleanLinkedInUrl(link)).toBe("https://www.linkedin.com/in/anna");
  });

  it.each([
    ["empty text", ""],
    ["plain text", "hello"],
    ["another website", "https://google.com/in/anna"],
    ["a lookalike website", "https://notlinkedin.com/in/anna"],
    ["LinkedIn at the start of another website", "https://linkedin.com.evil.com/in/anna"],
    ["a LinkedIn link inside another link", "https://evil.com/?x=linkedin.com/in/anna"],
    ["a company page", "https://www.linkedin.com/company/google"],
    ["a missing name", "https://www.linkedin.com/in/"],
    ["the home page", "https://www.linkedin.com"],
  ])("rejects %s", (_reason, link) => {
    expect(cleanLinkedInUrl(link)).toBeNull();
  });
});
