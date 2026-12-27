# AI usage

**Tool:** Claude Code only.

## What I used it for

- **Assisted me with:** brainstorming, comparing data sources and writing the spec.
- **Wrote:** the code, tests, CI and docs.
- **My part:** I chose the data source, stack and features, approved each plan, reviewed the code, and did the commits, merges and Render setup.

## Where I corrected the AI

- **Rate limit per visitor on Render**
  - **Situation:** the API has a rate limit of 10 requests per 15 minutes for each visitor, based on their IP address. On Render, requests pass through proxies before they reach our app, so the app has to work out the visitor's real IP. Claude guessed the Express setting `trust proxy` = 1. A live test showed this read a proxy's IP instead, so different visitors could share one limit and block each other.
  - **Task:** find each visitor's real IP in a reliable way.
  - **Action:** Claude suggested trying different numbers. I rejected that as unreliable, so we switched to Cloudflare's `CF-Connecting-IP` header.
  - **Result:** on the live site, my requests now use one steady counter, and faked headers do not get around the limit.
