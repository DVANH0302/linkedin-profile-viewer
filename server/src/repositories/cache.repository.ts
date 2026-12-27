import type { Profile } from "../types";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Key: the clean LinkedIn URL. Lives in memory, so a restart empties it.
const cache = new Map<string, { profile: Profile; expiresAt: number }>();

export function getCachedProfile(url: string): Profile | null {
  const entry = cache.get(url);
  if (!entry) return null;

  // Too old: delete it, so it is fetched again.
  if (Date.now() >= entry.expiresAt) {
    cache.delete(url);
    return null;
  }

  return entry.profile;
}

export function saveCachedProfile(url: string, profile: Profile) {
  cache.set(url, { profile, expiresAt: Date.now() + ONE_DAY_MS });
}
