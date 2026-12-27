import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getCachedProfile, saveCachedProfile } from "../src/repositories/cache.repository";
import { toProfile } from "../src/repositories/harvestapi.repository";

// Main flow: save a profile -> move a fake clock forward -> it is still there, or it has expired.

const url = "https://www.linkedin.com/in/anna";
const anna = toProfile({ firstName: "Anna" });
const HOUR_MS = 60 * 60 * 1000;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it("returns null for a profile it does not have", () => {
  expect(getCachedProfile("https://www.linkedin.com/in/nobody")).toBeNull();
});

it("keeps a profile for 24 hours", () => {
  saveCachedProfile(url, anna);

  vi.advanceTimersByTime(23 * HOUR_MS);
  expect(getCachedProfile(url)).toEqual(anna);

  vi.advanceTimersByTime(1 * HOUR_MS);
  expect(getCachedProfile(url)).toBeNull();
});
