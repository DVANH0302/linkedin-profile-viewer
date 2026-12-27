# AI usage

## Where I corrected the AI

- **Claude assumed:** our own LinkedIn scraper would not work. It had only read about it, not tested it.
- **I asked:** write the code anyway, so we can test it.
- **Result:** it worked on a famous profile, but LinkedIn blocked it on mine (HTTP 999). The data also had no headline or skills.
- **Decision:** still rejected, but based on real tests instead of an assumption.
- **Claude guessed** `trust proxy` = 1 for Render, but a live test showed it counted proxies, not visitors. Claude then suggested trying different numbers. I rejected that as unreliable, so we switched to Cloudflare's `CF-Connecting-IP` header.
