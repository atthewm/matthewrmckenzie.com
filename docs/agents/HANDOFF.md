# Handoff

## Nov 29 skills pass, where it ended (November 29, 2026)

Bottom line: the no-visual batch is live and checked, nothing broke on production, and two design PRs wait for Matthew. The before and after numbers are in `docs/agents/baseline-nov-29.md`.

### Merged

* [PR 35](https://github.com/atthewm/matthewrmckenzie.com/pull/35), November 29 at 01:22 UTC, merge commit `f82acb0`: guestbook fix, lighter pages, endpoint guards, goal events and a base Content-Security-Policy. Production after the merge: home page LCP 2.44 s to 0.92 s on mobile Lighthouse, 113 to 176 KB less transfer on every measured page, crawl clean (40 pages, 0 links to a redirect or 404), 0 runtime errors.
* [PR 37](https://github.com/atthewm/matthewrmckenzie.com/pull/37), the final notes for this pass (this file, the baseline after column, LOG and DECISIONS). No page change.

### Waits for Matthew

* [Design PR 36](https://github.com/atthewm/matthewrmckenzie.com/pull/36), branch `claude/n29-role-copy-design`: the current role in the Resume app header, the Writing and Essays intros, the article share image line and the Contact app categories. Approve or decline from `~/screenshots/skills-pass-nov-29/index.html` under matthewrmckenzie. Before it merges: rebase on main, keep main's text in `docs/agents/HANDOFF.md` and `docs/agents/baseline-nov-29.md` where they conflict (main now carries the same post-merge notes), rerun `npm run ci:local` and paste the result with the new SHA. No migration.
* [Design PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33), branch `claude/n28-design-phone-first`, from November 28: phone launcher from the server HTML, slate and gold reading pages, saved appearance, and the /card and 404 contrast fixes. A trial merge with main on November 29 after PR 35 has no conflicts. No migration. PR 33 and PR 36 do not depend on each other.
* [Design PR 23](https://github.com/atthewm/matthewrmckenzie.com/pull/23), the earlier Codex design, conflicts with main and is replaced by PR 33. Whether to close it is Matthew's call.
* [PR 15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) stays open. Never merge or close it.

### Matthew must decide

* Contact details. Which email /contact and the Contact app should show: today they show the personal mac.com address, while /card, the vCard and the JSON-LD show the Menlo Equities address. Whether /card/vcard should keep carrying the mobile line when `OWNER_MOBILE_E164` is set (public by design for the conference QR code). How he wants to hear about a contact message: messages land only in the `contact_submissions` table and no alert is sent, since every send stays off.
* Domain and security. www.matthewrmckenzie.com does not resolve; the bare domain is the canonical host, and adding a www record is a DNS change. The HSTS header has no includeSubDomains or preload; browsers remember those for two years.
* Design. Approve or decline PR 36 and PR 33 from the gallery, and whether to close PR 23. A visible focus ring on desktop app form fields (finding M11) waits for a later design PR.
* One check only he can do. The guestbook fix is not tested in production, because this pass submits no production forms. Signing once and approving the entry at `/api/guestbook?view=admin` confirms it.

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
* On a phone, opening Schedule sends two `app_opened` events (schedule, then browser), because `src/components/apps/ScheduleApp.tsx` calls `openInBrowser` when it mounts and that opens the Browser app. Every other open sends one. Found by the production check after PR 35; PR 35 did not change how Schedule opens Browser. A small no-visual fix for the next batch: send no second event when one app opens another.
* When you add a Panther icon PNG, add a lossless WebP copy next to it (`cwebp -lossless -z 9`, plus `-metadata icc` when the PNG has a color profile), or list it in `PNG_ONLY` in `src/components/desktop/PantherIcons.tsx`. `scripts/panther-icons.test.mjs` fails otherwise.
* The chat daily cap is `DAILY_CHAT_LIMIT` in `src/lib/chat-budget.ts`. The count is the KV key `chat:day:YYYY-MM-DD`, kept for two days.
* Contact form messages land in the `contact_submissions` table of the mckm-at Supabase project and nowhere else. The table has zero rows ever, and no alert is sent when one arrives, since every send stays off. Check the table by hand until Matthew decides how he wants to hear about a message.
* The chat model id in `src/app/api/chat/route.ts` is an older Haiku snapshot. It was not tested in this pass, because a test spends the paid API key.
* Desktop form fields still remove the focus outline and show only a border color change. That is a visual fix for the next design PR.
* The built-in code-review, simplify and security-review skills need the session folder to be a git repository. Start the session in the repo folder, or review the diff by hand and say so in the PR.

## How to check a change

Run `npm run ci:local` on Node 22. It installs from the lockfile, runs TypeScript, lint and the tests, builds the way Vercel does, then checks that the background videos stay out of the deployment and that their old paths redirect to media.matthewrmckenzie.com. The build moves `public/backgrounds/video` aside and the script puts it back when it exits. If you run the Vercel style build by hand, run `VERCEL_BACKGROUND_BUILD=0 node scripts/stage-background-videos.mjs` afterward and never stage deletions under `public/backgrounds/video`.

Site checks run against `npm start` on the local build: crawl from the home page and the sitemap, zero internal links to redirects or 404s, zero noindex URLs in the sitemap, the robots policy, cacheable public HTML, complete Open Graph tags, title and description lengths, and mobile Lighthouse on /, /about, /work and /recipes. Lighthouse cannot measure INP without real input, so record Total Blocking Time next to LCP and CLS.

Review screenshots come from a local production build, never from a Vercel preview, at 382x618, 669x902, 951x620, 390x844 and 1440x900 in light and dark.

## Background that still applies

The gate signs and registers each login separately for 30 days. Readers check the live KV grant and its signed deadline. Signing out at /gate retires that login. The optional guest account is off in production. The Life and Nutrition apps are for the owner cookie only.
