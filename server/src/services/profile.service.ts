import { DAILY_LIMIT } from "../config";
import { AppError } from "../errors";
import { getCachedProfile, saveCachedProfile } from "../repositories/cache.repository";
import { fetchProfile } from "../repositories/harvestapi.repository";
import type { Profile } from "../types";

// Counts the calls of all visitors together, to protect the 200 free HarvestAPI profiles.
let currentDay = "";
let callsToday = 0;

export async function findProfile(url: string): Promise<Profile> {
  // Step 1: use the cached profile if we have one. This is free.
  const cached = getCachedProfile(url);
  if (cached) return cached;

  // Step 2: stop if we already made too many HarvestAPI calls today.
  countHarvestApiCall();

  // Step 3: call HarvestAPI.
  const profile = await fetchProfile(url);

  // Step 4: remember the profile for next time.
  saveCachedProfile(url, profile);
  return profile;
}

function countHarvestApiCall() {
  // A new day (UTC) starts again from zero.
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDay) {
    currentDay = today;
    callsToday = 0;
  }

  if (callsToday >= DAILY_LIMIT) {
    throw new AppError(503, "LIMIT_REACHED", "The demo has reached its limit. Try again later.");
  }
  callsToday++;
}
