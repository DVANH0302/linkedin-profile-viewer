// Usage: node --env-file=.env --experimental-strip-types spike/run.ts <source> <linkedin-url>
import { brightdata } from "./brightdata.ts";
import { harvestapi } from "./harvestapi.ts";
import { official } from "./official.ts";
import { scraper } from "./scraper.ts";

const sources: Record<string, (url: string) => Promise<unknown>> = {
  harvestapi,
  brightdata,
  official,
  scraper,
};

const [sourceName, url] = process.argv.slice(2);
const getProfile = sources[sourceName];

if (!getProfile) {
  console.error("Unknown source. Use: harvestapi, brightdata, official or scraper");
} else if (!/^https:\/\/([a-z]+\.)?linkedin\.com\/in\/./.test(url)) {
  console.error("Invalid LinkedIn profile URL");
} else {
  try {
    console.log(JSON.stringify(await getProfile(url), null, 2));
  } catch (error) {
    console.error((error as Error).message);
  }
}
