# Handoff

## Next step, on or after December 1, 2026

GitHub Actions minutes for the account are used up until December 1, 2026. Checks have run locally since November 25.

1. Confirm in GitHub (Settings, Billing and plans, Actions usage) that the minutes reset.
2. This repo paused no workflow and no schedule, so there is nothing to turn back on. The only workflow is `.github/workflows/verify.yml`, which runs on pull requests and on pushes to main. Commit and merge subjects have carried `[skip actions]` since November 25 so the workflow would not start without minutes. Stop adding `[skip actions]`.
3. Let one real `Verify site` run finish green on main. Either merge the next PR without the tag, or re-run the latest main commit from the Actions tab. Record the run link here.
4. Keep `npm run ci:local` and the rule from Matthew's November 28 prompt: paste the full result and the commit SHA in the PR before every merge. No pasted result, no merge.

## November 29, 2026, skills pass (Claude)

Matthew's November 29 prompt asked for a baseline, audits with one skill per concern, and the top fixes shipped. The scoreboard is `docs/agents/baseline-nov-29.md`. The plan is `docs/agents/plan-nov-29.md`. The site goal for this pass: always current and professional, with accurate role and copy, fast, accessible, nothing broken.

### Shipped in this pass, no visual change

* Reading pages no longer prefetch the 92 KB desktop script (`prefetch={false}` on the header link to `/`).
* 43 of 48 desktop icons ship as lossless WebP with the PNG as fallback. Same pixels, 37.5 percent lighter.
* The /contact and /work descriptions, feed.xml, the share image alt text and the chat assistant brief describe the current role. No "growth strategy" wording in metadata.
* `app_opened` is sent once per open, with `app` and `source`.
* New events: `contact_link_clicked` (kind), `vcard_downloaded`, `profile_link_clicked` (site). Each carries the page path and nothing personal.
* /api/contact: same-site check, honeypot, five messages an hour per address. /api/chat: same-site check, ten messages a minute per address, 200 calls a day for all visitors together.
* Contact and Guestbook forms announce errors and mark required fields.
* The guestbook can be signed again. The route wrote an `ip_address` column the table does not have, so every insert failed. It now writes only real columns and limits signing in memory. Not tested by signing in production. Matthew or the next session can sign once and approve the entry at `/api/guestbook?view=admin` to confirm.
* Base Content-Security-Policy header: `base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'`.

### Open for Matthew

* The role copy design PR, branch `claude/n29-role-copy-design`. It changes visible copy that still carries the old positioning: the Resume app header, the Writing and Essays intros, the article share image line and the Contact app categories. Before and after screenshots are in `~/screenshots/skills-pass-nov-29/index.html` under matthewrmckenzie. Do not merge before Matthew approves.
* [Design PR 33](https://github.com/atthewm/matthewrmckenzie.com/pull/33), branch `claude/n28-design-phone-first`, from November 28. Still open. A trial merge with this pass on November 29 had no conflicts. It also fixes the two things the November 29 audit found and left alone because PR 33 has them: /card contrast (3.08 to 1 on main) and the home page LCP on phones (2.4 s on main, since the launcher paints only after JavaScript).
* [Design PR 23](https://github.com/atthewm/matthewrmckenzie.com/pull/23) is the earlier Codex design and conflicts with main. PR 33 replaces it. Matthew decides whether to close it.
* [PR 15](https://github.com/atthewm/matthewrmckenzie.com/pull/15) stays open. Never merge or close it.

### Things only Matthew can decide

* www.matthewrmckenzie.com does not resolve. The bare domain is the canonical host. Adding a www record is a DNS change, so nothing was done.
* /card/vcard is public and carries the mobile line when `OWNER_MOBILE_E164` is set. That is by design for the conference QR code. Say so if it should sit behind something.
* /contact and the Contact app show a personal mac.com address. /card, the vCard and the JSON-LD show the Menlo Equities address. Which one should /contact show?
* The HSTS header has no includeSubDomains or preload. Browsers remember those for two years, so it is his call.

### Notes for the next session

* Re-measure on December 29, 2026. The list is at the end of `docs/agents/baseline-nov-29.md`.
* When you add a Panther icon PNG, add a lossless WebP copy next to it (`cwebp -lossless -z 9`, plus `-metadata icc` when the PNG has a color profile), or list it in `PNG_ONLY` in `src/components/desktop/PantherIcons.tsx`. `scripts/panther-icons.test.mjs` fails otherwise.
* The chat daily cap is `DAILY_CHAT_LIMIT` in `src/lib/chat-budget.ts`. The count is the KV key `chat:day:YYYY-MM-DD`, kept for two days.
* Contact form messages land in the `contact_submissions` table of the Supabase project and nowhere else. The table has zero rows ever, and no alert is sent when one arrives, since every send stays off. Check the table by hand until Matthew decides how he wants to hear about a message.
* The chat model id in `src/app/api/chat/route.ts` is an older Haiku snapshot. It was not tested in this pass, because a test spends the paid API key.
* Desktop form fields still remove the focus outline and show only a border color change. That is a visual fix for the next design PR.
* The built-in code-review, simplify and security-review skills need the session folder to be a git repository. Start the session in the repo folder, or review the diff by hand and say so in the PR.

## How to check a change

Run `npm run ci:local` on Node 22. It installs from the lockfile, runs TypeScript, lint and the tests, builds the way Vercel does, then checks that the background videos stay out of the deployment and that their old paths redirect to media.matthewrmckenzie.com. The build moves `public/backgrounds/video` aside and the script puts it back when it exits. If you run the Vercel style build by hand, run `VERCEL_BACKGROUND_BUILD=0 node scripts/stage-background-videos.mjs` afterward and never stage deletions under `public/backgrounds/video`.

Site checks run against `npm start` on the local build: crawl from the home page and the sitemap, zero internal links to redirects or 404s, zero noindex URLs in the sitemap, the robots policy, cacheable public HTML, complete Open Graph tags, title and description lengths, and mobile Lighthouse on /, /about, /work and /recipes. Lighthouse cannot measure INP without real input, so record Total Blocking Time next to LCP and CLS.

Review screenshots come from a local production build, never from a Vercel preview, at 382x618, 669x902, 951x620, 390x844 and 1440x900 in light and dark.

## Background that still applies

The gate signs and registers each login separately for 30 days. Readers check the live KV grant and its signed deadline. Signing out at /gate retires that login. The optional guest account is off in production. The Life and Nutrition apps are for the owner cookie only.
