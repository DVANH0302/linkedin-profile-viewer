// REJECTED: LinkedIn often blocks it (error 999), and the data has no headline or skills.
export async function scraper(url: string) {
  // 1. Download the public page without logging in.
  const response = await fetch(url);
  if (!response.ok) throw new Error(`LinkedIn error ${response.status}`);
  const html = await response.text();

  // 2. Find the block of JSON that LinkedIn puts in the page for search engines.
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error("No profile data in the page (probably a login page)");

  // 3. The block also describes posts and articles. We only want the person.
  const data = JSON.parse(match[1]);
  return data["@graph"].find((item: any) => item["@type"] === "Person");
}
