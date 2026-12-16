# EF BET INTELLIGENCE

Football statistics, match analysis and prediction intelligence platform.

## Current status

This repository contains the first responsive React + Vite dashboard scaffold.

### Included
- Dark, responsive dashboard layout
- Fixture list grouped by league labels
- Search by team or league
- All, Live and Upcoming filters
- Selectable match analysis panel
- Recent-form and sample team-stat sections
- Prediction market placeholders for 1X2, Double Chance, BTTS, Over/Under and Correct Score

### Important data note
Fixtures are requested from API-Football through the Cloudflare Pages Function at /api/fixtures. The endpoint uses server-side API_FOOTBALL_KEY configuration and a five-minute cache to reduce provider requests. Team form, head-to-head statistics and genuine probability calculations are not yet connected; do not present placeholders as verified analysis.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Planned next steps
1. Connect a reliable football fixtures/results API.
2. Build backend services for team form, H2H and home/away statistics.
3. Implement explainable probability calculations and confidence warnings.
4. Add live/upcoming/today fixture handling and league prioritisation.
5. Add tests, error states, caching and deployment configuration.


## Deployment

A deployment-trigger documentation update was made after rotating the API_FOOTBALL_KEY secret. Cloudflare Pages should rebuild from the main branch so the latest production deployment can read the updated secret.
