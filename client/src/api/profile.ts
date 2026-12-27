import type { Profile } from "../types";

// Asks our backend for a profile. If it fails, throws an Error with a message for the user.
export async function getProfile(url: string): Promise<Profile> {
  // Step 1: send the request. encodeURIComponent keeps characters like ? and & safe.
  let response: Response;
  try {
    response = await fetch(`/api/profile?url=${encodeURIComponent(url)}`);
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }

  // Step 2: read the JSON. If the server is down, the answer may not be JSON.
  const body = await response.json().catch(() => null);

  // Step 3: return the profile, or throw the backend's error message.
  if (!response.ok || !body) {
    throw new Error(body?.error?.message ?? "Something went wrong. Please try again.");
  }
  return body;
}
