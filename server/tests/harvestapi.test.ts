import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchProfile, toProfile } from "../src/repositories/harvestapi.repository";

// Main flow: a clean URL -> fetchProfile() -> fake HarvestAPI answer -> Profile or AppError.

const url = "https://www.linkedin.com/in/anna";

// An invented person, in HarvestAPI's format.
const anna = {
  status: 200,
  firstName: "Anna",
  lastName: "Example",
  headline: "Engineer at Example Co",
  photo: "https://example.com/anna.jpg",
  about: "I build things.",
  location: { linkedinText: "Hanoi, Vietnam" },
  experience: [
    {
      position: "Engineer",
      companyName: "Example Co",
      description: "Builds APIs.",
      startDate: { text: "Jan 2024" },
      endDate: { text: "Present" },
    },
  ],
  education: [
    {
      schoolName: "Example University",
      degree: "Bachelor's degree",
      fieldOfStudy: "Computer Science",
      startDate: { text: "Sep 2019" },
      endDate: { text: "Jun 2023" },
    },
  ],
  skills: [{ name: "TypeScript" }, { name: "Node.js" }],
};

const fakeFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fakeFetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fakeFetch.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetchProfile", () => {
  it("returns the profile", async () => {
    fakeFetch.mockResolvedValue(Response.json([anna], { status: 201 }));

    const profile = await fetchProfile(url);

    expect(profile).toEqual({
      name: "Anna Example",
      headline: "Engineer at Example Co",
      photoUrl: "https://example.com/anna.jpg",
      location: "Hanoi, Vietnam",
      about: "I build things.",
      experience: [
        {
          title: "Engineer",
          company: "Example Co",
          start: "Jan 2024",
          end: "Present",
          description: "Builds APIs.",
        },
      ],
      education: [
        {
          school: "Example University",
          degree: "Bachelor's degree",
          field: "Computer Science",
          start: "Sep 2019",
          end: "Jun 2023",
        },
      ],
      skills: ["TypeScript", "Node.js"],
    });
  });

  it("sends the profile URL to HarvestAPI", async () => {
    fakeFetch.mockResolvedValue(Response.json([anna]));

    await fetchProfile(url);

    const options = fakeFetch.mock.calls[0][1];
    expect(JSON.parse(options.body).queries).toEqual([url]);
  });

  it("says when the profile does not exist", async () => {
    const notFound = { element: null, status: 404, error: "Profile not found" };
    fakeFetch.mockResolvedValue(Response.json([notFound]));

    await expect(fetchProfile(url)).rejects.toMatchObject({ status: 404, code: "NOT_FOUND" });
  });

  it("hides the details when HarvestAPI fails", async () => {
    fakeFetch.mockResolvedValue(new Response("secret details", { status: 500 }));

    await expect(fetchProfile(url)).rejects.toMatchObject({
      status: 502,
      code: "SOURCE_ERROR",
      message: "The data source has a problem. Try again later.",
    });
  });

  it("fails when the answer is not a profile", async () => {
    fakeFetch.mockResolvedValue(Response.json([]));

    await expect(fetchProfile(url)).rejects.toMatchObject({ status: 502, code: "SOURCE_ERROR" });
  });

  it("stops when HarvestAPI is too slow", async () => {
    fakeFetch.mockRejectedValue(new DOMException("Too slow", "TimeoutError"));

    await expect(fetchProfile(url)).rejects.toMatchObject({ status: 504, code: "TIMEOUT" });
  });
});

describe("toProfile", () => {
  it("uses null and empty lists for missing fields", () => {
    expect(toProfile({ firstName: "Anna" })).toEqual({
      name: "Anna",
      headline: null,
      photoUrl: null,
      location: null,
      about: null,
      experience: [],
      education: [],
      skills: [],
    });
  });
});
