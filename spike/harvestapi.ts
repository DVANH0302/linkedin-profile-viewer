// CHOSEN: Apify runs the HarvestAPI scraper and returns the profile as JSON.
export async function harvestapi(url: string) {
  // 1. Ask Apify to run the scraper for this URL and wait for the result.
  const response = await fetch(
    "https://api.apify.com/v2/actors/harvestapi~linkedin-profile-scraper/run-sync-get-dataset-items",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.APIFY_TOKEN}`,
      },
      body: JSON.stringify({
        profileScraperMode: "Profile details no email ($4 per 1k)",
        queries: [url],
      }),
    },
  );
  if (!response.ok) throw new Error(`Apify error ${response.status}: ${await response.text()}`);

  // 2. Apify returns a list. We sent one URL, so we want the first item.
  const items = await response.json();
  const person = items[0];
  if (!person?.firstName) throw new Error(`Profile not found. Response: ${JSON.stringify(items)}`);

  // 3. Keep only the fields our app needs.
  return {
    name: `${person.firstName} ${person.lastName}`,
    headline: person.headline,
    photo: person.photo,
    experience: person.experience?.map((job: any) => ({
      title: job.position,
      company: job.companyName,
      start: job.startDate?.text,
      end: job.endDate?.text,
    })),
    education: person.education?.map((item: any) => ({
      school: item.schoolName,
      degree: item.degree,
      field: item.fieldOfStudy,
    })),
    skills: person.skills?.map((skill: any) => skill.name),
  };
}
