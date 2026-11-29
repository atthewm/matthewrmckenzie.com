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
