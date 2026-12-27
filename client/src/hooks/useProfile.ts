import { useState } from "react";
import { getProfile } from "../api/profile";
import type { Profile } from "../types";

// The page is always in exactly one of these states.
type ProfileState =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "success"; profile: Profile }
  | { status: "error"; message: string };

export function useProfile() {
  const [state, setState] = useState<ProfileState>({ status: "empty" });

  async function search(url: string) {
    setState({ status: "loading" });
    try {
      const profile = await getProfile(url);
      setState({ status: "success", profile });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setState({ status: "error", message });
    }
  }

  return { state, search };
}
