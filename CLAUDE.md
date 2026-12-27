# CLAUDE.md

LinkedIn profile viewer: the user pastes a LinkedIn profile URL and sees that person's name, headline, photo, experience, education and skills.

This is a take-home project. The owner must be able to explain and change every line in a live interview, so **simple code matters more than clever code**.

- `spec.md`: what we build. Read it before starting a task.
- `docs/data_collection.md`: why we chose HarvestAPI.
- `docs/deploy-config.md`: how the app is hosted on Render.

## Stack

- `client/`: React, Vite, TypeScript, Tailwind, shadcn/ui
- `server/`: Express, TypeScript. No database. Cache and rate limit are in memory.
- Tests: Vitest and Supertest for the server, Playwright (`client/e2e/`) for the page
- CI: GitHub Actions. Hosting: one Render service, where Express also serves the built client.

## How we work

1. **Plan:** describe the approach and the files involved. Wait for approval before writing code.
2. **Build:** one small piece at a time. Do not start the next one early.
3. **Test:** a backend feature is not finished until its tests pass.
4. **Explain:** say what the code does in plain language, then ask 2-3 interview-style questions about it.
5. **Commit:** suggest a commit message. The owner commits. Never commit or push.

If the code needs to differ from `spec.md`, update the spec first.

## Communication

- Reply in short, concise bullet points.
- Link to the exact code to review, with line numbers: `[route.ts:12](server/src/route.ts#L12)`.
- When code has several steps or files, draw the flow as a small text diagram.

## Architecture

### Backend: controller, service, repository

```
Request
  -> middleware    visitor rate limit
  -> controller    read the request, check the URL, send the response
  -> service       decide what to do: cache, daily limit, fetch
  -> repository    get the data: HarvestAPI or cache
Any error -> error middleware -> JSON error response
```

```
server/src/
  index.ts                             start the server
  app.ts                               create the Express app (tests use this)
  config.ts                            limits read from environment variables
  routes/profile.routes.ts             connect the URL path to the controller
  middleware/rateLimit.ts
  middleware/errorHandler.ts           the only place that sends error responses
  controllers/profile.controller.ts
  services/profile.service.ts
  repositories/harvestapi.repository.ts
  repositories/cache.repository.ts
  utils/linkedinUrl.ts                 URL validation
  errors.ts                            AppError: status, code, message
  types.ts                             Profile
```

- Each layer only calls the layer below it.
- Only the controller and middleware use `req` and `res`.
- Only the service has business rules. Repositories do not make decisions.
- Use plain functions, not classes. `AppError` is the only exception.

### Frontend: page, hook, api, components

```
App.tsx            choose what to show: empty, loading, profile or error
  -> hook          keep the state and start the request
  -> api           call our backend
  -> components    receive props and display them
```

```
client/src/
  App.tsx
  hooks/useProfile.ts
  api/profile.ts                       the only file that uses fetch
  components/                          ProfileForm, ProfileSkeleton, ProfileView, ProfileHeader, Section, TimelineItem, About, Experience, Education, Skills
  components/ui/                       shadcn/ui components
  utils/formatDates.ts                 "Jan 2022 – Present"
  utils/downloadProfile.ts             save the profile as a JSON file
  types.ts                             Profile, same as the server's
```

- Components do not fetch data. They only get props.
- State uses `useState` in the hook. No state library.

## Code style

- The owner is mostly new to React, Express and TypeScript. Use basic features and explain any new idea.
- Small functions, clear names, and no abstraction until it is needed twice.
- Avoid `any`, except where raw HarvestAPI data comes in.
- Comments explain why, not what. For a function with several steps, number them: `// Step 1: ...`.
- Each test file starts with one short comment showing its main flow: input -> what runs -> expected result.
- Ask before adding a package. Add only the shadcn/ui components we use.

## Data source rules

- Keep all HarvestAPI code in one file, so the source can be replaced.
- The client only calls our own API. The Apify token stays on the server.
- Automated tests always use fake responses. They must run without keys.
- Real calls are allowed for manual checks. Say when you make one: the free plan allows 200 profiles in total.
- Never commit real profile data. The only exception is the owner's own profile in the README screenshot. Use invented people in tests.

## Secrets

- Never open, print or edit `.env`. Running a command that loads it is fine.
- Never put a key in the code. List new variable names in `.env.example`.

## Honesty

- Say what was tested and what is only assumed.
- When the owner corrects a mistake, suggest a short bullet for `AI_USAGE.md` and wait for approval.
