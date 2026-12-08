# LDN Solana Liquidity Evidence

Independent, read-only research dashboard built from 8 December 2026 for the CoinGecko × Superteam Long Tail Analytics, Data & Media track. New feature/code for this hackathon, with no wallet signing, trading, or user deposits.

## Run locally

Node.js 22+; no npm dependencies. Copy `.env.example` to `.env` and set your own authorized `COINGECKO_API_KEY`. Run `npm test` and `npm start`; open http://127.0.0.1:3000. No key means an explicit unavailable state, not synthetic data. Test fixtures never appear in the app. Keep `.env` private.

## How CoinGecko API is used

The server queries [Top Pools by Network](https://docs.coingecko.com/reference/top-pools-network) with `network=solana`, `include=dex`, `page=1`, `sort=h24_volume_usd_desc`, using the [Pro API header](https://docs.coingecko.com/reference/authentication). One-minute caching, shared in-flight request, timeout, bounded stale fallback and error backoff limit calls. Data attribution appears on the dashboard and in JSON exports.

Public demo architecture: GitHub Pages serves a timestamped snapshot, refreshed manually with the snapshot script. No API key, raw credentials or unrestricted upstream proxy is sent to visitors. The official GeckoTerminal public API (CoinGecko onchain data) is used until the Analyst secret can be configured securely. The data source and retrieval timestamp are visible. A template for two-hour refresh using GitHub Actions is under deployment/pages-workflow.example.yml, but it is NOT active because the current GitHub authorization does not permit workflow writes. Copy it into .github/workflows only after reviewing permissions and securely configuring the secret. On-demand refresh remains available via the local server. The complimentary key expires on 31 December 2026. No paid upgrade requested.

## How Solana is used

Solana pool addresses, DEX relationships, pool reserve, transactions, 24-hour volume and creation time form the core evidence. Each pool links to its GeckoTerminal Solana record. The app computes volume/reserve turnover and pool age, exposes coverage and provenance, and exports a filtered research snapshot. Pool reserve does not imply executable depth; high turnover is a research observation, not proof of manipulation. Names are untrusted. No market-wide or profit claims are made from the first-page sample.

## Verification

Registration acknowledged on 8 Dec 2026 (Madrid time). Complimentary Analyst credentials received. Separate read-only request to the official Solana pools endpoint returned 20 records at 2026-12-07 23:40:29 UTC. Seven automated tests use deterministic synthetic fixtures. A real Chromium browser test using the public GeckoTerminal endpoint rendered 20 Solana pools, filtered and exported 8 records, verified the no-results state and mobile rendering. For public-data local testing, set LDN_PUBLIC_DATA=1 without a key. The current secure credential-transfer route did not allow direct provisioning, so the public preview uses the explicitly identified public data source until the owner configures the GitHub Actions secret COINGECKO_API_KEY. The direct authenticated Analyst endpoint test below passed; local application-route verification and persistent owner-side configuration remain pending.

Submission deadline 15 Dec 2026 23:59 UTC. Independent contest entry, not an official CoinGecko product.

## Public deployment and demo

- [Public application](https://luxedigitalnest.github.io/ldn-solana-liquidity-evidence/) (HTTPS, verified 200; timestamped public GeckoTerminal data)
- [Genuine 20-second walkthrough and build progress on X](https://x.com/LuxeDigitalNest/status/2130094910955036963)
- The deployed app was verified in a clean browser: 20 displayed pools; 8 filtered records exported; no-result behavior verified.
- Final competition entry is pending verification of the authenticated CoinGecko integration. No claim of submission or award.

## Genuine browser screenshots

![Live overview](evidence/05-public-overview.png)

![Filtered turnover comparison](evidence/06-public-filter.png)

![Methodology](evidence/03-methodology.png)

![Mobile view](evidence/04-mobile.png)

## Evidence-quality update — 8 December

Both frontends now flag non-ASCII pool names for identity verification and reported 24-hour volume of at least $1 million with fewer than 100 reported transactions for source verification. These are deliberately conservative inspection cues, not allegations of fraud, token illegitimacy, or market manipulation. Missing transaction counts do not trigger the second rule. Ten additional deterministic assertions cover both frontends. The public snapshot remains explicitly attributed to the GeckoTerminal public API; application-route Analyst verification and the final submission remain pending.

## Authenticated Analyst endpoint evidence — 8 December 2026

The existing authorized complimentary Analyst credential was accepted by the official Pro Solana top-pools endpoint at 13:28:45 UTC: HTTP 200, 20 real pool records. See the [sanitized endpoint receipt](evidence/analyst-endpoint-receipt-20261208.json). This was a direct endpoint test, not a verified authenticated application-route run. The public GitHub Pages snapshot remains on its previously documented public data source. No credential is in the repository; the final competition submission is still pending.
