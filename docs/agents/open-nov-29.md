# Open list, matthewrmckenzie.com, November 29, 2026 (afternoon pass, step 1)

Built by a read-only check at 19:20 to 19:40 UTC. Updated at 21:05 UTC by the afternoon batch ([PR 38](https://github.com/atthewm/matthewrmckenzie.com/pull/38)): what shipped moved to Done, and the two new design PRs are in the tables.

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
| [40](https://github.com/atthewm/matthewrmckenzie.com/pull/40) | Design, waits for Matthew: Work described without projects wording, AI Tooling in the Resume app | Nov 29 | no | clean | yes: Start Here, the Work Overview description in Spotlight and the Work folder, the Resume app skills list | waiting for Matthew (copy) | Cut from PR 38. Screenshots in approvals-nov-29 |
| [39](https://github.com/atthewm/matthewrmckenzie.com/pull/39) | Design, waits for Matthew: a visible focus outline on Contact and Guestbook fields | Nov 29 | no | clean | yes: the six fields of the Contact and Guestbook apps when focused | waiting for Matthew (design) | Cut from PR 38. Screenshots in approvals-nov-29 |
| [36](https://github.com/atthewm/matthewrmckenzie.com/pull/36) | Design, waits for Matthew: current role in the Resume app, Writing intros, share image and Contact categories | Nov 29 | no | conflicting | yes: Resume app header, Writing and Essays intros, the article share image line, Contact app categories (the API also accepts the old names) | waiting for Matthew (design and copy) | Needed. 4 commits behind. Conflicts only in docs: HANDOFF.md 1 hunk, baseline-nov-29.md 2 hunks. Keep main's text, as the HANDOFF says. Source files merge clean. The Nov 29 screenshots are in skills-pass-nov-29 and need copying or refreshing into approvals-nov-29 with the summary line |
| [33](https://github.com/atthewm/matthewrmckenzie.com/pull/33) | Phone launcher from the server, slate and gold reading pages, saved appearance (design, do not merge) | Nov 28 | no | clean | yes: phone launcher painted from the server HTML, slate and gold reading pages, saved appearance, /card, 404 and gate contrast | waiting for Matthew (design) | Needed. 15 commits behind, no text conflict (trial merge clean, prefetch={false} from PR 35 kept). One real catch: its new src/components/home/PhoneHome.tsx draws launcher icons with a plain PNG img, so after the rebase the phone launcher would lose PR 35's WebP icons. Switch it to the shared picture with WebP source before the screenshots. Its screenshots date from Nov 28 and need refreshing |
| [23](https://github.com/atthewm/matthewrmckenzie.com/pull/23) | Polish McKenzie OS on phones, desktop and reading pages | Nov 21 | no | conflicting | yes | replaced by PR 33 (the HANDOFF says PR 33 carries its reviewed parts). Not obsolete, since none of it is on main. Closing it is Matthew's call | Not worth rebasing: 36 commits behind, 9 files in conflict (15 hunks: Desktop.tsx, HomeIntro.tsx, globals.css, gate page and test, PantherIcons.tsx, MobileView.tsx, DesktopShell.tsx, HANDOFF.md) |
| [15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) | McKenzie OS, remastered | Nov 13 | yes | conflicting | yes | never merge, never close | Not to rebase. 53 commits behind, 52 files in conflict including package-lock.json |

## Open items, ranked by effect, then effort

| ID | Item | Came from | What I checked and saw | Effect | Effort | Visual | Needs Matthew |
|---|---|---|---|---|---|---|---|
| O2 | Design PR 36: the visible copy still has the old positioning. Resume app header "Capital Formation & Growth Strategy", Writing and Essays intros "growth strategy, AI operations", article share image "Capital Formation & Growth Strategy", Contact categories "Founder or Operator" and "AI and Operations" | Plan task 9, M9, HANDOFF | Still on main: ResumeApp.tsx:27, writing.md:8, essays.md:7, writing/[slug]/opengraph-image.tsx:87, ContactApp.tsx:14. Production /writing shows "growth strategy" | medium | small (rebase, checks, screenshots) | yes | yes, approve from the gallery |
| O3 | Design PR 33: phone launcher from the server HTML, /card contrast (3.08 to 1) and 404 link contrast (4.35 to 1), phone home and /card stay dark when the device is in light mode | Nov 28 pass, HANDOFF, visit-small | Still true on production at 15:00 UTC (axe on /card, serious, both themes). On main, card.css and not-found.tsx are unchanged. Needs the WebP fix above when it is rebased | medium | medium | yes | yes, approve from the gallery |
| O4 | Contact email does not match. /contact, the Contact app, the Resume app and llms.txt show the personal mac.com address. /card, the vCard and JSON-LD show the Menlo address | HANDOFF "Matthew must decide", visit-small | Production /contact: mac.com 4 times. /card: Menlo address 4 times. llms.txt Contact: mac.com | medium | small | yes | yes, which address /contact should show |
| O5 | The guestbook fix has never been seen working in production | HANDOFF, plan task 10 | guestbook_entries 0 rows, 0 approved, at 19:31 UTC | medium | small | no | yes, one signature and an approval at /api/guestbook?view=admin |
| O6 | No one hears about a contact message: it lands only in contact_submissions and no alert is sent | HANDOFF | contact_submissions 0 rows at 19:31 UTC. Sends stay off | low | small | no | yes, how he wants to hear |
| O8 | Contact and Guestbook form fields show no focus indicator at all. The outline is removed, and the border color change in the class list never applies, because an inline border color overrides it (M11) | Findings M11, HANDOFF, afternoon batch | Local build of main, headless Chromium: a focused field has a transparent outline and the same border color as an unfocused one, at all five sizes in light and dark. Fixed in [design PR 39](https://github.com/atthewm/matthewrmckenzie.com/pull/39) | low | small | yes | yes, approve PR 39 from the gallery |
| O9 | Leftover "projects" wording. Start Here says Work is "Projects and case studies" and the Work Overview description says "Professional work, projects, and case studies.": both reworded in [design PR 40](https://github.com/atthewm/matthewrmckenzie.com/pull/40). Still as written: What's New lists "Projects" in old release notes (WhatsNewApp.tsx:41, 44, 52, 53), and llms.txt says "He also builds his own software: the mckm.at link shortener..., this site..., and a personal health data stack" (src/app/llms.txt/route.ts:33) | This check, against DECISIONS Nov 28 "No projects section" | The unused src/content/projects.md was removed in PR 38. Production pages and llms.txt have 0 "projects" matches | low | small | yes for the app copy, no for llms.txt | yes: approve PR 40 from the gallery, and say whether the llms.txt sentence and the old release notes stay |
| O10 | The Resume app skills list says "AI Operations" where resume.md and the home page say "AI Tooling" | This check | Reworded in [design PR 40](https://github.com/atthewm/matthewrmckenzie.com/pull/40), which touches another line of ResumeApp.tsx than PR 36 | low | small | yes | yes, approve PR 40 from the gallery |
| O11 | /card/vcard is public and carries a mobile line | HANDOFF | Production vCard has a TEL CELL line, so OWNER_MOBILE_E164 is set. Number not printed here | low | small | no | yes, keep or remove (a Vercel env change) |
| O12 | www.matthewrmckenzie.com does not resolve | HANDOFF | NXDOMAIN at 1.1.1.1 and 8.8.8.8 | low | small | no | yes, DNS change |
| O13 | HSTS has no includeSubDomains or preload | HANDOFF | Production header: strict-transport-security max-age=63072000 | low | small | no | yes, browsers remember it for two years |

## Needs Matthew

1. Approve or decline design PR 36 (O2), design PR 39 (O8) and design PR 40 (O9, O10).
2. Approve or decline design PR 33 (O3). Close PR 23 or not; PR 33 replaces it.
3. Which email /contact, the Contact app, the Resume app and llms.txt should show (O4).
4. Sign the guestbook once and approve the entry, to prove the fix (O5).
5. How to hear about a contact message, since no alert is sent (O6).
6. Keep or drop the llms.txt sentence about software he builds, and reword or keep the old "Projects" release notes in What's New, under "No projects section" (O9).
7. Keep or remove the mobile line in the public vCard (O11), a www DNS record (O12), and HSTS includeSubDomains or preload (O13).

## Done (checked against main and production)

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
