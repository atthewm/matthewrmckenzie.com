# Handoff

## Next step, on or after December 1, 2026

GitHub Actions minutes for the account are used up until December 1, 2026. Checks have run locally since November 25.

1. Confirm in GitHub (Settings, Billing and plans, Actions usage) that the minutes reset.
2. This repo paused no workflow and no schedule, so there is nothing to turn back on. The only workflow is `.github/workflows/verify.yml`, which runs on pull requests and on pushes to main. Commit and merge subjects have carried `[skip actions]` since November 25 so the workflow would not start without minutes. Stop adding `[skip actions]`.
3. Let one real `Verify site` run finish green on main. Either merge the next PR without the tag, or re-run the latest main commit from the Actions tab. Record the run link here.
4. Keep `npm run ci:local` and the rule from Matthew's November 28 prompt: paste the full result and the commit SHA in the PR before every merge. No pasted result, no merge.

## November 28, 2026, all-sites pass (Claude)

Matthew's November 28 prompt covered five sites. For this repo it asked to check items 35 to 38 in production, fix only what was not true, and open the item 39 design change for review.

### Already true in production before this pass

* Robots uses the shared policy. Every allowed group, including AhrefsBot and AhrefsSiteAudit, disallows /gate, /api/ and /card/vcard. Nine bulk scrapers are blocked. One Sitemap line. The Open Graph image path is allowed.
* The sitemap has 40 pages with real dates and /card, and has no /feed.xml or /projects.
* /projects returns 308 to /work. /health, /kitchen, /food-room and /desktop return 308 to /. /hobbies returns 308 to /about.
* The home page HTML carries a server-rendered introduction outside noscript: the name, the role at Menlo Equities and links to /about, /work, /writing and /recipes.
* The only phone number in client JavaScript is the public office line from src/config/profile.ts. The personal mobile number is absent from client JavaScript. The site ships no PDF. The office address is 510 Baylor Street, Austin, Texas 78703.
* Private data needs the owner cookie. /api/auth reports no access without a valid signed session, a forged cookie is refused, the private Notion dataset returns 401 and the owner WHOOP feed returns 403. There is no fallback credential in code: a missing or short secret turns sign-in off.
* Every title is 60 characters or fewer and every description is 155 or fewer. No page says open to conversations, relocating, agents, MCP or Toast MCP.

### Fixed in this pass

The Links app still had a section titled Projects and the GitHub app still said side projects and had a Projects filter. The section and the filter are now Tools, and the subtitle reads "Health data pipelines, tools and games". `src/components/apps/public-copy.test.ts` keeps that wording out.

### Open for Matthew

* [Design PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33), branch `claude/n28-design-phone-first`. The server HTML now carries the phone launcher, so a phone no longer paints the light intro before the launcher. Reading pages move to the slate and gold palette shared with mckm.at. A saved Light, Graphite or System choice persists. The startup chime plays only when its button is pressed. The gate, the business card, the 404 page and desktop icon labels get readable contrast. Before and after screenshots at five sizes in both themes are in `~/screenshots/all-site-fixes-nov-28/index.html` under matthewrmckenzie. Do not merge before Matthew approves.
* [Design PR 23](https://github.com/atthewm/matthewrmckenzie.com/pull/23) is the earlier Codex design. It conflicts with main. PR 33 carries its reviewed parts onto current main and keeps the phone launcher Matthew approved on November 23. If Matthew approves PR 33, PR 23 has nothing left to merge. Matthew decides whether to close it.
* [PR 15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) stays open. Never merge or close it.

### Things only Matthew can decide

* www.matthewrmckenzie.com does not resolve. The bare domain is the canonical host. Adding a www record is a DNS change, so nothing was done.

## How to check a change

Run `npm run ci:local` on Node 22. It installs from the lockfile, runs TypeScript, lint and the tests, builds the way Vercel does, then checks that the background videos stay out of the deployment and that their old paths redirect to media.matthewrmckenzie.com. The build moves `public/backgrounds/video` aside and the script puts it back when it exits. If you run the Vercel style build by hand, run `VERCEL_BACKGROUND_BUILD=0 node scripts/stage-background-videos.mjs` afterward and never stage deletions under `public/backgrounds/video`.

Site checks run against `npm start` on the local build: crawl from the home page and the sitemap, zero internal links to redirects or 404s, zero noindex URLs in the sitemap, the robots policy, cacheable public HTML, complete Open Graph tags, title and description lengths, and mobile Lighthouse on /, /about, /work and /recipes. Lighthouse cannot measure INP without real input, so record Total Blocking Time next to LCP and CLS.

Review screenshots come from a local production build, never from a Vercel preview, at 382x618, 669x902, 951x620, 390x844 and 1440x900 in light and dark.

## Background that still applies

The gate signs and registers each login separately for 30 days. Readers check the live KV grant and its signed deadline. Signing out at /gate retires that login. The optional guest account is off in production. The Life and Nutrition apps are for the owner cookie only.
