# LinkedIn Profile Viewer

[![CI](https://github.com/DVANH0302/linkedin-profile-viewer/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DVANH0302/linkedin-profile-viewer/actions/workflows/ci.yml)

Paste a LinkedIn profile URL and see that person's name, headline, photo, experience, education and skills.

**Live app:** https://linkedin-profile-viewer-0tao.onrender.com

> The free host sleeps after 15 minutes without visitors, so the first visit can take about a minute.

![The profile page, showing my own LinkedIn profile](docs/screenshot.png)

## Features

- Checks that the link is a LinkedIn profile URL
- Profile page that works on a phone and a desktop
- Clear messages for loading, invalid URL, profile not found and data source errors
- Cache, so the same profile is not fetched twice within 24 hours
- Request limits, to protect the free quota
- Download the profile as JSON

## Setup

You need Node.js 22.13 or newer and a free [Apify](https://console.apify.com) account.

1. Install the packages:
   ```
   git clone https://github.com/DVANH0302/linkedin-profile-viewer.git
   cd linkedin-profile-viewer
   npm ci
   ```
2. Copy `.env.example` to `.env` and set `APIFY_TOKEN` (Apify console → Settings → API & Integrations). The other variables are optional.
3. Start the app and open http://localhost:5173:
   ```
   npm run dev
   ```

| Command | What it does |
|---|---|
| `npm test` | Unit and integration tests. No keys needed |
| `npm run test:e2e` | Browser tests. Run `npx playwright install chromium` once before |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check the TypeScript types |
| `npm run build` | Build the client for production |

## How I get the data

LinkedIn has no public API that returns any person's profile, so I compared five options.

| Option | What I found | Decision |
|---|---|---|
| Official LinkedIn API | Only returns the name and photo of the person who logs in, not of any URL | Rejected |
| My own scraper | Worked on a famous profile, but LinkedIn blocked an ordinary one (HTTP 999). No headline or skills | Rejected |
| Bright Data | Its documentation says experience and education are now rarely filled. My accounts were not activated, so I could not test it | Rejected |
| People Data Labs | Sign-up needs a work email, so I could not test it. I found no photo field in its documentation | Rejected |
| **Apify + HarvestAPI** | Accepts any profile URL and returned every field I need on real profiles | **Chosen** |

**Apify** is a platform that runs scrapers. **HarvestAPI** is a LinkedIn scraper that an independent developer publishes there. The free plan needs no card.

### Risks and limits

| Risk | What I do about it |
|---|---|
| Free users get 200 profiles in total | Cache, a limit per visitor, and 20 new profiles a day for the whole app |
| Scraping goes against LinkedIn's wishes. LinkedIn sued a similar service, Proxycurl, which shut down in 2025 | Small demo only. A real product needs legal advice or a licensed data source |
| Profiles are personal data | No database. The cache is in memory and lasts 24 hours at most. The only real profile in this repository is my own, in the screenshot |
| I depend on one provider, and it does not explain how it collects the data | All its code is in [one file](server/src/repositories/harvestapi.repository.ts), so I can replace it |

The full comparison, with sources and what I tested, is in [docs/data_collection.md](docs/data_collection.md).

## Architecture

![Architecture: client, Express server, in-memory cache and HarvestAPI](docs/architecture.png)

1. The client sends the LinkedIn URL to the Express server.
2. The server checks the rate limit and the URL, then looks in the cache. A cached profile goes straight to step 4.
3. If it is not cached, the server checks the daily limit, fetches the profile from HarvestAPI, keeps only the fields the page needs and saves them in the cache.
4. The server sends the profile back to the client.

- **Server:** route → controller → service → repository. Each layer has one job.
- **Client:** one hook keeps the page state, and components only display it.
- **Security:** the Apify token stays on the server.

The API responses and error codes are in [spec.md](spec.md).

## Key decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| React and Express in one Render service | One link and one deployment | The free plan sleeps, so the first visit is slow |
| Cache and limits in memory | No database to set up or pay for | Both are lost when the server restarts |
| Limit visitors by IP address, from Cloudflare's `CF-Connecting-IP` header | Counting Render's proxies was unreliable: visitors shared a limit | People on the same Wi-Fi still share one limit |
| 20 new profiles a day for everyone | Protects the 200 free profiles | On a busy day, new profiles are blocked. Cached ones still work |
| URL checked on the server only | One set of rules, and the browser cannot skip it | An invalid URL needs a request before the message appears |

## Tests and CI/CD

- **Unit tests:** URL validation, converting HarvestAPI's data, cache expiry.
- **Integration tests:** the full API flow from URL to profile, every error, both limits and the cache. HarvestAPI is always faked.
- **Browser tests:** Playwright searches for a profile in a real browser, tries an invalid URL and checks a phone-size screen. The profile is faked.
- **CI:** GitHub Actions runs install, lint, typecheck, build and all tests on every push and pull request. A failing check blocks merging to `main`.
- **CD:** merging to `main` deploys to Render after the checks pass. Settings are in [docs/deploy-config.md](docs/deploy-config.md).

## What I would do next

- Keep the cache and limits in Redis, so they survive a restart
- Add a second data source, in case HarvestAPI stops working
- Compare two profiles side by side
- Show company logos

## AI usage

See [AI_USAGE.md](AI_USAGE.md).
