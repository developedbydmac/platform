# platform

The front door to my apps: what runs, how it ships, and whether it's up. Live at
**https://developedbydmac.github.io/platform/** once the repo is public.

| Page | What it shows |
|---|---|
| Apps | Every app on the platform, with live status |
| Pipeline | The shared build, test, deploy and verify stages, and the contract an app follows |
| Status | Each live app's `health.json`, read when the page loads |
| Runbook | What to do when a pipeline goes red, a site goes down or a deploy goes wrong |
| About | How I built it |

It's an Astro site, and the same pipeline that ships the apps ships it: build, Playwright
tests on desktop and phone, deploy to GitHub Pages, then verify the live commit.

## How I built this

I planned this site and the platform behind it and used AI to build it quickly. I review and
own every change from here.

## Run it locally

```bash
npm install
npx playwright install chromium
npm run build     # astro check, astro build, then dist/health.json
npm run serve     # http://localhost:4173/platform/
npm test
```

## Where things are

| Path | What it is |
|---|---|
| `src/data/apps.json` | The list of apps, what each says publicly, and its live address |
| `src/pages/` | One file per page; `apps/[id].astro` makes a page for each app |
| `src/components/` | The status badge and the script that reads each app's `health.json` |
| `scripts/write-health.mjs` | Writes `dist/health.json` with the commit after the build |
| `tests/site.spec.ts` | Page loads, links, status, health file, and a check that no private details appear |
| `.github/workflows/` | `ci.yml` calls `pipeline.yml`, a copy of app-pipeline's shared workflow |

## Make it live

1. Settings > General > Danger Zone > Change visibility > **Public**.
2. Settings > Pages > Source: **GitHub Actions**.
3. Actions > CI > **Run workflow** on `main`.

The workflow deploys to Pages by itself once the repo is public, then checks that the live
site serves the new commit. Add `https://developedbydmac.github.io/platform` to
`sites.json` in app-pipeline so the uptime check watches it too.

## When an app goes live

Set its `url` in `src/data/apps.json` and push. The cards and Status page start reading its
`health.json`. A site on S3 and CloudFront needs a CORS rule that allows this site to read
`health.json`.

## Keeping it public-safe

This repo is meant to be public. App descriptions stay general, and the test
"no private details on a public page" fails the build if a kid's name or a personal app's
details show up. Add to that list whenever something should never appear here.
