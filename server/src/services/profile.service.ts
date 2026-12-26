import { fetchProfile } from "../repositories/harvestapi.repository";
import type { Profile } from "../types";

// The cache and the daily limit will be added here.
export async function findProfile(url: string): Promise<Profile> {
  return fetchProfile(url);
}
