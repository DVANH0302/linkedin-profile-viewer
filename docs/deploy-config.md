# Deployment: Render

**Live app:** https://linkedin-profile-viewer-0tao.onrender.com

One free Render web service runs the whole app. Express answers `/api/...` and also sends the built React page, so there is one link and one deployment.

## How a change goes live

```
pull request -> CI passes -> merge to main -> CI passes on main -> Render builds and deploys
```

## Settings

The service was created by hand in the Render dashboard, not with a `render.yaml` file, because there is only one service.

| Setting | Value |
|---|---|
| Type | Web Service |
| Language | Node |
| Branch | `main` |
| Root directory | Empty |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm run start -w server` |
| Instance type | Free |
| Health check path | `/api/health` |
| Auto-deploy | After CI checks pass |

- **Build command:** installs the exact packages from `package-lock.json`, then builds React into `client/dist`. `--include=dev` makes sure Vite is installed, because the build needs it.
- **Start command:** starts Express. It runs every time the service starts, including after it sleeps.
- **Health check:** Render calls this address to see if the app is working. It does not call HarvestAPI, so it costs nothing.

## Environment variables

Set these in the Render dashboard, never in the repository.

| Name | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `APIFY_TOKEN` | The Apify API token |

Render sets `PORT` itself.

## Visitor IP

Render is behind Cloudflare, which puts the visitor's IP in the `CF-Connecting-IP` header. The visitor limit uses that header, so we do not need to know how many proxies Render has.

## Limits of the free plan

- The service sleeps after 15 minutes without visitors. Waking up takes about one minute.
- The cache and rate limits are kept in memory, so they are lost when the service sleeps, restarts or deploys.

## Check a deployment

- `/` shows the page.
- `/api/health` returns `{"status":"ok"}`.

## Run the production version locally

```
npm run build
npm run start -w server
```

Then open http://localhost:3000.
