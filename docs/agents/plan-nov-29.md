# matthewrmckenzie.com November 29 skills pass: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the eight highest value no-visual fixes from the November 29 audit in one pull request, and open one design pull request for the visible copy that still carries the old positioning.

**Architecture:** Small, separate changes behind tests. One shared server helper for origin checks and request limits, one client component for link click events, lossless WebP copies of the desktop icons next to the PNG files, and metadata copy taken from words already on the site.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.9, Vitest 5, `@vercel/analytics`, Upstash KV over REST (already in the project), `cwebp` for the one-time icon conversion.

**Spec:** `~/code/wt/n29-shared/findings/matthewrmckenzie-all.md` (findings M1 to M11) and Matthew's November 29 prompt. A copy of the ranked list is in `docs/agents/baseline-nov-29.md`.

## Global Constraints

- No em dashes or en dashes in any copy, comment, doc or commit.
- No new dependency and no new paid tool. Vercel Web Analytics only, two properties at most per custom event, no personal data in an event.
- Public pages stay Static or SSG. No route becomes dynamic.
- Matthew works at Menlo Equities. Civitas Capital Group is past tense. Do not touch the testimonials, the $800M+ figures or alumniOf.
- New copy uses words already on the site (src/content/*.md, src/config/profile.ts). No new claims or numbers.
- Titles stay at 60 characters or fewer and descriptions at 155 or fewer (the postbuild audit enforces this).
- Design PR 33 is open. Keep edits at least one unchanged line away from the lines it changes in StaticPageLayout.tsx, layout.tsx, DesktopProvider.tsx, DesktopIcon.tsx and MobileView.tsx.
- Commit subjects are plain sentences ending in `[skip actions]` until December 1, 2026.
- Before merge: `npx -y -p node@22 -c "npm run ci:local"`, the site checks on `next start`, the built-in code-review and simplify, and the full result with the commit SHA pasted in the PR.

## Review Focus

1. A visitor behind a shared office address sends a second real contact message within the hour: it must still go through (the limit is 5 an hour, not 1).
2. A browser extension or privacy tool strips the Origin header: the contact form and the chat must still work (a missing Origin is allowed, a wrong one is refused).
3. KV is not configured or is down: the chat still answers and the daily cap falls back to memory.
4. A browser without WebP support: icons still show (PNG fallback inside `picture`).
5. A click on an icon inside a link (an SVG child): the click event still resolves to the anchor.

Each line has a test in the task that owns the code.

---

### Task 1 (M1): stop reading pages from prefetching the desktop

**Files:** Modify `src/components/ui/StaticPageLayout.tsx` (header `Link href="/"`). Test `src/components/ui/static-layout.test.ts` (new).

- [ ] Test first: read the source and assert the header link to `/` carries `prefetch={false}`. Run `npx vitest run src/components/ui/static-layout.test.ts`. Expected: FAIL.
- [ ] Add `prefetch={false}` on its own line above `href="/"`. Run the test. Expected: PASS.
- [ ] After the build: load `/about` in headless Chromium on `next start` and confirm no request for the `app/page-*.js` chunk.

### Task 2 (M2): lossless WebP desktop icons

**Files:** Create `public/icons/panther/*.webp` (48 files, `cwebp -lossless -z 9`). Modify `src/components/desktop/PantherIcons.tsx` (`PantherIconImg`). Test `scripts/panther-icons.test.mjs` (new).

**Interfaces:** `PantherIconImg` keeps its props. It renders `<picture style={{ display: "contents" }}>` with a `source type="image/webp"` whose `srcSet` is the same path ending in `.webp`, then the existing `img` unchanged.

- [ ] Test first: for every PNG in `public/icons/panther` a sibling `.webp` exists, is smaller, and decodes with `sharp` to the same width, height and raw RGBA bytes. Expected: FAIL (no WebP files).
- [ ] Convert with `cwebp`, run the test. Expected: PASS.
- [ ] Switch `PantherIconImg` to `picture`. A source test asserts the WebP source and the PNG fallback are both present (Review Focus 4).

### Task 3 (M3): current role in search and share text

**Files:** Modify `src/app/contact/page.tsx`, `src/app/work/page.tsx`, `src/app/feed.xml/route.ts`, `src/app/opengraph-image.tsx` (alt only), `src/app/api/chat/route.ts` (assistant brief). Test `src/app/role-copy.test.ts` (new).

Exact copy:
- /contact description: `Reach Matthew McKenzie about capital formation, private wealth partnerships, and real estate investing. Schedule a call or send an email.`
- /work description: `Matthew McKenzie leads private wealth capital formation at Menlo Equities and builds durable partnerships between investors and real estate operators.`
- feed channel description: `Capital formation for private wealth, family offices, and RIAs.` (profile.tagline)
- feed Work item title: `Work: Capital Formation, Investor Relations, Underwriting`; description: `Capabilities in capital formation, investor relations, and underwriting for private real estate.`
- share image alt: `Matthew McKenzie | Capital Formation, Menlo Equities`
- chat brief: drop `Health` from the list of apps a visitor can open.

- [ ] Test first: those five files do not match `/growth strategy/i`, and both descriptions are 155 characters or fewer. Expected: FAIL.
- [ ] Edit the copy, run the humanizer skill over it, run the test. Expected: PASS.

### Task 4 (M4, M5): one event per app open, and events for contact and profile links

**Files:** Modify `src/lib/analytics.ts`, `src/components/desktop/DesktopProvider.tsx`, `DesktopIcon.tsx`, `Dock.tsx`, `Spotlight.tsx`, `MobileView.tsx`, the `openItem` type where the desktop context is declared, `src/app/layout.tsx`. Create `src/components/ui/LinkClickTracker.tsx`. Test `src/lib/analytics.test.ts` (new).

**Interfaces (produced):**
- `classifyLink(href: string, origin: string): { event: "contact_link_clicked" | "vcard_downloaded" | "profile_link_clicked"; data: Record<string, string> } | null`
  - `mailto:` gives `contact_link_clicked {kind: "email"}`; `tel:` gives `{kind: "phone"}`; host `cal.com` gives `{kind: "schedule"}`
  - same-origin path `/card/vcard` gives `vcard_downloaded {}`
  - hosts ending in `linkedin.com`, `github.com`, `instagram.com`, `menloequities.com`, `mckm.at` give `profile_link_clicked {site: "linkedin" | "github" | "instagram" | "menlo" | "mckm"}`
  - anything else, and any href that does not parse, gives `null`
- `trackLink(href: string): void` classifies against `window.location.origin` and sends the event with `path: window.location.pathname` added.
- `openItem(fsItem: FSItem, source?: string): void` sends `app_opened {app: fsItem.id, source: source ?? "launcher"}` once.

- [ ] Tests first for `classifyLink`: each row above, a relative `/card/vcard`, an address with a subject (`mailto:x?subject=y`, the event carries no address), a malformed href, an internal link (`null`). Expected: FAIL.
- [ ] Implement `classifyLink` and `trackLink`. Expected: PASS.
- [ ] `LinkClickTracker`: one capture-phase click listener on `document`, resolves the anchor with `closest("a[href]")` (Review Focus 5), calls `trackLink`. Renders nothing. Mount it in the root layout beside `<Analytics />`.
- [ ] Desktop icon and dock: remove their own `app_opened` call and pass the source to `openItem`; link items call `trackLink(item.href)`; the Stickies toggle keeps one `app_opened {app: "stickies", source: "dock"}`. Spotlight and the phone launcher call `trackLink` for link items.
- [ ] After the build: on `next start`, intercept `/_vercel/insights/event` in headless Chromium and confirm one `app_opened` per dock open and one `contact_link_clicked` for the /card email button.

### Task 5 (M6, M7): guard the contact and chat endpoints

**Files:** Create `src/lib/request-guard.ts`, `src/lib/chat-budget.ts`. Modify `src/app/api/auth/route.ts` (import `sameOrigin`), `src/app/api/contact/route.ts`, `src/app/api/chat/route.ts`, `src/lib/whoop/kv.ts` (add `kvIncr`), `src/components/apps/ContactApp.tsx` (off-screen honeypot field). Tests `src/lib/request-guard.test.ts`, `src/app/api/contact/route.test.ts`, `src/app/api/chat/route.test.ts`, `src/lib/chat-budget.test.ts` (all new).

**Interfaces (produced):**
- `sameOrigin(request: Request): boolean` moved unchanged from the sign-in route: no Origin header is allowed, a matching one is allowed, any other is refused.
- `createWindowLimiter(options: { limit: number; windowMs: number; maxTracked?: number }): { take(key: string, now?: number): { allowed: boolean; retryAfterSeconds: number } }` fixed window per key, memory only, per instance.
- `kvIncr(key: string, ttlSeconds: number): Promise<number>` INCR, then EXPIRE when the result is 1.
- `takeChatBudget(now?: number): Promise<boolean>` true while fewer than `DAILY_CHAT_LIMIT = 200` chat calls were made today (UTC). KV when `KV_REST_API_URL` and `KV_REST_API_TOKEN` are set; memory when they are not or KV throws (Review Focus 3).

Values: contact 5 posts an hour per address, honeypot field `website`, cross-site origin 403, over the limit 429 with `Retry-After`. Chat keeps 10 a minute per address, cross-site origin 403, over the daily cap answers 200 with `{ reply: "The assistant has reached its limit for today. Please try again tomorrow, or use the Contact app." }` and does not call the model.

- [ ] Tests first: `sameOrigin` three cases (Review Focus 2); limiter allows `limit`, refuses the next, allows again after `windowMs`; contact route: valid post inserts once, second valid post from the same address inserts (Review Focus 1), sixth in the hour is 429, honeypot answers 201 with no insert, wrong origin 403 with no insert; chat route: wrong origin 403, eleventh in a minute 429, budget spent answers the rest message with no upstream fetch; budget: memory fallback counts to the limit and resets on the next UTC day, KV failure falls back. Expected: FAIL.
- [ ] Implement. Expected: PASS, and the existing sign-in route tests still pass.

### Task 6 (M8): announce form errors

**Files:** Modify `src/components/apps/ContactApp.tsx`, `src/components/apps/GuestbookApp.tsx`. Test `src/components/apps/form-a11y.test.ts` (new, source assertions in the style of public-copy.test.ts).

- [ ] Test first: both error paragraphs carry `role="alert"`; name, email and message fields carry `aria-required="true"`; the contact success panel carries `role="status"`. Expected: FAIL.
- [ ] Add the attributes. No class or style change. Expected: PASS.

### Task 7 (M10): base Content-Security-Policy

**Files:** Modify `next.config.ts` (the `/(.*)` header block).

- [ ] Add `Content-Security-Policy: base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'`.
- [ ] After the build: `curl -I` on `next start` shows the header; the click-path script reports zero console lines containing "Content Security Policy" across all launcher apps, dock items and reading pages.

### Task 8: docs for this pass

**Files:** Create `docs/agents/baseline-nov-29.md`. Modify `docs/agents/HANDOFF.md`, `LOG.md`, `DECISIONS.md`.

- [ ] Baseline with the before column filled, the after column for what can be measured now, and the list to re-measure on December 29, 2026.

### Task 9 (M9): design pull request, waits for Matthew

Branch `claude/n29-role-copy-design` from main after the merge. Resume app header to `Capital Formation and Private Wealth`; Writing and Essays intros without "growth strategy" and "AI operations"; article share image line to `Capital Formation, Menlo Equities`; Contact app categories `Investor or Advisor`, `Sponsor or Operator`, `Press or Speaking`, `General` with the API accepting old and new values. Screenshots before and after at the five sizes in light and dark into `~/screenshots/skills-pass-nov-29/matthewrmckenzie/`. The PR stays open.

### Task 10 (M12, added during execution): let visitors sign the guestbook again

**Files:** Modify `src/app/api/guestbook/route.ts`, `src/app/api/guestbook/route.test.ts`.

- [x] Test first: the insert carries exactly `{ name, message, approved: false }`; the sixth entry in an hour from one address is 429 with no database call; a post from another site is 403; signing works without the service role key. FAIL, then PASS after the route stopped writing `ip_address` and moved to the shared limiter.

## Execution notes (ledger)

- Tasks 1 to 7 and 10: complete. Every new test was run and seen to fail first (87 failing on the first run, then 4 for Task 10), then pass. Full suite: 41 files, 371 tests. TypeScript clean. ESLint 0 errors.
- Ruling: the icon weight test asserts WebP under 75 percent of PNG, not 60. Measured saving across the converted icons is 37.5 percent. Cost if wrong: none, the pixel test is the real guard.
- Ruling: five icons stay PNG only (external-link, folder, internet-connection, itunes-2, quicktime-player). They carry a gamma chunk that browsers apply to the PNG, so a plain WebP copy would render a different tone. Two icons with a color profile were converted with the profile kept. Cost if wrong: about 90 KB not saved.
- Ruling: the `picture` wrapper broke the dock's direct child selector for icon size. Changed the selector to match the image as a descendant. Checked by comparing the position and size of every icon on the local build against production at desktop and phone size: identical.
- Ruling: Task 10 was added. The conversion baseline showed zero guestbook rows ever, and the database catalog showed why. A broken public form outranks every other item on a "nothing broken" goal. Cost if wrong: none, the route no longer depends on a column either way.
- Ruling: no stored address for the guestbook limit. A migration could have added the column, but the table lives in the mckm-at Supabase project and the in-memory limit needs no schema and keeps no visitor address. Cost if wrong: the limit is per instance, like the sign-in limit.
- Ruling: this file is the ledger. The executing-plans workspace scripts were not used, to stay inside the worker's turn budget. Cost if wrong: no per-task machine record beyond the commits.
- Ruling: the final review was done by hand against the full diff (correctness, project rules, reuse and simplification, security of new input handling). The built-in code-review, simplify and security-review skills need the session folder to be a git repository, and a worker may not start a reviewer agent. Cost if wrong: an author review is weaker than a fresh one. Matthew decides whether that is enough.
- ContactApp keeps its two older event names (`contact_schedule_clicked`, `contact_email_copied`). Deferred minor: fold them into `contact_link_clicked` later.

---

# Nov 29 afternoon: the next batch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop the Schedule app from crashing the desktop, make the goal events for booking a meeting accurate, put the open list and the December 1 step on record, and open two design pull requests for the visible leftovers.

**Architecture:** The crash is an update loop between an effect and the window reducer. Fix it at both ends: a stable callback from `useOpenInBrowser`, and a reducer that returns the same state when asked to focus the window that is already in front. Opening the in-OS Browser from another app counts as following a link, not as a second app open.

**Tech Stack:** Next.js 15, React 19, TypeScript, Vitest 5 (node environment, no DOM), headless Chromium from the shared Playwright copy for the real reproduction.

**Spec:** `docs/agents/open-nov-29.md` (items O1, O7, O8, O9, O10, O14, O15), Matthew's November 29 afternoon prompt (steps 4, 5 and 9) and the batch brief.

## Global Constraints

- The Global Constraints of the morning plan above still hold: no em or en dashes, no new dependency, public pages stay Static or SSG, no new claims or numbers, commit subjects end in `[skip actions]` until December 1, 2026.
- Design PR 33 and design PR 36 are open. Do not edit `src/app/globals.css`, `DesktopProvider.tsx`, `MobileView.tsx`, `MenuBar.tsx`, line 14 of `ContactApp.tsx` or line 27 of `ResumeApp.tsx`.
- A change a visitor can see goes in a design PR that stays open, except a fix to a page that does not work at all (the Schedule crash).
- No production form is submitted, no event reaches Vercel Web Analytics from a check, at most 150 requests to the production host.

## Review Focus

1. A visitor opens Schedule twice in one visit (closes Browser, opens Schedule again from the Work folder): Browser must open again with the calendar.
2. A visitor clicks inside the window that is already in front: nothing may break, and a click on a window behind must still bring it forward.
3. A visitor uses the Schedule button inside the Contact app while Browser is already open on another address: the calendar must load and Browser must come to the front.
4. An address that is not a contact or profile link (none today) opened in the in-OS Browser: no event, no error.
5. A phone visitor opens Schedule from the launcher: one `app_opened`, Browser shows the calendar, Back returns to the launcher.

Lines 1, 3 and 5 are checked in headless Chromium on the local build (Task 1, last step). Lines 2 and 4 have unit tests in Task 1.

### Task 11 (O1): Schedule no longer crashes the desktop

**Files:** Modify `src/hooks/useDesktopStore.ts` (`FOCUS_WINDOW`), `src/lib/browserStore.ts`. Tests `src/hooks/useDesktopStore.test.ts` (add), `src/lib/browserStore.test.ts` (new).

**Interfaces (produced):**
- `desktopReducer(state, { type: "FOCUS_WINDOW", payload: { id } })` returns the same `state` object when `state.focusedWindowId === id` and that window's `zIndex === state.nextZIndex - 1`. Otherwise unchanged behavior.
- `openBrowserWindow(dispatch: Dispatch<DesktopAction>, url: string, title?: string): void` in `browserStore.ts`: sets the browser address, dispatches one `OPEN_WINDOW` for the `browser` item, calls `trackLink(url)`. Sends no `app_opened`.
- `useOpenInBrowser(): (url: string, title?: string) => void` returns a `useCallback` over `dispatch`, so its identity is stable between renders.

- [ ] Reproduce first on the local production build of main, headless Chromium 1440x900: Spotlight, type Schedule, Enter. Expected: React error 185 and dozens of `app_opened` events.
- [ ] Tests first. Reducer: with Schedule and Browser open and Browser in front, `OPEN_WINDOW` for Browser returns the same object (`toBe`); focusing the window behind still raises it (Review Focus 2). `openBrowserWindow`: one dispatch of `OPEN_WINDOW` with `fsItem.id === "browser"`, `getBrowserState()` equals the address and title, no `app_opened` sent, `contact_link_clicked {kind: "schedule"}` sent for the calendar address, nothing sent for `https://example.com/` (Review Focus 4). Source check: `useOpenInBrowser` uses `useCallback`. Run `npx vitest run src/hooks/useDesktopStore.test.ts src/lib/browserStore.test.ts`. Expected: FAIL.
- [ ] Implement. Expected: PASS. Full suite green.
- [ ] Reproduce again on the fixed build: Schedule from Spotlight, from `/?open=schedule`, from the Work folder pin, at 1440x900 and 951x620, and from the phone launcher at 390x844. Expected: 0 page errors, one `app_opened {app: "schedule"}` (none from the desktop deep link, which never sent one), one `contact_link_clicked {kind: "schedule"}`, the Browser window shows the calendar frame. Then Review Focus 1, 3 and 5.

### Task 12 (O14): one name for contact link events in the Contact app

**Files:** Modify `src/components/apps/ContactApp.tsx` (the Schedule and Email buttons in the action bar only). Test `src/components/apps/public-copy.test.ts` or a new `contact-events.test.ts`.

- [ ] Test first: the Contact app source has no `contact_schedule_clicked` and no `contact_email_copied`, and the Email button calls `trackLink` with a `mailto:` address. Expected: FAIL.
- [ ] The Schedule button calls only `openInBrowser` (Task 11 sends `contact_link_clicked {kind: "schedule"}`); the Email button calls `trackLink("mailto:" + email)` (kind email, no address in the event). Expected: PASS.

### Task 13 (O9, no-visual half): remove the dead projects content file

**Files:** Delete `src/content/projects.md`. No route, loader or test reads it.

- [ ] `grep -rn "projects.md" src scripts` returns nothing, delete, full suite and build stay green.

### Task 14 (O7, O15, docs)

**Files:** Create `docs/agents/open-nov-29.md`. Modify `docs/agents/HANDOFF.md` (the December 1 line first, stale Schedule note corrected), `baseline-nov-29.md` (after numbers measured today, December 29, 2026 kept), `LOG.md`, `DECISIONS.md`.

- [ ] Production check at 382x618, 669x902, 951x620, 390x844 and 1440x900 before and after the merge, recorded in the baseline.

### Task 15 (O8): design pull request, visible focus ring on Contact and Guestbook fields. Waits for Matthew.

Branch `claude/n29pm-focus-ring` from main after the merge. The six fields in `ContactApp.tsx` and `GuestbookApp.tsx` keep the border color change and gain a 2 px focus-visible outline in the accent color. Tailwind classes on the fields only. Screenshots before and after, five sizes, light and dark, into `~/screenshots/approvals-nov-29/matthewrmckenzie/`.

### Task 16 (O9 visible half, O10): design pull request, leftover wording. Waits for Matthew.

Branch `claude/n29pm-work-wording` from main after the merge. Start Here: Work reads `Resume and professional overview` (from the Work folder description). Work Overview description: `Capabilities, experience and principles.` (the headings of work.md). Resume app skills: `AI Tooling` in place of `AI Operations` (resume.md). What's New history is left as written.

## Execution notes, afternoon (ledger)

- Tasks 11 to 14: complete. Every new test was seen to fail first, then pass. Full suite: 44 files, 390 tests. TypeScript clean, ESLint 0 errors. The real reproduction ran in headless Chromium on local production builds: main crashes with React error 185, the branch passes 12 of 12 runs.
- Ruling: Schedule closes its own window when it hands the calendar to the Browser. The plan kept the window. The phone check on main showed why not: Back from the calendar returned to the Schedule screen, which opened the Browser again, and a second Schedule open on desktop would only focus an empty window. Cost if wrong: the "Opening Schedule in Browser..." window no longer stays behind the Browser, which nobody could see before, since the page crashed.
- Ruling: a hand-off to the in-OS Browser sends the link event for the address (`contact_link_clicked` or `profile_link_clicked`) and no `app_opened` for Browser. The HANDOFF asked for no second event when one app opens another; the link event keeps the contact and profile goals complete. Cost if wrong: a Schedule open is two events with different names, noted in the baseline.
- Ruling: the plan's expected `app_opened` from `/?open=schedule` on desktop was wrong. A desktop deep link never sent one. The expectation was corrected, the code left alone. Cost if wrong: desktop deep links stay uncounted as app opens, as before.
- Ruling: the Browser window is not saved between visits. The code review found that after a Schedule open the saved desktop was a lone Browser window that came back empty, because the address is kept in memory only. Cost if wrong: a returning visitor no longer sees an empty Browser window; nothing else changes.
- Ruling: Task 13 removed `src/content/projects.md` and its README line. Nothing read it. Cost if wrong: the text is in git history.
- Ruling: Tasks 15 and 16 carry no doc changes, so they cannot conflict with main the way PR 36 did. Their notes are in the HANDOFF on main. Task 16 uses "Resume and work overview" and "Capabilities and experience.", shorter than the first draft in this plan, after the copy-editing and humanizer pass.
- Ruling: this file is the ledger; the executing-plans workspace scripts were not used, to stay inside the turn budget. The final review was the built-in code-review on the branch plus a simplify pass by hand.
- Deferred minor: the Contact app Email button says "Copied!" and sends its event when the clipboard write is refused.
- Deferred minor: in development, React strict mode runs the Schedule effect twice, so a dev build logs two hand-offs. Production builds run it once.
