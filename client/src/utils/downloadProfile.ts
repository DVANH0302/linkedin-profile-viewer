import type { Profile } from "../types";

// Saves the profile as a file, such as "anna-example.json". It does not call our backend.
export function downloadProfile(profile: Profile) {
  // Step 1: turn the profile into text. The 2 adds line breaks and spaces, so it is easy to read.
  const text = JSON.stringify(profile, null, 2);

  // Step 2: put the text in a file in the browser's memory, and get a temporary link to it.
  const file = new Blob([text], { type: "application/json" });
  const fileUrl = URL.createObjectURL(file);

  // Step 3: click a download link from code. The browser saves the file.
  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = `${profile.name.toLowerCase().replaceAll(" ", "-")}.json`;
  link.click();

  // Step 4: remove the temporary link to free the memory.
  URL.revokeObjectURL(fileUrl);
}
