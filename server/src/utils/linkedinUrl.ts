export function cleanLinkedInUrl(input: string): string | null {
  // Step 1: remove spaces, and add https:// if it is missing.
  const text = input.trim();
  const link = /^https?:\/\//i.test(text) ? text : `https://${text}`;

  // Step 2: stop if it is not a real URL.
  if (!URL.canParse(link)) return null;
  const { hostname, pathname } = new URL(link);

  // Step 3: the website must be LinkedIn.
  // The dot matters: without it, "notlinkedin.com" would be accepted.
  const isLinkedIn = hostname === "linkedin.com" || hostname.endsWith(".linkedin.com");
  if (!isLinkedIn) return null;

  // Step 4: the path must be /in/<name>.
  // "/in/anna/" splits into "", "in", "anna", "".
  const [, section, name] = pathname.split("/");
  if (section !== "in" || !name) return null;

  // Step 5: return one standard link, so the same person has one cache key.
  return `https://www.linkedin.com/in/${name.toLowerCase()}`;
}
