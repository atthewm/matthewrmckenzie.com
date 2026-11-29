# matthewrmckenzie.com baseline and scoreboard, November 29, 2026

Site goal: always current and professional. Success is accurate role and copy, fast, accessible, nothing broken.

Sources: Vercel Web Analytics dashboard, Google Search Console (property sc-domain:matthewrmckenzie.com), the mckm-at Supabase project (row counts only), mobile Lighthouse 13.6 run one page at a time, and headless Chromium checks. Read on November 29, 2026 UTC. No Ahrefs project exists for this site.

## Traffic, 28 days (November 1 to 28, 2026)

| Measure | Before |
|---|---|
| Page views | 134 |
| Visitors | 90 |
| Bounce rate | 88 percent |
| Top pages (views, visitors) | / 92, 83. /about 3, 3. /recipes 3, 2. About 20 recipe pages with 1 view each |
| Referrers (visitors) | google.com 3, linkedin.com 2, facebook.com 2, instagram.com 1 |
| Countries (visitors) | US 58, SG 6, BR 4, ES 3, GB 3, VN 3 |
| Devices (visitors) | desktop 74, mobile 16 |

## Search, 28 days (October 30 to November 26, 2026)

| Measure | Before |
|---|---|
| Clicks | 5 |
| Impressions | 498 |
| Average position | 10.8 |
| Pages with clicks | /about 3, / 1, /recipes 1 |
| Most impressions | /projects 195 (it redirects to /work), /about 135, /work 41, / 31, /recipes 24 |
| Queries | 21 rows, none with a visible click. Mostly recipe searches. "matthew mckenzie" has 1 impression at position 10 |

## Goals and whether each is tracked

| Goal | Where it happens | Tracked before | Tracked after this pass | Count before (28 days) |
|---|---|---|---|---|
| Opens an app on the desktop or phone launcher | Home page | Yes, `app_opened`, but counted twice from desktop icons and the dock | Yes, once per open, with `app` and `source` | 68 events from 20 visitors (inflated by the double count) |
| Follows a contact link (email, phone, calendar) | /card, /contact, the phone launcher, any page | No, except the closing block on reading pages (`cta_clicked`) and the Contact app buttons | Yes, `contact_link_clicked` with `kind` and `path` | 0 `cta_clicked` events |
| Saves the vCard | /card | No | Yes, `vcard_downloaded` with `path` | not known |
| Follows a profile link (LinkedIn, GitHub, Instagram, Menlo Equities, mckm.at) | /card, /contact, reading pages, desktop link icons | No | Yes, `profile_link_clicked` with `site` and `path` | not known |
| Sends a contact message | Contact app | Yes, `contact_form_submitted` | Same | 0 events. 0 rows in `contact_submissions`, ever |
| Signs the guestbook | Guestbook app | No event | No event. The form itself was broken and is fixed in this pass | 0 rows in `guestbook_entries`, ever |

No event carries an address, a number or a name. Each has two properties at most.

## Speed, mobile Lighthouse on production

| Page | Before: score, LCP, CLS, Total Blocking Time, transfer | After |
|---|---|---|
| / | 98 | 2.44 s | 0 | 24 ms | 864 KB | to fill from production after the merge |
| /about | 100 | 0.94 s | 0 | 6 ms | 367 KB | to fill from production after the merge |
| /recipes | 100 | 0.94 s | 0 | 8 ms | 403 KB | to fill from production after the merge |
| /writing/how-capital-formation-actually-works | 100 | 0.97 s | 0 | 6 ms | 374 KB | to fill from production after the merge |

Lab runs cannot measure INP. Total Blocking Time is the lab stand-in. The home page LCP element is the phone launcher text, which paints only after JavaScript runs. Open design PR 33 moves the launcher into the server HTML.

Same commit on the local production build (`next start`, not comparable to production timings, useful for transfer size):

| Page | Local build with this pass: score, LCP, CLS, Total Blocking Time, transfer |
|---|---|
| / | 97 | 2.63 s | 0 | 18 ms | 703 KB |
| /about | 100 | 1.06 s | 0 | 9 ms | 251 KB |
| /work | 100 | 1.06 s | 0 | 10 ms | 251 KB |
| /recipes | 98 | 2.34 s | 0 | 24 ms | 296 KB |

Measured effect of this pass on the local build against production before: /about transfer 367 KB to 251 KB, because the reading page no longer downloads the desktop script. / transfer 864 KB to 703 KB, from the lossless WebP icons.

## Health

| Check | Before | After (local build of this pass) |
|---|---|---|
| Pages checked at phone and desktop size, light and dark | 13 pages, all answer as expected, 0 horizontal overflow, 0 page errors | same |
| Click paths | 31 of 31 launcher apps, 20 dock items, 6 desktop icons, 14 header and footer links all work | same, and 0 Content-Security-Policy violations |
| axe, WCAG 2.2 AA tags | 2 findings, both color contrast: /card (4 nodes, 3.08 to 1) and the 404 link (4.35 to 1) | unchanged. Both are fixed in open design PR 33 |
| Reading page requests | /about makes 27 requests and downloads the 92 KB desktop script | 21 requests, no desktop script |
| Guestbook signing | fails for every visitor (the route wrote a column the table does not have) | writes only real columns. Not tested in production |
| Runtime guards | /api/contact unlimited. /api/chat limited per instance only | same-site check and limits on both, daily cap on chat |
| Site checks | 70 URLs, 40 pages, 0 links to a redirect or 404, 0 noindex in the sitemap, longest title 59, longest description 154 | same numbers |

## Ranked findings

The full list with evidence is `~/code/wt/n29-shared/findings/matthewrmckenzie-all.md` on Matthew's Mac. Shipped in this pass: M12 guestbook, M1 prefetch, M2 icons, M3 metadata copy, M4 and M5 events, M6 and M7 endpoint guards, M8 form announcements, M10 base Content-Security-Policy. Waiting for Matthew: M9 visible role copy (design PR), M11 focus rings (next design PR).

## Re-measure on December 29, 2026

1. Vercel Web Analytics, 28 days: visitors, page views, and the event counts for `app_opened`, `contact_link_clicked` by kind, `vcard_downloaded`, `profile_link_clicked` by site, `contact_form_submitted`.
2. Search Console, 28 days: clicks, impressions and position, and the position for "matthew mckenzie". Check that the /contact and /work snippets show the new descriptions.
3. Mobile Lighthouse on production for /, /about, /recipes and /writing/how-capital-formation-actually-works. Expect /about transfer near 250 KB and / near 700 KB.
4. Row counts in `contact_submissions` and `guestbook_entries`. A first guestbook row proves the fix.
5. Vercel runtime logs for /api/contact, /api/chat and /api/guestbook: any 403 or 429 that a real visitor would not cause.
6. Whether design PR 33 and the role copy design PR were approved. If PR 33 merged, re-run axe on /card and the 404 page (expect 0) and check the home page LCP (expect under 2 s).
