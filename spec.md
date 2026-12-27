# Spec: LinkedIn profile viewer

Deadline: Monday, December 28, 2026.

## 1. Goal

The user pastes a LinkedIn profile URL and sees that person's profile on a clear, readable page.

**Not included:** login, database, PDF export, comparing profiles, dark mode, sample profile.

## 2. Flow

```
Browser                     Express                          Apify
  |  GET /api/profile?url=…   |                                |
  |-------------------------->| 1. Rate limit?  over → 429     |
  |                           | 2. URL valid?   no → 400       |
  |                           | 3. In cache?    yes → return   |
  |                           | 4. Daily limit? over → 503     |
  |                           | 5. Fetch profile ------------->|
  |                           |<-------------------------------|
  |                           | 6. Keep needed fields, cache   |
  |<--------------------------|                                |
  |  show profile or error    |                                |
```

## 3. API

`GET /api/profile?url=<LinkedIn URL>`

**Success: 200**

```ts
type Profile = {
  name: string;
  headline: string | null;
  photoUrl: string | null;
  location: string | null;
  about: string | null;
  experience: {
    title: string | null;
    company: string | null;
    start: string | null;
    end: string | null;
    description: string | null;
  }[];
  education: {
    school: string | null;
    degree: string | null;
    field: string | null;
    start: string | null;
    end: string | null;
  }[];
  skills: string[];
};
```

Missing text is `null`. A missing list is `[]`.

**Error**

```json
{ "error": { "code": "NOT_FOUND", "message": "We couldn't find this profile." } }
```

| Case | Status | Code | Message |
|---|---|---|---|
| Invalid URL | 400 | `INVALID_URL` | Please enter a LinkedIn profile URL, like linkedin.com/in/name. |
| Profile not found | 404 | `NOT_FOUND` | We couldn't find this profile. |
| Too many requests from one visitor | 429 | `RATE_LIMITED` | Too many searches. Try again in a few minutes. |
| A bug in our server | 500 | `INTERNAL_ERROR` | Something went wrong. Please try again. |
| HarvestAPI failed | 502 | `SOURCE_ERROR` | The data source has a problem. Try again later. |
| Daily limit or quota reached | 503 | `LIMIT_REACHED` | The demo has reached its limit. Try again later. |
| No answer within 60 seconds | 504 | `TIMEOUT` | This is taking too long. Please try again. |

Details from HarvestAPI are written to the server log and never sent to the browser.

## 4. Backend

### URL validation

- Accept `linkedin.com/in/<name>`, with or without `https://`, `www.`, a country prefix such as `vn.`, a trailing slash or `?query`.
- Reject everything else: other websites, company pages, empty text.
- Turn every accepted URL into `https://www.linkedin.com/in/<name>` in lowercase. This is also the cache key.

### HarvestAPI

- Call it through Apify with `APIFY_TOKEN`.
- It returns a list. We send one URL and use the first item.
- Not found looks like `{ "element": null, "status": 404, "error": "Profile not found" }`. Checked with a real call on December 26, 2026.
- Unknown: what it returns after the 200-profile limit. Until we see it, it is treated as `SOURCE_ERROR`.

### Cache and limits

| Rule | Value |
|---|---|
| Cache | 24 hours, successful profiles only |
| Visitor limit | 10 requests per 15 minutes, by IP address (from Cloudflare's `CF-Connecting-IP` header). Invalid links count too. Change with `VISITOR_LIMIT` and `VISITOR_WINDOW_MINUTES` |
| Daily limit for the whole app | 20 HarvestAPI calls, shared by everyone. Cached profiles do not count. Change with `DAILY_LIMIT` |

All three are in memory, so they reset when the server restarts or sleeps.

## 5. Frontend

One page with four states:

```
        submit                 success
Empty ----------> Loading ---------------> Profile
                     |
                     | error
                     v
                   Error (message; the form stays, so the user can try again)
```

- **Order:** header (photo, name, headline, location), about, experience, education, skills.
- **Loading:** skeleton with the text "Loading profile. This can take a few seconds."
- **No answer from our server:** "We couldn't reach the server. Check your connection and try again."
- **Style:** white page with bordered cards, blue as the only accent colour, experience and education as a timeline.
- **Missing photo:** show initials.
- **Empty section:** hide it.
- **Export:** a "Download JSON" button on the profile. The browser makes the file from the data it already has, so it does not call our API.
- **Layout:** readable on a phone (360px) and a desktop, with no sideways scrolling.

## 6. Tests

HarvestAPI is always faked, so no key is needed.

- **Unit:** URL validation, converting HarvestAPI data to `Profile`, cache expiry.
- **Integration:** `GET /api/profile` for success, invalid URL, not found, source error, timeout, both limits, and the same URL twice calling HarvestAPI once.
- **Browser (Playwright):** a search that shows a profile, an invalid URL, and no sideways scrolling on a phone. The profile is faked in the browser.

## 7. CI/CD

- **CI:** GitHub Actions runs install, lint, typecheck, unit tests, integration tests, build and browser tests on every push and pull request. A failing check blocks merging to `main`.
- **CD:** Render deploys `main` automatically after the checks pass.
- `APIFY_TOKEN` is set in Render's settings, never in the repo.

## 8. Tasks

- [x] 1. Create the project: client, server, lint, typecheck, test setup
- [x] 2. GitHub repo, CI and branch protection
- [x] 3. First deployment to Render
- [x] 4. URL validation
- [x] 5. HarvestAPI call and conversion to `Profile`
- [x] 6. `/api/profile` route with errors
- [x] 7. Cache and limits
- [x] 8. URL form with loading and error states
- [x] 9. Profile page
- [x] 10. Download JSON
- [ ] 11. README, `AI_USAGE.md`, final check on phone and desktop
- [ ] 12. Video and submission

## 9. Done when

- A real profile URL works on the deployed site.
- Every error in section 3 shows its message.
- CI is green and blocks a failing pull request.
- The README has setup steps, architecture, the data source section, trade-offs, next steps, the CI badge and the live URL.
