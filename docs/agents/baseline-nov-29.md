# matthewrmckenzie.com baseline and scoreboard, November 29, 2026

Site goal: always current and professional. Success is accurate role and copy, fast, accessible, nothing broken.

Sources: Vercel Web Analytics dashboard, Google Search Console (property sc-domain:matthewrmckenzie.com), the mckm-at Supabase project (row counts and statement counts only), mobile Lighthouse 13.6 run one page at a time, and headless Chromium checks. No Ahrefs project exists for this site.

Before: read on November 29, 2026 UTC before any change. After: read on production after [PR 35](https://github.com/atthewm/matthewrmckenzie.com/pull/35) merged at 01:22 UTC (production commit `f82acb0`), by the production check (04:32 to 05:30 UTC), the Lighthouse after runs (05:33 to 05:44 UTC) and the final notes (05:51 UTC). Traffic, search and conversion counts cannot move in hours, so those cells say "re-measure December 29, 2026".

## Traffic, 28 days (November 1 to 28, 2026)

| Measure | Before | After |
|---|---|---|
| Page views | 134 | re-measure December 29, 2026 |
| Visitors | 90 | re-measure December 29, 2026 |
| Bounce rate | 88 percent | re-measure December 29, 2026 |
| Top pages (views, visitors) | / 92, 83. /about 3, 3. /recipes 3, 2. About 20 recipe pages with 1 view each | re-measure December 29, 2026 |
| Referrers (visitors) | google.com 3, linkedin.com 2, facebook.com 2, instagram.com 1 | re-measure December 29, 2026 |
| Countries (visitors) | US 58, SG 6, BR 4, ES 3, GB 3, VN 3 | re-measure December 29, 2026 |
| Devices (visitors) | desktop 74, mobile 16 | re-measure December 29, 2026 |

Note for anyone reading the December numbers: the November 29 checks loaded production pages from headless browsers before the scripts were changed to block analytics. That added roughly 90 page views and 85 `app_opened` events on November 29, mostly from one phone profile. Later runs send nothing to Vercel Web Analytics.

## Search, 28 days (October 30 to November 26, 2026)

| Measure | Before | After |
|---|---|---|
| Clicks | 5 | re-measure December 29, 2026 |
| Impressions | 498 | re-measure December 29, 2026 |
| Average position | 10.8 | re-measure December 29, 2026 |
| Pages with clicks | /about 3, / 1, /recipes 1 | re-measure December 29, 2026 |
| Most impressions | /projects 195 (it redirects to /work), /about 135, /work 41, / 31, /recipes 24 | re-measure December 29, 2026 |
| Queries | 21 rows, none with a visible click. Mostly recipe searches. "mckenzie recipes" leads with 10 impressions. "matthew mckenzie" has 1 impression at position 10 | re-measure December 29, 2026 |
| Indexing | 34 pages indexed, 18 not: 10 crawled and not indexed, 5 discovered and not indexed, 2 redirects, 1 noindex. The sitemap (40 pages) was last read November 27 with status Success | re-measure December 29, 2026 |

/projects still collects the most impressions, 195 at position 6.9 with no clicks, although it has answered 308 to /work since the November 21 pass. Checked on November 29 that /work answers the intent as far as Matthew's decisions allow: /work returns 200, is indexable, has the title "Work | Matthew McKenzie" and, after this pass, a description that opens with his name and current role. The old /projects page listed things he built. The projects section was removed by decision on November 21 and 28, so /work covers that intent only through its "Tools and Automation" paragraph and its link to mckm.at, and nothing was added. Google should swap the URL once it recrawls the redirect; that is on the December 29 list.

## Goals and whether each is tracked

| Goal | Where it happens | Tracked before | Tracked after this pass | Checked on production after the merge | Count before (28 days) | Count after |
|---|---|---|---|---|---|---|
| Opens an app on the desktop or phone launcher | Home page | Yes, `app_opened`, but counted twice from desktop icons and the dock | Yes, once per open, with `app` and `source` | Dock 20 events for 20 opens, desktop icons 9 for 9, phone launcher one each for 30 of 31 apps. Schedule on a phone sends two (schedule and browser), because it opens the Browser app | 68 events from 20 visitors (inflated by the double count) | re-measure December 29, 2026 |
| Follows a contact link (email, phone, calendar) | /card, /contact, the phone launcher, any page | No, except the closing block on reading pages (`cta_clicked`) and the Contact app buttons | Yes, `contact_link_clicked` with `kind` and `path` | The /card email link sends one event with kind email and the path only, no address | 0 `cta_clicked` events | re-measure December 29, 2026 |
| Saves the vCard | /card | No | Yes, `vcard_downloaded` with `path` | /card/vcard answers 200 text/vcard. The event was checked on the local build of PR 35, not on production | not known | re-measure December 29, 2026 |
| Follows a profile link (LinkedIn, GitHub, Instagram, Menlo Equities, mckm.at) | /card, /contact, reading pages, desktop link icons | No | Yes, `profile_link_clicked` with `site` and `path` | Checked on the local build of PR 35 (LinkedIn on /card), not on production | not known | re-measure December 29, 2026 |
| Sends a contact message | Contact app | Yes, `contact_form_submitted` | Same | Not sent: this pass submits no production forms. The Contact app marks name, email and message as required | 0 events. 0 rows in `contact_submissions`, ever | re-measure December 29, 2026 |
| Signs the guestbook | Guestbook app | No event | No event. The form itself was broken and is fixed in this pass | Not signed: this pass submits no production forms | 0 rows in `guestbook_entries`, ever | re-measure December 29, 2026 |

No event carries an address, a number or a name. Each has two properties at most.

## Speed, mobile Lighthouse on production

Before: 00:45 to 00:53 UTC. After: 05:33 UTC. After, second run: 05:38 UTC. Same 4 URLs, same script and Lighthouse 13.6.0 copy each time, one run per URL per pass. KB here means 1,024 bytes, as Lighthouse counts it.

| Page | Run | Score | LCP | CLS | Total Blocking Time | Transfer |
|---|---|---|---|---|---|---|
| / | before | 98 | 2.44 s | 0 | 24 ms | 864 KB |
| / | after | 100 | 0.93 s | 0 | 28 ms | 688 KB |
| / | after, second run | 100 | 0.92 s | 0 | 28 ms | 688 KB |
| /about | before | 100 | 0.94 s | 0 | 6 ms | 367 KB |
| /about | after | 100 | 0.94 s | 0 | 8 ms | 247 KB |
| /about | after, second run | 100 | 0.92 s | 0 | 11 ms | 247 KB |
| /recipes | before | 100 | 0.94 s | 0 | 8 ms | 403 KB |
| /recipes | after | 100 | 0.92 s | 0 | 6 ms | 289 KB |
| /recipes | after, second run | 100 | 0.93 s | 0 | 13 ms | 290 KB |
| /writing/how-capital-formation-actually-works | before | 100 | 0.97 s | 0 | 6 ms | 374 KB |
| /writing/how-capital-formation-actually-works | after | 100 | 0.92 s | 0 | 7 ms | 254 KB |
| /writing/how-capital-formation-actually-works | after, second run | 100 | 0.95 s | 0 | 9 ms | 254 KB |

What changed: the home page LCP fell from 2.44 s to 0.92 s in both after runs, and its score rose from 98 to 100. PR 35 made the page about 176 KB lighter, and the element Lighthouse counts as the largest paint changed, from a paragraph in a fixed full-screen layer to one in the home intro. The other three pages moved less than 300 ms, which is noise for one lab run, but each is 113 to 120 KB lighter because reading pages no longer download the desktop script. The expectation written before the merge was /about near 250 KB and / near 700 KB; production reads 247 KB and 688 KB.

Lab runs cannot measure INP. Total Blocking Time is the lab stand-in, and every page stays under 30 ms. This site loads no Google Analytics, so the lab runs miss nothing a visitor loads. Open design PR 33 still moves the phone launcher into the server HTML.

Same commit on the local production build before the merge (`next start`, not comparable to production timings, useful for transfer size):

| Page | Local build with this pass: score, LCP, CLS, Total Blocking Time, transfer |
|---|---|
| / | 97, 2.63 s, 0, 18 ms, 703 KB |
| /about | 100, 1.06 s, 0, 9 ms, 251 KB |
| /work | 100, 1.06 s, 0, 10 ms, 251 KB |
| /recipes | 98, 2.34 s, 0, 24 ms, 296 KB |

## Health

| Check | Before | After, local build of PR 35 | After, production |
|---|---|---|---|
| Pages checked at phone and desktop size, light and dark | 13 pages, all answer as expected, 0 horizontal overflow, 0 page errors | same | 12 routes, 2 sizes, 2 themes: 48 views, 44 at 200 and 4 at 404 for the test 404 address, 0 overflow, 0 page errors |
| Click paths | 31 of 31 launcher apps, 20 dock items, 6 desktop icons, 14 header and footer links all work | same, and 0 Content-Security-Policy violations | 31 of 31 launcher apps open and go back, 20 dock items (19 windows, Stickies toggles), 9 desktop icons open windows, 9 header and footer links on reading pages answer 200, the Cal embed loads on /contact, 0 Content-Security-Policy violations. 24 of 25 checks pass; the one failure is the Schedule double event |
| axe, WCAG 2.2 AA tags | 2 findings, both color contrast: /card (4 nodes, 3.08 to 1) and the 404 link (4.35 to 1) | unchanged | unchanged: color contrast on /card and the 404 page, 24 nodes over 8 views. Both are fixed in open design PR 33 |
| Reading page requests | /about makes 27 requests and downloads the 92 KB desktop script | 21 requests, no desktop script | 24 requests and 260 KB transferred, no desktop script and no prefetch of / (production adds the analytics script) |
| Desktop icons | 48 PNG files of about 30 KB each | 43 lossless WebP with PNG fallback | 26 picture elements on the desktop, 24 shown as WebP, 2 PNG only, 0 broken |
| Guestbook signing | fails for every visitor (the route wrote a column the table does not have) | writes only real columns | not tested in production. 0 rows |
| Runtime guards | /api/contact unlimited. /api/chat limited per instance only | same-site check and limits on both, daily cap on chat | right after the merge, a cross-site post to /api/contact, /api/chat and /api/guestbook answered 403. The later production check sent no posts |
| Content-Security-Policy header | none | base policy | `base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'` on production, 0 violations on the home page and reading pages |
| Site checks and crawl | 70 URLs, 40 pages, 0 links to a redirect or 404, 0 noindex in the sitemap, longest title 59, longest description 154 | same numbers | 83 URLs (71 internal, 12 external): internal 70 at 200 and 1 skipped by robots, 40 pages all indexable, 0 internal links to a redirect or 404, sitemap 40 URLs all 200, 0 noindex in the sitemap, 0 pages missing an Open Graph tag, canonical equals its own address on 40 of 40, longest title 59, longest description 154. Only the /contact and /work descriptions changed since November 21 |
| Key pages after the merge | not applicable | not applicable | 17 key URLs answer 200, /projects answers 308 to /work, robots.txt has 26 groups and one Sitemap line, the sitemap has 40 URLs, the new /contact and /work descriptions are live |
| Vercel runtime errors | 0 in the 24 hours to 05:30 UTC on November 29, which covers the hours before the merge | not applicable | 0 runtime errors and 0 log lines from 01:22 to 05:30 UTC. 0 runtime errors from 01:22 to 05:51 UTC |
| Supabase reads (mckm-at project) | Public pages read nothing from Supabase. The Guestbook app reads up to 100 approved entries from /api/guestbook when it opens. Contact messages are writes only | no change in this pass | 23 statement calls that mention `guestbook_entries` and 2 that mention `contact_submissions` since the statistics reset on November 9, including the count queries this pass ran. 0 rows in each table at 05:51 UTC |

## Afternoon batch, November 29, 2026

Measured on local production builds (`next start`) in headless Chromium, before on main `bdad8d2` and after on the [PR 38](https://github.com/atthewm/matthewrmckenzie.com/pull/38) branch, and on production before the merge at 20:43 UTC. The production check after the merge is a comment on PR 38. Traffic, search and conversion counts are unchanged from the tables above: re-measure December 29, 2026.

| Check | Before (main `bdad8d2`) | After (PR 38) |
|---|---|---|
| Open Schedule at 1440x900 and 951x620, from `/?open=schedule` | "Application error", React error 185, 54 `app_opened` events, no window left | Browser window with the calendar frame, 0 page errors, 1 `contact_link_clicked` (kind schedule) |
| Open Schedule from Spotlight at 1440x900 | same crash: 1 `app_opened` for schedule, 53 for browser | Browser window with the calendar, 1 `app_opened` (schedule, spotlight), 1 `contact_link_clicked` |
| Open Schedule from the Work folder pin at 1440x900 and 951x620 | not reached by the before script | Work and Browser windows, 1 `app_opened`, 1 `contact_link_clicked` |
| Open Schedule a second time after closing Browser | not possible | calendar opens again, 2 and 2 events for 2 opens |
| Phone launcher, Schedule, at 390x844, 382x618 and 669x902 | calendar shows, 3 `app_opened` events (schedule 1, browser 2), Back lands on the calendar again | calendar shows, 1 `app_opened` and 1 `contact_link_clicked`, Back returns to the launcher |
| Contact app Schedule button with Browser already open | calendar shows, `contact_schedule_clicked` plus `app_opened` for browser | calendar shows, 1 `contact_link_clicked` (kind schedule) |
| Contact app Email button | `contact_email_copied` | 1 `contact_link_clicked` (kind email), no address in the event |
| Unit tests | 41 files, 371 tests | 44 files, 390 tests |
| Production at the five review sizes, home page and /card (before the merge) | 10 views answer 200, 0 sideways scroll, 0 broken images, 0 page errors, 31 launcher icons on the three phone sizes (29 as WebP), 26 images on the two wide sizes (24 as WebP), canonical equals its own address, index and follow, address and role as Matthew asked, 0 matches for projects, "open to conversations" or "relocating" | see the comment on PR 38 |
| Vercel runtime errors | 0 in 7 days (read 19:40 UTC) | see the comment on PR 38 |

Goal events after this batch: "Follows a contact link" now also counts the Contact app's Schedule and Email buttons and every Schedule open (the hand-off to the in-OS Browser sends `contact_link_clicked` with kind schedule). "Follows a profile link" now also counts mckm.at and Instagram opened in the in-OS Browser from the Contact, Photos and menu bar entries. A page load of `/?open=schedule` counts as a contact link, since it opens the calendar.

## November 30, 2026: the approved design PRs are live

Matthew approved the gallery on November 30 ("All. Proceed"). [PR 36](https://github.com/atthewm/matthewrmckenzie.com/pull/36), [PR 39](https://github.com/atthewm/matthewrmckenzie.com/pull/39), [PR 40](https://github.com/atthewm/matthewrmckenzie.com/pull/40) and [PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33) merged between 01:39:30 and 01:39:41 UTC; production is commit `e6a4f25` (deployment `dpl_7P7jLV13pePSumrEmTg9kBUr7Wie`, READY at 01:40:20 UTC). Traffic, search and conversion counts are unchanged from the tables above: re-measure December 29, 2026.

| Check | Before (main `3b1c00b`) | Now live (main `e6a4f25`, production 01:41 to 01:51 UTC) |
|---|---|---|
| Phone home page, first paint | The server sent a light text intro; the dark launcher replaced it once scripts ran | The server HTML carries the launcher: one h1 with the name, the role line "Senior Vice President, Capital Formation at Menlo Equities", 31 tiles, every icon loads at 382, 390 and 669 wide |
| Reading pages | Warm paper and graphite, device theme only | Slate and gold, light and dark follow the device; the appearance choice is saved and shared with the desktop |
| /card and the 404 page, axe (WCAG 2.2 AA) | /card failed contrast at 3.08 to 1 (serious, both themes); 404 link at 4.35 to 1 | 0 violations on /, /card and the 404 page at all five sizes, and on /gate at 390 and 1440 wide |
| Focused Contact and Guestbook field | no visible indicator | solid 2 pixel accent outline, measured at all five sizes |
| Visible role copy | Resume app header "Capital Formation & Growth Strategy", Writing intro "growth strategy, AI operations", Contact categories "Founder or Operator", "AI and Operations" | Resume app header "Capital Formation and Private Wealth", Writing intro "Longer form thinking on capital formation and investor partnerships.", categories Investor or Advisor, Sponsor or Operator, Press or Speaking, General |
| "Projects" wording in app copy | Start Here "Projects and case studies", Work Overview "Professional work, projects, and case studies.", Resume app "AI Operations" | "Resume and work overview", "Capabilities and experience.", "AI Tooling" |
| Views at 382x618, 390x844, 669x902, 951x620, 1440x900 | 10 views checked before PR 38, all clean | 50 views (home, /card, /about, /work, /writing, /contact, Resume app, Contact app, Schedule, a missing URL): 200 (404 for the missing URL), 0 sideways scroll, 0 broken images, 0 page errors |
| Schedule | fixed in PR 38 | still opens the calendar with 0 page errors from `/?open=schedule` at all five sizes, from Spotlight and from the Work pin |
| Crawl basics | 40 sitemap URLs, 26 robots groups, one Sitemap line | the same; 10 key pages answer 200 with index, follow and their own canonical |
| Unit tests | 44 files, 390 tests | 46 files, 414 tests |
| Vercel runtime logs, 30 minutes after the deployment | 0 errors in 7 days before | 01:39 to 02:10 UTC: 0 error, 0 warning, 0 info, 0 fatal |

Not measured on November 30: mobile Lighthouse on production. The home page now paints the launcher from the server on a phone, so its LCP element changed; item 6 below asks for the run.

## Ranked findings

The full list with evidence is `~/code/wt/n29-shared/findings/matthewrmckenzie-all.md` on Matthew's Mac. Shipped in PR 35: M12 guestbook, M1 prefetch, M2 icons, M3 metadata copy, M4 and M5 events, M6 and M7 endpoint guards, M8 form announcements, M10 base Content-Security-Policy. Approved by Matthew and merged on November 30: M9 visible role copy (PR 36) and M11 focus rings (PR 39).

## Re-measure on December 29, 2026

1. Vercel Web Analytics, 28 days: visitors, page views, and the event counts for `app_opened`, `contact_link_clicked` by kind, `vcard_downloaded`, `profile_link_clicked` by site, `contact_form_submitted`. Allow for the roughly 90 test page views and 85 test `app_opened` events on November 29. Until PR 38 merged on November 29, a phone sent two `app_opened` events per Schedule open and the Contact app used the names `contact_schedule_clicked` and `contact_email_copied`; after it, a Schedule open is one `app_opened` plus one `contact_link_clicked` with kind schedule, and `app_opened` with app browser is sent only when a visitor opens Browser directly.
2. Search Console, 28 days: clicks, impressions and position, the position for "matthew mckenzie", and the indexed page count (34 before). Check that the /contact and /work snippets show the new descriptions and whether Google has replaced /projects with /work.
3. Mobile Lighthouse on production for /, /about, /recipes and /writing/how-capital-formation-actually-works. Expect / near 690 KB with LCP near 0.9 s, and /about near 250 KB.
4. Row counts in `contact_submissions` and `guestbook_entries` in the mckm-at Supabase project. A first guestbook row proves the fix.
5. Vercel runtime logs for /api/contact, /api/chat and /api/guestbook: any 403 or 429 that a real visitor would not cause.
6. PR 33, PR 36, PR 39 and PR 40 were approved and merged on November 30, and axe on /card and the 404 page found 0 violations that day. Still to do: mobile Lighthouse on production for the home page, to check that its LCP stays near 0.9 s now that a phone paints the launcher from the server HTML.
