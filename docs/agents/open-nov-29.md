# Open list, matthewrmckenzie.com, November 29, 2026 (afternoon pass, step 1)

Built by a read-only check at 19:20 to 19:40 UTC. Updated at 21:05 UTC by the afternoon batch ([PR 38](https://github.com/atthewm/matthewrmckenzie.com/pull/38)): what shipped moved to Done, and the two new design PRs are in the tables.

Updated on November 30 at 02:12 UTC: Matthew approved the gallery ("All. Proceed", about 01:25 UTC). PR 36, PR 39, PR 40 and PR 33 merged between 01:39:30 and 01:39:41 UTC and are live; their rows moved to Done. Production was checked at the five review sizes afterward, see `docs/agents/HANDOFF.md`.

Updated on November 30 at about 12:00 UTC: O16 (the empty Essays window) is fixed in [PR 42](https://github.com/atthewm/matthewrmckenzie.com/pull/42), which waits for Matthew.

* Main read: `bdad8d2b5110e106568f7ad7131838a03d5969bf` (PR 37, docs only). Vercel production is the same commit (deployment `dpl_2UTZFPKuj2YWjCpkhEbuQHwPTk85`, READY).
* Read on main: docs/agents/HANDOFF.md, DECISIONS.md, LOG.md, plan-nov-29.md, baseline-nov-29.md. Also the morning pass summary, findings/matthewrmckenzie-all.md, state/mrm.md and verify/visit-small.md (15:00 to 15:26 UTC).
* Production checked 19:20 to 19:40 UTC: 19 pages and files by curl, then headless Chromium with analytics answered locally, no POST sent and third-party hosts blocked. 143 requests to matthewrmckenzie.com in all, at most 2 a second. One read-only count query on the mckm-at Supabase project.
* Vercel runtime errors for the project: 0 in the last 24 hours and 0 in the last 7 days. Item O1 is a browser-side crash, so it never shows up there.

## What Matthew asked to confirm (step 9), on main and production

| Check | Main | Production | Result |
|---|---|---|---|
| Office address 510 Baylor Street, Austin, Texas 78703 | src/config/profile.ts lines 30 to 33. Used by /card, its JSON-LD, the vCard and the Business Card app. No other Austin street address anywhere in src | /card shows "510 Baylor Street, Austin, TX 78703" and the same in its PostalAddress JSON-LD. /card/vcard lists it as the preferred work address. Menlo Park (2765 Sand Hill Road, Suite 200) is the second address | Current |
| Role | "Senior Vice President, Capital Formation" at Menlo Equities in profile.ts and the content files | jobTitle on /, /about, /work, /card, /contact. Civitas Capital Group is past tense: "Before joining Menlo in 2026", "Previously, 2016 to 2026". llms.txt says the same | Current |
| No projects section | /projects is a 308 to /work. The Links app section and the GitHub app filter say Tools. No route or loader reads src/content/projects.md | /projects answers 308 to /work. 0 matches for "projects" on 11 key pages, llms.txt, feed.xml and the sitemap | No section. Small leftovers in app copy, see O9 |
| No "open to conversations" or "relocating" | 0 matches in src | 0 matches on the 11 key pages, llms.txt and feed.xml | Clean |
| Nothing broken on phone or Duo | | 20:43 UTC, all five sizes, home page and /card: 200, 0 sideways scroll, 0 broken images, 0 page errors. The one break was Schedule on desktop widths (O1), fixed in PR 38 | Clean after PR 38 |

## Open PRs

| PR | Title | Created | Draft | Mergeable now | Changes how a page looks | Kind | Rebase on main |
|---|---|---|---|---|---|---|---|
| [23](https://github.com/atthewm/matthewrmckenzie.com/pull/23) | Polish McKenzie OS on phones, desktop and reading pages | Nov 21 | no | conflicting | yes | replaced by PR 33 (the HANDOFF says PR 33 carries its reviewed parts). Its reviewed parts are on main through PR 33 since November 30. Closing it is Matthew's call | Not worth rebasing: 36 commits behind, 9 files in conflict (15 hunks: Desktop.tsx, HomeIntro.tsx, globals.css, gate page and test, PantherIcons.tsx, MobileView.tsx, DesktopShell.tsx, HANDOFF.md) |
| [15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) | McKenzie OS, remastered | Nov 13 | yes | conflicting | yes | never merge, never close | Not to rebase. 53 commits behind, 52 files in conflict including package-lock.json |

## Open items, ranked by effect, then effort

| ID | Item | Came from | What I checked and saw | Effect | Effort | Visual | Needs Matthew |
|---|---|---|---|---|---|---|---|
| O4 | Contact email does not match. /contact, the Contact app, the Resume app and llms.txt show the personal mac.com address. /card, the vCard and JSON-LD show the Menlo address | HANDOFF "Matthew must decide", visit-small | Production /contact: mac.com 4 times. /card: Menlo address 4 times. llms.txt Contact: mac.com | medium | small | yes | yes, which address /contact should show |
| O5 | The guestbook fix has never been seen working in production | HANDOFF, plan task 10 | guestbook_entries 0 rows, 0 approved, at 19:31 UTC | medium | small | no | yes, one signature and an approval at /api/guestbook?view=admin |
| O6 | No one hears about a contact message: it lands only in contact_submissions and no alert is sent | HANDOFF | contact_submissions 0 rows at 19:31 UTC. Sends stay off | low | small | no | yes, how he wants to hear |
| O9 | Leftover "projects" wording, what is left after PR 40: What's New lists "Projects" in old release notes (WhatsNewApp.tsx:41, 44, 52, 53), and llms.txt says "He also builds his own software: the mckm.at link shortener..., this site..., and a personal health data stack" | This check | Start Here and the Work Overview description were reworded by PR 40, merged November 30. The two leftovers are still as written on main | low | small | yes | yes, keep or reword both under "No projects section" |
| O11 | /card/vcard is public and carries a mobile line | HANDOFF | Production vCard has a TEL CELL line, so OWNER_MOBILE_E164 is set. Number not printed here | low | small | no | yes, keep or remove (a Vercel env change) |
| O12 | www.matthewrmckenzie.com does not resolve | HANDOFF | NXDOMAIN at 1.1.1.1 and 8.8.8.8 | low | small | no | yes, DNS change |
| O13 | HSTS has no includeSubDomains or preload | HANDOFF | Production header: strict-transport-security max-age=63072000 | low | small | no | yes, browsers remember it for two years |
| O16 | The Essays window (`/?open=essays`) says "No content found for Essays" | Rebase check of PR 36, November 29; seen on production November 30 at 390x844 and 1440x900 | The `essays` item in src/data/fs.ts has no contentPath, so src/content/essays.md (with the intro line PR 36 rewrote) is drawn nowhere. The two essays are linked from /writing. November 30: fixed in [PR 42](https://github.com/atthewm/matthewrmckenzie.com/pull/42), open, which gives the window its content file with the intro and the two essays in the Writing page's words | low | small | yes | yes, approve PR 42 from the gallery |
| O17 | /card writes the office as "Austin, TX 78703"; Matthew wrote "Austin, Texas 78703" | HANDOFF, afternoon batch | Production /card and its JSON-LD (addressRegion TX) on November 30. Left as is | low | small | yes | yes, TX or Texas |

## Needs Matthew

1. Done November 30: PR 36, PR 39, PR 40 and PR 33 approved and merged.
2. Close PR 23 or not; PR 33 replaced it and is on main.
3. Which email /contact, the Contact app, the Resume app and llms.txt should show (O4).
4. Sign the guestbook once and approve the entry, to prove the fix (O5).
5. How to hear about a contact message, since no alert is sent (O6).
6. Keep or drop the llms.txt sentence about software he builds, and reword or keep the old "Projects" release notes in What's New, under "No projects section" (O9).
7. Keep or remove the mobile line in the public vCard (O11), a www DNS record (O12), and HSTS includeSubDomains or preload (O13).
8. Approve PR 42 from the gallery, which makes the Essays window show its intro and the two essays (O16), and decide whether the card should say TX or Texas (O17).

## Done (checked against main and production)

* O2, done November 30 in [PR 36](https://github.com/atthewm/matthewrmckenzie.com/pull/36) (merge commit `5051429`): the Resume app header, the Writing and Essays intros, the article share image line and the Contact categories describe the current capital formation role. Seen on production at the five review sizes. The Essays intro itself is not visible anywhere yet, see O16.
* O3, done November 30 in [PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33) (merge commit `e6a4f25`): the phone launcher comes from the server HTML with WebP icons, reading pages use slate and gold and follow the device theme, the appearance choice is saved. axe finds 0 violations on the home page, /card and the 404 page at all five sizes on production.
* O8, done November 30 in [PR 39](https://github.com/atthewm/matthewrmckenzie.com/pull/39) (merge commit `5bc6b27`): a focused Contact or Guestbook field shows a solid 2 pixel accent outline. Measured on production in the Contact app at all five sizes.
* O9 in part and O10, done November 30 in [PR 40](https://github.com/atthewm/matthewrmckenzie.com/pull/40) (merge commit `c78da1a`): Start Here says "Resume and work overview", the Work Overview description says "Capabilities and experience.", and the Resume app lists AI Tooling. The What's New notes and the llms.txt sentence still wait (O9).
* O1, fixed in [PR 38](https://github.com/atthewm/matthewrmckenzie.com/pull/38): opening Schedule on desktop widths (768 pixels and up, so the Duo laptop pose too) crashed the whole page with React error 185 after 54 `app_opened` events; on a phone, Back from the calendar landed on the calendar again. Schedule now hands the calendar to the Browser and closes its own window. Checked on the local build at all five sizes: 12 of 12 runs pass.
* O7, done in PR 38: the December 1 GitHub Actions line is the first line of docs/agents/HANDOFF.md. Nothing is paused in this repo.
* O14, done in PR 38: the Contact app sends `contact_link_clicked` (kind schedule, kind email) in place of the two older event names.
* O15, done: production checked at 382x618, 390x844, 669x902, 951x620 and 1440x900 at 20:43 UTC, home page and /card, icons included: 0 broken images, 0 sideways scroll.
* The unused src/content/projects.md is removed (PR 38). The What's New notes and the llms.txt sentence wait for Matthew (O9).
* Office address 510 Baylor Street, Austin, TX 78703 is current on main and production (/card, JSON-LD, vCard).
* Role is current everywhere. Civitas Capital Group is past tense on every page and in llms.txt.
* No projects section: /projects answers 308 to /work, the Links and GitHub apps say Tools, 0 "projects" on production pages.
* No "open to conversations" or "relocating" text on main or production.
* PR 35 (guestbook route, lighter pages, WebP icons, endpoint guards, goal events, form announcements, base CSP) merged and live. The CSP header is on production.
* PR 37 merged: the after column and post-merge notes are on main now, not only on the design branch.
* Every top 8 finding shipped (M1 to M8, M10, M12). Only M9 (PR 36) and M11 (O8) were left.
* Production equals main (bdad8d2). 0 Vercel runtime errors in 7 days.
* Sitemap has 40 URLs. robots.txt has one Sitemap line. 11 key pages answer 200 with index, follow and a self canonical. An unknown path answers 404 with noindex.
* /work numbers and quotes: decided November 21 ("Leave testimonials and the $800M+ figures alone"). Not open.
* Two h1 elements on the home page: the server intro is hidden once the desktop is ready. Not a defect (morning audit).
* Chat model id is claude-haiku-4-5-20251001, and the route logged no errors in 7 days. Not called, since a test spends the paid key.
* GitHub Actions: nothing paused in this repo. The restore is not due before December 1 (O7 covers the HANDOFF line).
