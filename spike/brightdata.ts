// REJECTED: its docs say experience and education are almost always empty.
export async function brightdata(url: string) {
  // The dataset_id tells Bright Data to use its LinkedIn profile scraper.
  const response = await fetch(
    "https://api.brightdata.com/datasets/v3/scrape?dataset_id=gd_l1viktl72bvl7bjuj0&format=json",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.BRIGHTDATA_API_KEY}`,
      },
      body: JSON.stringify({ input: [{ url }] }),
    },
  );
  if (!response.ok) throw new Error(`Bright Data error ${response.status}: ${await response.text()}`);

  return response.json();
}
