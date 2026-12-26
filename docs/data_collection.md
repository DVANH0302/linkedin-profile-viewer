# Data collection: how we get LinkedIn profile data

The app takes a LinkedIn profile URL and shows that person's name, headline, photo, experience, education and skills. LinkedIn has no public API for this, so we compared five options.

**Decision: Apify + HarvestAPI.** It was the only option we found that accepts any profile URL, covers every required field and can be used on a free plan with a personal email.

Research date: December 2026. Prices and limits may change.

## Comparison

| Option | Any profile URL? | Headline | Photo | Experience | Education | Skills | Free limit | Decision |
|---|---|---|---|---|---|---|---|---|
| Official LinkedIn API | No | No | Signed-in user only | No | No | No | 500 requests per member per day | Rejected |
| Our own scraper | Yes, but can be blocked | Not in the data we read | Yes | Partial | Partial | Not in the data we read | No fee | Rejected |
| Bright Data | Yes | Rarely filled | Yes | Rarely filled | Rarely filled | Not in the documented sample | 5,000 records per month | Rejected |
| People Data Labs | Only people in its database | Unclear on the free plan | No field found | Yes | Yes | Unclear on the free plan | 100 lookups per month | Rejected |
| **Apify + HarvestAPI** | **Yes** | **Yes** | **Yes** | **Yes** | **Yes** | **Yes** | **200 profiles in total** | **Chosen** |

How far we tested each one:

| Option | Evidence |
|---|---|
| Official LinkedIn API | Documentation only. Not called with a real token. |
| Our own scraper | Run on two profiles: it worked for a well-known person and was blocked for an ordinary one. |
| Bright Data | Called with real keys from two new accounts, but the API answered `HTTP 400: Customer is not active` both times. No profile was returned, so we judged it from its documentation. |
| People Data Labs | Documentation only. Sign-up did not accept a personal email. |
| Apify + HarvestAPI | Run on real profiles with good results. |

## 1. Official LinkedIn API: rejected

The available product is "Sign In with LinkedIn using OpenID Connect". It is made for login, not for looking people up.

```
GET https://api.linkedin.com/v2/userinfo
Authorization: Bearer <access token>
```

The request has no place for a profile URL. LinkedIn works out whose data to return from the token, and a token belongs to the one person who signed in and clicked "Allow".

| Token used | Data returned |
|---|---|
| Mine | My name and photo |
| Anna's, after Anna clicks "Allow" | Anna's name and photo |
| Mine, when I want Bill Gates | Still my name and photo |

In our app, the person behind the pasted URL is not there to sign in. Even if they were, the API returns only name, photo, locale and email. It has no headline, experience, education or skills.

## 2. Our own scraper: rejected

We download the public page without logging in and read the structured data (JSON-LD) that LinkedIn embeds in it.

What happened when we tried it:

- **Ordinary profile:** blocked with HTTP 999.
- **Well-known profile, using `curl`:** also blocked with HTTP 999.
- **Well-known profile, using Node.js:** succeeded. It returned the name, photo, location, about text, current jobs with start years, and education.
- Even when it worked, the structured data had no headline, skills or job descriptions.

Why we rejected it:

- Skills and headline are required.
- It failed on an ordinary profile, which is what most users will look up.
- LinkedIn does not explain why it blocks a request, and requests from a cloud host may be blocked more often than requests from a home connection.
- LinkedIn opposes scraping.
- Using a logged-in account's cookie might return more data, but it would put that account at risk of a ban. We did not try it.

## 3. Bright Data: rejected

Bright Data is a commercial scraping company. We send it a URL and it returns JSON collected from the public, logged-out page.

It has the largest free allowance of the five. However, its documentation says LinkedIn restricted public access to position, experience and education on November 13, 2025. Bright Data reports that those fields went from being filled 50-64% of the time to about 2%, and that the remaining values come from an old cache.

Experience and education are required, so a large free allowance does not help.

## 4. People Data Labs: rejected

People Data Labs looks people up in its own database instead of visiting LinkedIn. This carries less scraping risk, but:

- Sign-up did not accept a personal email, so we could not test it.
- We found no photo field in its documentation.
- Records can be out of date.
- "Not found" means the person is not in its database, not that the LinkedIn profile does not exist.

## 5. Apify + HarvestAPI: chosen

These are two different things:

- **Apify** is a platform that hosts and runs scrapers. It handles accounts, billing and the API.
- **HarvestAPI** is an independent developer that publishes a LinkedIn profile scraper on Apify.

```
Our backend -> Apify API -> HarvestAPI scraper -> LinkedIn
Our backend <- JSON      <- Apify
```

The `APIFY_TOKEN` identifies us as an Apify customer. Unlike the official API's token, it is not tied to a LinkedIn member, so we can send any profile URL with it. It must stay on the server and never reach the browser.

### Cost

- Apify's free plan includes $5 of credit per month and needs no card.
- One profile costs about $0.004.
- HarvestAPI limits free users to 200 profiles in total, so we reach that limit before the credit runs out.
- When the free credit is used up, Apify pauses the service and does not send a bill.

### Risks and limits

| Risk | What we plan to do |
|---|---|
| The 200-profile limit runs out | Cache results, limit requests per visitor, and use saved sample data in tests |
| Scraping goes against LinkedIn's wishes. LinkedIn sued Proxycurl, a similar service, which shut down in July 2025 | Use it only for a small demo. A real product would need legal advice or a licensed data source |
| The scraper breaks or is abandoned | Keep all vendor code in one file so the source can be replaced, and show a clear error |
| HarvestAPI does not explain how it collects the data | State this openly. We cannot check it ourselves |
| Profiles contain personal data | Keep cached data for a short time only, and never commit real responses to the repository |

## Sample code

Each option except People Data Labs, which we could not access, has one small function in [`spike/`](../spike/). The rejected options print the raw response. HarvestAPI's response is reduced to the fields the app needs.

| Option | File |
|---|---|
| Official LinkedIn API | [`spike/official.ts`](../spike/official.ts) |
| Our own scraper | [`spike/scraper.ts`](../spike/scraper.ts) |
| Bright Data | [`spike/brightdata.ts`](../spike/brightdata.ts) |
| Apify + HarvestAPI | [`spike/harvestapi.ts`](../spike/harvestapi.ts) |

Put the keys in `.env` (see `.env.example`), then run one with a profile URL:

```
node --env-file=.env --experimental-strip-types spike/run.ts harvestapi "https://www.linkedin.com/in/some-person"
```

## Sources

- [LinkedIn: Sign In with LinkedIn using OpenID Connect](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2)
- [Bright Data: LinkedIn data policy change](https://docs.brightdata.com/products/scrapers/linkedin/data-policy-change)
- [Bright Data: free tier](https://docs.brightdata.com/general/account/billing-and-pricing/free-tier.md)
- [People Data Labs: enrichment inputs](https://docs.peopledatalabs.com/docs/input-parameters-person-enrichment-api)
- [People Data Labs: pricing](https://www.peopledatalabs.com/pricing/person)
- [Apify: pricing](https://apify.com/pricing)
- [HarvestAPI: LinkedIn profile scraper](https://apify.com/harvestapi/linkedin-profile-scraper)
- [LinkedIn: statement on the Proxycurl case](https://news.linkedin.com/2025/LinkedInWinsLegalBattleToProtectMemberData)
- [Report on the Proxycurl shutdown](https://www.startuphub.ai/news/the-1-linkedin-scraping-startup-proxycurl-shuts-down)
