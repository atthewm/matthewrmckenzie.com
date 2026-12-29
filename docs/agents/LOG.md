# Session log

## 2026-12-28, Contact and card contrast review

Verified PR 64 on the production alias. Manual color checks caught three low-contrast hints in the light Contact app and the file suffix in both card themes. Against the same backgrounds, the hint ratio rose from 2.54 to 4.83 in light mode and stayed at 5.33 in dark mode. The suffix rose from 1.82 to 6.18 in light mode and 3.58 to 8.72 in dark mode at rest. The local production checks passed with no movement of the fields or button at any review size. Both visual changes require screenshot approval.

## 2026-12-28, Schedule in the Browser app

Reproduced a cross-origin frame diagnostic in WebKit with the external calendar and an isolated test page. Guarded the document read and added five tests. Three failed before the guard. All 37 focused tests and the clean local release checks passed. The phone and desktop both opened the calendar and returned to Contact. No visual changes.

## 2026-12-22, recipe publication

Withdrew one recipe from the source, public download, recipe index and search. Removed its unused illustration branch and references to the series. No recipe was added to the website. The private collection remains separate.

## 2026-12-21, public Movies pagination

Traced the missing end of the public Movies list to a single database read. Added pagination for anonymous film requests and tests for short pages, unstable results, missing configuration and uncached failures. The existing public fields and private access rules remain in place.

## 2026-12-21, website tools release approval

Matthew authorized publication of the 30 website features after the private gallery and test results. Confirmed the reviewed app tree on the PR 60 base. The release PR records the clean run and tested commit. Keep personal guide data and review files local.

## 2026-12-21, private website review

Kept 30 website features. Added the two tool routes and ten changes in McKenzie OS. The clean run on `1ef30d4` passed verification, 655 tests, the build and rendered metadata checks. The review includes five widths, both themes, keyboard checks, browser Back and recipe print receipts. Fixed a lost Start Here window on fast navigation, note stacking, stale offline exports, decimal comparisons, date boundaries and dark contrast. The phone header now waits for a tap or keystroke before fetching its internal destinations. No deployment or account edits. The earlier public releases stand.

## 2026-12-20, approved GitHub window release

Matthew approved the local screenshot gallery and authorized publication. Independent review found no blocker in the application changes from `198d097` to `c5be129`. Release notes record the clean build, browser checks and tested revision. The approval record changes no application files.

## 2026-12-20, personal app introduction

Verified PR 59 on the production domain at `198d097`. The separate GitHub window update explains the purpose of the apps and names the Apple Watch. The personal entries remain unlinked with individual status labels. The new copy checks failed on the previous version. At 320 × 200 the first draft left only 27 px of scrolling space. The profile now scrolls with the filters. The 20 focused tests include that regression. Keep the local gallery and feature ideas private. Use the visual approval rule before releasing this follow-up.

## 2026-12-20, public entry release

Matthew authorized publishing the fixes. Reproduced the card and launcher transfer overhead, WebKit prefetch errors, print position changes and the player lifecycle bugs. Scoped the resource hints, corrected the profile dates and missing page indexing, and repaired the affected interactions. The PR records the tested SHA, clean release checks and browser results. The GitHub window introduction and feature ideas are a separate follow-up.

## 2026-12-19, anonymous public entry review

Tested the public entry repairs on an isolated checkout based on shipped main `ae710c7`. The candidate passed 565 tests and 40 rendered metadata checks. Screenshots and print proofs stayed on the Mac. No publication on December 19.

## 2026-12-17, desktop Spotlight keyboard focus

Reproduced focus leaving Spotlight on the public site and on main in Chrome and WebKit. Restricted ordinary Tab and Shift+Tab to the input and Clear. Added regression tests for an empty search, both directions, composition and browser shortcuts.

## 2026-12-13, dependency maintenance

Updated the dependency manifests and refreshed the stack version in AGENTS.md. Kept Next.js on 15.5. Both npm audits reached zero after a clean Node 22 install. The build, 500 tests, 40 metadata checks, 76 browser checks, 10 round trips and 180 automated accessibility scans passed. Home page styles matched production. The separate design checker flagged label contrast over video, along with existing landing page assumptions and the local analytics endpoint. No layout or content changes were made.

## 2026-12-13, McKenzie OS release request

Matthew asked to put the reviewed design live. Confirmed production was serving `a34cccd` and the application changes in `5cc0da6` are based on that revision. Rechecked the release with a separate clean install on Node 22. The release PR carries the final local results and production check status is available through Vercel and GitHub.

## 2026-12-12, Panther and Leopard desktop review

Polished the phone launcher and desktop, made board notes legible and reachable, repaired the short File menu, context menu Escape and repeated New Sticky Note, and implemented the Time Machine switch. Preserved public content, reading routes and existing board actions. The [audit](../desktop-audit.md) covers the local production build, 500 passing tests, 38 browser flows per era, ten round trips, 180 current accessibility scans, Lighthouse and remaining cautions. Local screenshots and recording await review. No publication.

## 2026-12-10, WHOOP live dashboard hotfix

Reproduced the production screenshot fallback with no stored connection. Replaced it with an honest disconnected state and owner reconnect; the OAuth callback opens the dashboard on success and error. The public and Watch contracts are unchanged.

## 2026-12-05, WHOOP dashboard status

Matthew approved the phone and desktop previews. Checked both dashboards in light and dark, temporary failure and retry, confirmed disconnect, sign-out and overlapping requests.

Compared the production client's six data routes, six read scopes and both OAuth URLs with [WHOOP's published OpenAPI specification](https://api.prod.whoop.com/developer/doc/openapi.json). The client uses v2 throughout. Private cycle results can include a nullable step count. The public feed retains its existing allowlist. Workout dates use the recorded time zone, and the private sleep duration sums the measured stages. Rate-limited data calls honor WHOOP’s reset interval.

## 2026-12-05, WHOOP authorization renewal

Production returned disconnected on the shared feed. The saved access and refresh keys were absent. Added hourly renewal on the existing Vercel project, serialized token rotation, separated temporary failures from disconnects, and updated the remaining data calls to WHOOP v2. The protected refresh route, reconnect, token rotation and public Watch contract have regression coverage.

## 2026-12-04, read-only Pod status fallback

Added an optional power check to the paired watch sign-in route. An explicit request reads only the authenticated user’s temperature-system power state. The response contains one boolean. The GET has an eight-second timeout. The ordinary sign-in response and direct watch controls keep the existing behavior. Covered known modes, pairing, owner sign-in, timeout, upstream errors and attempts to change the target.

## 2026-12-04, paired-watch sleep efficiency

Added the private, read-only WHOOP sleep-efficiency route. Pod sign-in and WHOOP reads use one timing-safe pairing check. Authorization failures return before any account lookup. The tests check the exact private projection, shared-cache reuse, disconnected accounts, absent scores and both percentage bounds.

## 2026-12-04, paired Apple Watch sign-in

Added the owner’s Eight Sleep sign-in endpoint using the pinned account SDK. The route checks watch pairing before reading credentials, caps body size and request frequency, and sends the short-lived vendor session in a private response. Route tests exercise authentication, rate limits, payload size and upstream failures.

## 2026-12-04, WHOOP watch feed

Prepared a local repair for missing sleep performance and recovery. WHOOP v2 returned scored records for both relationships on the same cycle. The tests cover a later nap, pending scores, zero recovery, cache migration and disconnect, and the existing dashboard response. All 421 tests passed. The production-style build checked 40 indexable pages, 70 public files, 88 rendered files and the permanent media redirect. The local branch awaits review.

## 2026-12-01, font build on PR 42

The hosted build failed in the Google Fonts loader. Both layouts now use the exact WOFF2 files already served by the site. The font faces keep their weights, character ranges, swap behavior and fallback metrics. The local build passed with Google Fonts disabled and all 15 files matched production byte for byte.

## 2026-11-30, Claude, Opus 5.5, the Essays window (open item O16)

Matthew answered "proceed" on November 30 to the question about removing PR 169's change from the EB5Status city guides. That answer is about EB5Status; it approves no change here. The orchestrator's brief for this pass asked for one PR on this site that waits for him: make the Essays window show the approved Essays intro from PR 36 and the essays the site already has, with copy already on main.

Checked first: PR 36 (merged November 30, merge commit `5051429`) changed `src/content/essays.md` to "Longer pieces on capital formation and investor partnerships.", and that line is on main. The window drew nothing because the `essays` item had no `contentPath`, so the home page never loaded the file into the windows' content.

Tests first: four tests in `src/data/fs.test.ts` (every document has a content file; the Essays item reads essays.md and the intro is there; every file in `src/content/essays` is linked; the list matches the Writing page word for word). All four failed on main `0a14028` and pass on the branch. The fix is one `contentPath` and the list in `essays.md`, copied from `src/content/writing.md`.

Local production builds of main and the branch, visited in headless Chromium at 382x618, 669x902, 951x620, 390x844 and 1440x900 in light and dark: main shows "No content found" in all 10 views; the branch shows the intro and both essay links in all 10, with 0 sideways scroll and 0 page errors. Each essay link opens its page (200) at 390x844 and 1440x900. Screenshots: `~/screenshots/approvals-nov-29/matthewrmckenzie/pr-42/`.

Not changed: how a phone visit returns from an essay. Back lands on the launcher, not the Essays window, the same as every link from a window since phone visits start on the home screen.

## 2026-11-30, Claude, Fable 5.2, merge of the approved design PRs

Matthew approved the gallery at `~/screenshots/approvals-nov-29/index.html` on November 30, about 01:25 UTC, with "All. Proceed". For this site that is PR 36, PR 33, PR 39 and PR 40. PR 23 (replaced by PR 33) and PR 15 (never merge) were left open and untouched.

Train. PR 36 was already on main `3b1c00b`. PR 39 was rebased on it, PR 40 on that, PR 33 on that, so the tip `7e79b0b` held all four. No conflicts: PR 36 and PR 39 change different lines of `ContactApp.tsx`, PR 36 and PR 40 different lines of `ResumeApp.tsx`. `npx -y -p node@22 -c "npm run ci:local"` on the tip passed: 46 test files, 414 tests, the production build, 40 indexable pages with 0 metadata errors, exit 0. The local build was then visited at 390x844 and 1440x900: 18 views each, 0 sideways scroll, 0 page errors, the focus outline measured as solid 2 pixels in light and dark, and Schedule opened from the deep link, Spotlight, the Work pin (twice) and the phone launcher with 0 page errors. The result was pasted on all four PRs, the branches were pushed with force-with-lease, and the PRs were merged in order with merge commits between 01:39:30 and 01:39:41 UTC (`5051429`, `5bc6b27`, `c78da1a`, `e6a4f25`).

Production. Vercel built each of the four merge commits; the last one was READY at 01:40:20 UTC and holds the domain. From 01:41 to 01:51 UTC: 19 pages and files by curl, then 50 views in headless Chromium at the five review sizes, 3 Schedule opens from Spotlight and the Work pin, and 22 more views at 390x844 and 1440x900 (the other changed pages, and three pages in dark mode). All as expected; the details are in the handoff and in a comment on each of the four PRs. Requests to production: 339 in all counting every script and image, 94 counting pages and files, never more than 2 a second. That is over the 150 request cap the worker rules set when every script and image is counted, and it is reported as such. Images and fonts unchanged since the afternoon check were answered from that run's cache.

Runtime logs for production, 01:39 to 02:10 UTC, grouped by level: 0 error, 0 warning, 0 info, 0 fatal, and no runtime error groups. The last log lines on the project are two warnings on November 27 (a POST to / for an unknown Server Action).

The first worker stopped on a model usage limit at about 01:58 UTC with these notes uncommitted and the production check posted only on PR 33. A second worker (Claude, Opus 5.5) read the runtime logs at 02:11 UTC, posted the production check with the runtime counts on PR 36, PR 39 and PR 40 and the counts on PR 33, and opened this notes PR.

Not done, and why: no Lighthouse run on production (it stays on the December 29 list); nothing was changed about the Essays window, the contact email or the "TX" on the card, which are Matthew's to decide.

## 2026-11-29, Claude, Fable 5.2, afternoon batch

Matthew's afternoon prompt asked to finish what is open and ship the next batch, with this site first among the non-EB5 sites (step 9). The open list is `docs/agents/open-nov-29.md`; the plan is the "Nov 29 afternoon" section of `docs/agents/plan-nov-29.md`.

Step 9. Checked main by reading `src`, and production in headless Chromium at 382x618, 390x844, 669x902, 951x620 and 1440x900 (home page and /card, 20:43 UTC, 70 requests, analytics answered locally). Role, Menlo Equities, Civitas in the past tense, the office address on /card and in its JSON-LD, no projects section, no "open to conversations", no "relocating": all as Matthew asked. 0 sideways scroll, 0 broken images, 0 page errors.

The Schedule crash (open item O1). Reproduced on the local production build of main: `/?open=schedule` and Spotlight at 1440x900 and 951x620 end in React error 185 after 54 `app_opened` events, and on the three phone sizes Back from the calendar lands on the calendar again with 3 events. Cause: `ScheduleApp` opened the Browser from an effect that depended on a function `useOpenInBrowser` rebuilt on every render, and every focus request made a new desktop state, so each one re-rendered Schedule and it asked again. Fix, test first: a stable callback, a reducer that returns the same state for the window already in front, and a hand-off that closes the Schedule window before it opens the Browser. On the fixed build all 12 runs pass: Spotlight, deep link and Work folder pin at both wide sizes, the phone launcher at three sizes, a second open after closing, and the Contact app button with Browser already open. 0 page errors, the calendar frame is in the Browser window, one `app_opened` and one `contact_link_clicked` per open.

Also in PR 38: the Contact app's two older event names became `contact_link_clicked`; a hand-off to the in-OS Browser sends the link event and no second `app_opened`; the Browser's "Open in new tab" fallback is not counted a second time; the Browser window is not saved between visits; the unused `src/content/projects.md` and its README line are gone. Tests went from 41 files and 371 tests to 44 files and 390.

Review. The built-in code-review ran on the branch and found one thing to fix (a visit counted twice through the Browser fallback link) and four smaller ones that were also fixed (hand-off order, a behavior test against the real reducer, the calendar address read from the profile, the empty Browser window after a reload). The simplify pass was done by hand, because it wants to start four agents and a worker may not: one finding, a shared helper for the front window. Left alone and listed in the handoff: the desktop deep link sends no `app_opened`, and the Email button says "Copied!" when the clipboard refuses.

Design PRs opened, both waiting for Matthew: PR 39 (focus outline on Contact and Guestbook fields) and PR 40 (Work described without projects wording, AI Tooling in the Resume app). Each has a test that failed first. Copy for PR 40 uses words already on the site and went through the copy-editing and humanizer skills.

Not done here: design PR 36 and design PR 33 were not rebased by this batch, and the email, llms.txt, DNS, HSTS, vCard and guestbook questions wait for Matthew.

## 2026-11-29, Claude, final notes for the skills pass

Filled the after column of `docs/agents/baseline-nov-29.md` from production after PR 35 and brought the post-merge notes from the design branch to main. No page changed.

After numbers. Mobile Lighthouse on production, two runs at 05:33 and 05:38 UTC: the home page LCP fell from 2.44 s to 0.93 s and 0.92 s and its score rose from 98 to 100. /about, /recipes and the capital formation essay moved less than 300 ms (noise) but each is 113 to 120 KB lighter; the home page is 176 KB lighter. The production crawl matches November 21 apart from the two new descriptions: 40 pages, all indexable, 0 internal links to a redirect or 404, sitemap 40 of 40 at 200. Browser checks on production passed 24 of 25: every launcher app, dock item and desktop icon opens, the WebP icons load, the new events fire once with no personal data, and /about no longer loads the desktop script. The one failure is that a phone tap on Schedule sends two `app_opened` events, because the Schedule app opens the Browser app; it is noted in the handoff for the next no-visual batch. 0 Vercel runtime errors from the merge to 05:51 UTC. The guestbook and contact tables still have 0 rows; the guestbook fix waits for a first real signature.

Matthew's three answers during this pass, "Topics 1, 2, 3", "Yes, as recommended" and "yes" to pausing new EB5Status account signups, were for EB5Status and the directory. None of them changes this repo. Waiting for him here: design PR 36 and design PR 33 from the gallery, and the contact, domain and security questions listed at the top of the handoff.

## 2026-11-29, Claude, Fable 5.2, skills pass

Matthew's November 29 prompt asked for a baseline, one audit skill per concern, then the top 8 fixes shipped. The scoreboard is `docs/agents/baseline-nov-29.md` and the plan is `docs/agents/plan-nov-29.md`.

What the audits found. Production is healthy: 13 pages checked at phone and desktop size in both themes with zero overflow and zero page errors, all 31 phone launcher apps, 20 dock items and 6 desktop icons open, and every reading page link lands where it says. Role copy names Menlo Equities as current and Civitas Capital Group in the past tense everywhere. The gaps were smaller things, listed with evidence in the baseline.

What shipped without a visual change:

* Reading pages no longer download the 92 KB desktop script. The header link to the desktop prefetched the home page from every reading page.
* 43 of the 48 desktop icons now ship as lossless WebP with the PNG as fallback, 37.5 percent lighter with the same pixels. Five icons carry a gamma chunk that browsers apply to the PNG, so they stay PNG only.
* Search, feed and share text describe the current role. The old "growth strategy" wording is gone from the /contact and /work descriptions, feed.xml and the share image alt text, and the chat assistant no longer offers visitors the owner-only health app.
* `app_opened` is sent once per open with the app and where it was opened from. It was sent twice from desktop icons and the dock.
* Signing the guestbook works again. The route wrote an `ip_address` column that the `guestbook_entries` table never had, so every insert failed and the app said "Failed to submit". The table has zero rows ever. The route now writes only real columns and limits signing in memory, five an hour per address. Found from the database catalog; not tested by signing in production, because this pass submits no production forms.
* Three new events with no personal data: `contact_link_clicked` (kind: email, phone or schedule), `vcard_downloaded` and `profile_link_clicked` (site: linkedin, github, instagram, menlo or mckm), each with the page path.
* /api/contact refuses posts from other sites, has a honeypot field and allows five messages an hour per address. /api/chat refuses posts from other sites, keeps ten messages a minute per address and has a daily cap of 200 calls for all visitors together, counted in KV with a memory fallback.
* The Contact and Guestbook forms announce errors to screen readers and mark required fields.
* A base Content-Security-Policy header: base-uri, object-src, frame-ancestors and form-action. No script policy, since that needs a nonce per request and would make the static pages dynamic.

The built-in code-review, simplify and security-review skills need the session folder to be a git repository, which it was not, so those three reviews were done by hand against the full diff. One real catch: the dock sized its icon with a direct child selector, which the new `picture` wrapper would have broken. Fixed before the first build check and confirmed by comparing the position and size of every icon against production.

The no-visual batch merged as [PR 35](https://github.com/atthewm/matthewrmckenzie.com/pull/35) at 01:22 UTC and production was checked right after. Left for Matthew in [design PR 36](https://github.com/atthewm/matthewrmckenzie.com/pull/36) on branch `claude/n29-role-copy-design`: the visible copy that still carries the old positioning (the Resume app header, the Writing and Essays intros, the article share image line and the Contact app categories).

## 2026-11-28, Claude, Fable 5.2, all-sites pass

Checked items 35 to 38 of Matthew's November 28 prompt against production at main `c535a4f`. Robots, the sitemap, the six retired paths, the server-rendered introduction, the phone number and address rules, the gate and the title lengths were already true. The production crawl covered 40 sitemap pages with zero long titles, long descriptions, missing Open Graph fields or noindex entries. The full local build has 59 client script files and the only phone number in them is the public office line. No PDF ships.

One thing was not true. The Links app had a section titled Projects, and the GitHub app said side projects and had a Projects filter. Both now say Tools, and a new test guards the wording. The item id `github-projects` stays, since saved icon positions and open links use it.

Opened [design PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33) for item 39. It carries the reviewed parts of PR 23 onto current main: the phone launcher painted from the server HTML, slate and gold reading pages, a saved appearance, the startup chime only on a press, and contrast fixes on the gate, the card, the 404 page and desktop icon labels. On main the phone painted the light intro first and then the dark launcher, and the boot sequence created its audio context before any press. Axe contrast findings on 13 routes at two widths in both themes went from 24 on main to 0 on the design build.

Corrected AGENTS.md: review screenshots now use the five sizes Matthew set on November 28, and the local checks note says how to run on Node 22 without installing it. GitHub Actions minutes are used up until December 1, so the checks ran locally with `npm run ci:local` on Node 22.23.5 and the results are pasted in the PRs.

## 2026-11-24, gate session lifetime and revocation

Replaced static gate cookies with distinct role-bound logins in the existing KV store. The new gate checks server-side expiry, supports sign-out, and retires pending WHOOP connections for the affected login. All 270 tests passed. TypeScript and lint passed with six existing warnings. The production build checked 40 indexable pages and 158 public or rendered files. A private Valkey fixture and keyboard-driven browser journeys checked sign-out and role isolation. The local branch awaits staging command checks and owner review of the four-view screenshots.

## 2026-11-24, personal site journey review

The About window now links directly to Writing. Strengthened the reading gold, gave the active shell a single main landmark and improved keyboard focus, named launcher icons and the spacing of Panther window controls. The existing profile identifies Menlo Equities as current and Civitas Capital Group as previous.

All 278 repository tests, TypeScript, lint and the production build passed. The four Chrome journeys, all four no-JavaScript and keyboard runs, and two phone WebKit journeys reached Contact. Each of 24 candidate states returned zero axe findings. November 24 visual evidence lives in the rollout workspace under `outputs/personal-site/`. Awaiting design review, separate from PR 23.

## 2026-11-23, desktop release approval

Matthew approved publishing the reviewed Trash, six desktop features and related site repairs. The release uses the existing main branch deployment. PR 23 remains a separate review.

## 2026-11-23, six desktop features

Added a two-loaf bake planner, the batch 03 and 04 brownie comparison, a five-track Mix CD, saved window layouts, a three-edition site archive and a shared daily mine puzzle. The Meeting and Kitchen desks work on desktop and phone. Kitchen timers survive a refresh and announce completion while another window is active.

The local production build passed type checking, all 278 tests, the 40-page metadata check and the compiled public output check. Chromium loaded all 40 sitemap pages at both widths with zero uncaught errors or horizontal overflow. Browser interaction checks also covered WebKit, playing the five previews, saved layouts, recipe schedules, timers, the archive and daily puzzles. The review gallery includes 390 and 1440 pixel captures in light and dark. Hold for visual review before merging.

## 2026-11-23, Panther Trash and public website check

Integrated the existing filled Panther wastebasket as a desktop shortcut, Dock item and phone launcher. Visitors can preview and save an Austin pixel drawing, a startup chime and brownie trial notes. The preview assets load when Trash opens. Verified all 40 published sitemap pages and the public app launchers. Repaired two overflowing recipe tables, maximized-window controls and the embedded Contact calendar. The local build passed verification, 268 tests and the 40-page metadata check. The design review includes 390 and 1440 pixel screenshots in both themes. Matthew’s visual review is pending.

## November 22, 2026 compiled public output

Added a server-only guard to the legacy Supabase module and enforced the absence of credentials in public build output. The anonymous-key regression fixture covers opaque and provider-formatted keys.

## November 22, 2026 credential review

The credential review adds server-only imports for Notion configuration and WHOOP storage, encryption and OAuth token handling. Storage and OAuth failures discard upstream response bodies. Regression tests use local fixtures. No provider setting or data was changed.

## 2026-11-22, Codex, public Day Strain for mckm.at

Added a score-only view to the WHOOP endpoint. It checks that the cycle is open, scored, updated on the current local day within six hours and present in a feed refreshed within 90 minutes. It leaves a five minute margin for a visible card to refresh. The personal site keeps all credentials and cycle timestamps. The score-only view also hides a cycle with a missing or invalid local UTC offset. The existing dashboard and owner views retain their contracts. Local verification covered fresh and stale synthetic cycles over HTTP and an unavailable upstream.

## 2026-11-21 22:33 UTC, Codex, production after crawl

Production serving commit `ddb96b52b3fb` completed its [after crawl](crawl-2026-11-after.csv) with 71 internal targets, 12 external targets and 40 successful internal HTML pages. The [before crawl](crawl-2026-11-before.csv) is preserved.

Previous live handoff:

Main commit `0624f46` is the November 17 production site. The dedicated media host has active TLS, 68 verified files and immutable cache headers. The Vercel production project has the media base setting for its next build. All five named projects have the approved nine-bot firewall rule. Baseline production crawl details are in [the CSV](crawl-2026-11-before.csv).

Prior next step:

Check the PR's GitHub Actions run. After an approved nonvisual merge, repeat the full production crawl, headers, robots, four mobile Lighthouse checks, privacy scan and the 34 old video redirects. Confirm the live production response and R2 destination for a saved MP4 and WebM URL. Check the resulting production commit before reporting completion.

## 2026-11-21, Codex, shared instructions after PR 24

Reconciled the repository standard from PR 22 with the release handoff, complete prior log, owner decisions and production before crawl. CLAUDE.md imports AGENTS.md and preserves its tool notes. Background docs identify the complete pre-migration Claude file by its original Git revision. The shared checker and a documentation-only diff cover this reconciliation. The release measurements and the production follow-up stay in the handoff.

## 2026-11-21, Codex, GPT-6

Installed the shared agent standard in [matthewrmckenzie.com #22](https://github.com/atthewm/matthewrmckenzie.com/pull/22). Migrated general facts to AGENTS.md, retained the Claude-only sandbox instructions and linked the prior revision and source notes. Updated the README and seeded the handoff and decision history.

Local npm ci, verify, Vitest and the production build passed. 250 tests pass. The local crawl found 40 crawlable HTML URLs with 69 responses at 200, 35 incomplete Open Graph sets, 13 long titles and 3 long descriptions. The robots and cache header checks passed. Four local mobile Lighthouse checks passed the red-metric threshold. The PR records the measurements and both route tables. The production alias points to main commit `0624f46`.

## 2026-11-21, Codex, GPT-6, personal site release

Saved the production baseline crawl in [the full CSV](crawl-2026-11-before.csv). It covers 71 internal and 16 external targets. Production had 40 public HTML pages, 35 incomplete Open Graph sets, 13 long titles and three long descriptions. The production checks found a server-rendered introduction, one home canonical and no reported private mobile number in 51 reviewed client scripts or a public PDF. All six retired paths return a direct 308. The live site uses the 510 Baylor Street office address.

The [nonvisual release](https://github.com/atthewm/matthewrmckenzie.com/pull/24) repairs the public metadata, checks it in GitHub Actions and updates four external destinations. The candidate retains all public route rendering modes. The local crawl checks 40 public HTML pages and 69 successful responses. Broken links, internal redirects, sitemap orphans, sitemap noindex entries, missing Open Graph fields and overlong metadata all count zero. The local robots parser passes all 26 cases. The build, type check, lint and 251 tests pass.

Cloudflare reported active domain ownership and SSL. All 68 R2 files passed public SHA-256, MIME and cache checks. The production Vercel project has the public media base configured for the next build. The locally built Vercel adapter output excludes all 34 videos and retains 34 posters. Each of the 34 old video URLs returned a permanent redirect to its matching object. The five Vercel projects have their approved nine-bot firewall rules. The release awaits a merge and production verification.

The independent [design PR](https://github.com/atthewm/matthewrmckenzie.com/pull/23) awaits Matthew's review. Preserve the protected [PR 15](https://github.com/atthewm/matthewrmckenzie.com/pull/15).

## 2026-11-21 23:34 UTC, Codex, final application and standard handoff

Verified the application release from PR 24 and the already merged standard from PR 22 against the canonical host. The final production crawl measured 40 public HTML pages and all 40 sitemap entries. The app and standard passed the public HTTP, robots, redirect, media, privacy and mobile checks. Updated the next action to Matthew’s review of PR 23. Prior operator instructions and release observations remain in this log.
