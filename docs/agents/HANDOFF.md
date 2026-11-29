GitHub Actions minutes reset on December 1, 2026: on or after that date, turn every paused workflow and schedule back on exactly as it was and let one real run of each finish green on main.

# Handoff

The line above is the first thing to do on or after December 1, 2026. This repo paused no workflow and no schedule; the steps are under "Next step, on or after December 1, 2026" below.

## Nov 29 afternoon batch, where it ended (November 29, 2026)

Bottom line: opening Schedule no longer crashes the desktop, the step 9 checks all pass on main and on production at the five review sizes, and four design PRs wait for Matthew. The open list for this pass is `docs/agents/open-nov-29.md`.

### Merged

* [PR 38](https://github.com/atthewm/matthewrmckenzie.com/pull/38), no visual change apart from the fix itself. Opening Schedule at any width of 768 pixels and up (desktop and the iPhone Duo laptop pose) turned the whole page into "Application error", from Spotlight, the Work folder pin and `/?open=schedule`. On a phone, Back from the calendar landed on the calendar again. Now Schedule hands the calendar to the in-OS Browser and closes its own window: one Browser window with the calendar, Back returns to the launcher, and a second Schedule open works. The local release checks and the commit SHA are pasted in the PR, and the production check after the merge is a comment on the PR.
* Same PR: the Contact app's Schedule and Email buttons now count as `contact_link_clicked` (kind schedule, kind email) like every other contact link. Any app that opens an address in the in-OS Browser sends the link event for that address (calendar, mckm.at, Instagram) and no longer a second `app_opened` for Browser. The Browser window is no longer saved between visits, because its address was never saved and it came back empty. The unused `src/content/projects.md` is gone.

### Step 9, confirmed on main and production (20:43 UTC, 382x618, 390x844, 669x902, 951x620, 1440x900)

* Role: Senior Vice President, Capital Formation at Menlo Equities, on the home page, /card and in the JSON-LD. Civitas Capital Group is past tense everywhere.
* Office address: 510 Baylor Street, Austin, TX 78703 on /card at all five sizes, in its JSON-LD and in the vCard. It appears nowhere else. The card writes the state as TX; Matthew wrote Texas. Left as is: say so if the card should spell it out.
* No projects section, no "open to conversations", no "relocating": 0 matches on the home page and /card at all five sizes, and 0 in `src`.
* Nothing broken: every view answers 200 with 0 sideways scroll, 0 broken images (31 launcher icons on the three phone sizes, 26 desktop images on the two wide sizes) and 0 page errors. The one break was Schedule, fixed in PR 38.

### Waits for Matthew

Approve or decline from `~/screenshots/approvals-nov-29/index.html` under matthewrmckenzie.

* [Design PR 39](https://github.com/atthewm/matthewrmckenzie.com/pull/39), branch `claude/n29pm-focus-ring`: a 2 pixel outline in the accent color on the six Contact and Guestbook fields when they have focus. Today a focused field shows nothing at all: the outline is removed, and the border color change in the class list never applies because an inline border color overrides it (WCAG 2.2, 2.4.7 Focus Visible). No doc change in the PR.
* [Design PR 40](https://github.com/atthewm/matthewrmckenzie.com/pull/40), branch `claude/n29pm-work-wording`: Start Here describes Work as "Resume and work overview" (was "Projects and case studies"), the Work Overview description reads "Capabilities and experience." (was "Professional work, projects, and case studies."), and the Resume app lists "AI Tooling" (was "AI Operations") as the resume page does. No doc change in the PR.
* [Design PR 36](https://github.com/atthewm/matthewrmckenzie.com/pull/36), branch `claude/n29-role-copy-design`, from the morning: the current role in the Resume app header, the Writing and Essays intros, the article share image line and the Contact app categories. It conflicts with main in `docs/agents/HANDOFF.md` and `docs/agents/baseline-nov-29.md` only: keep main's text. PR 38 and PR 39 touch other lines of `ContactApp.tsx`; PR 40 touches another line of `ResumeApp.tsx`.
* [Design PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33), branch `claude/n28-design-phone-first`, from November 28: phone launcher from the server HTML, slate and gold reading pages, saved appearance, and the /card and 404 contrast fixes. When it is rebased, its new `src/components/home/PhoneHome.tsx` must draw launcher icons with the shared `picture` and WebP source, or the phone launcher loses the WebP icons from PR 35.
* [Design PR 23](https://github.com/atthewm/matthewrmckenzie.com/pull/23), the earlier Codex design, conflicts with main and is replaced by PR 33. Whether to close it is Matthew's call.
* [PR 15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) stays open. Never merge or close it.
* Before any of these merges: rebase on main, rerun `npm run ci:local` and paste the result with the new SHA.

### Matthew must decide

* Contact details. Which email /contact, the Contact app, the Resume app and llms.txt should show: today they show the personal mac.com address, while /card, the vCard and the JSON-LD show the Menlo Equities address. Whether /card/vcard should keep carrying the mobile line when `OWNER_MOBILE_E164` is set. How he wants to hear about a contact message: messages land only in the `contact_submissions` table and no alert is sent, since every send stays off.
* Whether llms.txt keeps the sentence about software he builds (mckm.at, this site, a health data stack), under "No projects section". And whether the old release notes in the What's New app, which mention "Projects" four times as history, should be reworded. Neither was changed.
* Domain and security. www.matthewrmckenzie.com does not resolve; adding a www record is a DNS change. The HSTS header has no includeSubDomains or preload; browsers remember those for two years.
* One check only he can do. The guestbook fix is not tested in production, because no pass submits production forms. Signing once and approving the entry at `/api/guestbook?view=admin` confirms it.

### Notes from this batch

* An app that only opens another app must not keep a window. `ScheduleApp` calls `handOffToBrowser` in `src/lib/browserStore.ts`, which closes the caller's window and then opens the Browser. Tests: `src/components/apps/schedule-handoff.test.ts`, `src/lib/browserStore.test.ts`.
* `FOCUS_WINDOW` returns the same state object when the window is already focused and on top, so a repeated request cannot re-render the desktop in a loop.
* A link that repeats an address already counted at a hand-off carries `data-handed-off`, and `LinkClickTracker` skips it (the Browser app's "Open in new tab" fallback).
* A desktop deep link (`/?open=schedule`) sends no `app_opened`; a phone deep link sends one. That difference is older than this pass and was left alone. A deep link to Schedule does send `contact_link_clicked` with kind schedule, so a page load of that address counts toward the contact goal.
* The Contact app's Email button shows "Copied!" and sends its event even when the browser refuses the clipboard write. Small, older than this pass, not changed.
* Start Here still lists Health among the apps to explore. Not checked in this batch whether a visitor can open it.

## Nov 29 skills pass (morning), where it ended (November 29, 2026)

Bottom line: the no-visual batch is live and checked, nothing broke on production, and two design PRs wait for Matthew. The before and after numbers are in `docs/agents/baseline-nov-29.md`.

### Merged

* [PR 35](https://github.com/atthewm/matthewrmckenzie.com/pull/35), November 29 at 01:22 UTC, merge commit `f82acb0`: guestbook fix, lighter pages, endpoint guards, goal events and a base Content-Security-Policy. Production after the merge: home page LCP 2.44 s to 0.92 s on mobile Lighthouse, 113 to 176 KB less transfer on every measured page, crawl clean (40 pages, 0 links to a redirect or 404), 0 runtime errors.
* [PR 37](https://github.com/atthewm/matthewrmckenzie.com/pull/37), the final notes for this pass (this file, the baseline after column, LOG and DECISIONS). No page change.

### Waits for Matthew, and what he must decide

The current lists are in the afternoon section above.

### Settings

* Matthew changed no setting for this site in this pass. The pause on new EB5Status account signups is on Supabase project `wiuyujkksrpzckcpcjnm`; this site's tables are in the mckm-at project (`uqnsrangpdzbzxqtqvvk`) and it uses no Supabase sign-in (the gate keeps its logins in KV), so it is not affected.
* Only he can change: a www DNS record, `OWNER_MOBILE_E164` in Vercel if the mobile line should leave the vCard, and the GitHub Actions steps below on or after December 1.

## Next step, on or after December 1, 2026

GitHub Actions minutes for the account are used up until December 1, 2026. Checks have run locally since November 25.

1. Confirm in GitHub (Settings, Billing and plans, Actions usage) that the minutes reset.
2. This repo paused no workflow and no schedule, so there is nothing to turn back on. The only workflow is `.github/workflows/verify.yml`, which runs on pull requests and on pushes to main. Commit and merge subjects have carried `[skip actions]` since November 25 so the workflow would not start without minutes. Stop adding `[skip actions]`.
3. Let one real `Verify site` run finish green on main. Either merge the next PR without the tag, or re-run the latest main commit from the Actions tab. Record the run link here.
4. Keep `npm run ci:local` and the rule from Matthew's November 28 prompt: paste the full result and the commit SHA in the PR before every merge. No pasted result, no merge.

## November 29, 2026, skills pass (Claude)

Matthew's November 29 prompt asked for a baseline, audits with one skill per concern, and the top fixes shipped. The scoreboard is `docs/agents/baseline-nov-29.md`. The plan is `docs/agents/plan-nov-29.md`. The site goal for this pass: always current and professional, with accurate role and copy, fast, accessible, nothing broken. What waits for Matthew and what he must decide is in the section at the top.

### Shipped in this pass, no visual change

Merged as [PR 35](https://github.com/atthewm/matthewrmckenzie.com/pull/35) on November 29 at 01:22 UTC, with the local release checks pasted for commit `a7e7e89`. Production was checked right after: key pages, robots.txt, the sitemap, the new descriptions, the endpoint guards and the 13 page browser check.

* Reading pages no longer prefetch the 92 KB desktop script (`prefetch={false}` on the header link to `/`).
* 43 of 48 desktop icons ship as lossless WebP with the PNG as fallback. Same pixels, 37.5 percent lighter.
* The /contact and /work descriptions, feed.xml, the share image alt text and the chat assistant brief describe the current role. No "growth strategy" wording in metadata.
* `app_opened` is sent once per open, with `app` and `source`.
* New events: `contact_link_clicked` (kind), `vcard_downloaded`, `profile_link_clicked` (site). Each carries the page path and nothing personal.
* /api/contact: same-site check, honeypot, five messages an hour per address. /api/chat: same-site check, ten messages a minute per address, 200 calls a day for all visitors together.
* Contact and Guestbook forms announce errors and mark required fields.
* The guestbook can be signed again. The route wrote an `ip_address` column the table does not have, so every insert failed. It now writes only real columns and limits signing in memory. Not tested by signing in production.
* Base Content-Security-Policy header: `base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'`.

### Notes for the next session

* Re-measure on December 29, 2026. The list is at the end of `docs/agents/baseline-nov-29.md`.
* Fixed in PR 38 on November 29: on a phone, opening Schedule used to send two `app_opened` events (schedule, then browser). It now sends one `app_opened` and one `contact_link_clicked` with kind schedule.
* When you add a Panther icon PNG, add a lossless WebP copy next to it (`cwebp -lossless -z 9`, plus `-metadata icc` when the PNG has a color profile), or list it in `PNG_ONLY` in `src/components/desktop/PantherIcons.tsx`. `scripts/panther-icons.test.mjs` fails otherwise.
* The chat daily cap is `DAILY_CHAT_LIMIT` in `src/lib/chat-budget.ts`. The count is the KV key `chat:day:YYYY-MM-DD`, kept for two days.
* Contact form messages land in the `contact_submissions` table of the mckm-at Supabase project and nowhere else. The table has zero rows ever, and no alert is sent when one arrives, since every send stays off. Check the table by hand until Matthew decides how he wants to hear about a message.
* The chat model id in `src/app/api/chat/route.ts` is an older Haiku snapshot. It was not tested in this pass, because a test spends the paid API key.
* Desktop form fields remove the focus outline and show nothing in its place (the border color change never applies). The fix is design PR 39.
* The built-in code-review, simplify and security-review skills need the session folder to be a git repository. Start the session in the repo folder, or review the diff by hand and say so in the PR.

## How to check a change

Run `npm run ci:local` on Node 22. It installs from the lockfile, runs TypeScript, lint and the tests, builds the way Vercel does, then checks that the background videos stay out of the deployment and that their old paths redirect to media.matthewrmckenzie.com. The build moves `public/backgrounds/video` aside and the script puts it back when it exits. If you run the Vercel style build by hand, run `VERCEL_BACKGROUND_BUILD=0 node scripts/stage-background-videos.mjs` afterward and never stage deletions under `public/backgrounds/video`.

Site checks run against `npm start` on the local build: crawl from the home page and the sitemap, zero internal links to redirects or 404s, zero noindex URLs in the sitemap, the robots policy, cacheable public HTML, complete Open Graph tags, title and description lengths, and mobile Lighthouse on /, /about, /work and /recipes. Lighthouse cannot measure INP without real input, so record Total Blocking Time next to LCP and CLS.

Review screenshots come from a local production build, never from a Vercel preview, at 382x618, 669x902, 951x620, 390x844 and 1440x900 in light and dark.

## Background that still applies

The gate signs and registers each login separately for 30 days. Readers check the live KV grant and its signed deadline. Signing out at /gate retires that login. The optional guest account is off in production. The Life and Nutrition apps are for the owner cookie only.
