import { AppError } from "../errors";
import type { Profile } from "../types";

const HARVESTAPI_URL =
  "https://api.apify.com/v2/actors/harvestapi~linkedin-profile-scraper/run-sync-get-dataset-items";
const TIMEOUT_MS = 60_000;

// The parts of HarvestAPI's response that we use. Any of them can be missing.
type HarvestDate = { text?: string } | null;
export type HarvestItem = {
  status?: number;
  firstName?: string;
  lastName?: string;
  headline?: string;
  photo?: string;
  about?: string;
  location?: { linkedinText?: string } | null;
  experience?: {
    position?: string;
    companyName?: string;
    description?: string;
    startDate?: HarvestDate;
    endDate?: HarvestDate;
  }[];
  education?: {
    schoolName?: string;
    degree?: string;
    fieldOfStudy?: string | null;
    startDate?: HarvestDate;
    endDate?: HarvestDate;
  }[];
  skills?: { name: string }[];
};

export async function fetchProfile(url: string): Promise<Profile> {
  // Step 1: ask HarvestAPI for this profile and wait for the answer.
  const items = await callHarvestApi(url);

  // Step 2: we sent one URL, so we use the first item.
  const item = items[0];

  // Step 3: stop if there is no such profile, or the answer is not a profile.
  if (item?.status === 404) {
    throw new AppError(404, "NOT_FOUND", "We couldn't find this profile.");
  }
  if (!item?.firstName) {
    throw sourceError("the response is not a profile");
  }

  // Step 4: keep only the fields our app needs.
  return toProfile(item);
}

async function callHarvestApi(url: string): Promise<HarvestItem[]> {
  try {
    const response = await fetch(HARVESTAPI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.APIFY_TOKEN}`,
      },
      body: JSON.stringify({
        profileScraperMode: "Profile details no email ($4 per 1k)",
        queries: [url],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${await response.text()}`);

    return (await response.json()) as HarvestItem[];
  } catch (error) {
    const { name, message } = error as Error;
    if (name === "TimeoutError") {
      throw new AppError(504, "TIMEOUT", "This is taking too long. Please try again.");
    }
    throw sourceError(message);
  }
}

// Details go to the server log only. The user sees a general message.
function sourceError(details: string) {
  console.error("HarvestAPI error:", details);
  return new AppError(502, "SOURCE_ERROR", "The data source has a problem. Try again later.");
}

export function toProfile(item: HarvestItem): Profile {
  return {
    name: `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim(),
    headline: item.headline || null,
    photoUrl: item.photo || null,
    location: item.location?.linkedinText || null,
    about: item.about || null,
    experience: (item.experience ?? []).map((job) => ({
      title: job.position || null,
      company: job.companyName || null,
      start: job.startDate?.text || null,
      end: job.endDate?.text || null,
      description: job.description || null,
    })),
    education: (item.education ?? []).map((study) => ({
      school: study.schoolName || null,
      degree: study.degree || null,
      field: study.fieldOfStudy || null,
      start: study.startDate?.text || null,
      end: study.endDate?.text || null,
    })),
    skills: (item.skills ?? []).map((skill) => skill.name),
  };
}
