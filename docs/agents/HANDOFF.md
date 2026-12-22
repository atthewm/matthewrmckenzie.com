# Handoff

## December 22, 2026. Recipe publication

The public recipe index now has 28 entries. Keep withdrawn recipes out of the source and download directories. The website builds its recipe pages from Markdown independently of the private library. Leave the remaining family recipes and comparison tool available.

Check the release PR for the tested revision. After deployment, verify the retired page, download and viewer endpoint return 404, and check the index, sitemap, search and adjacent recipe. Restore a withdrawn entry only on a new request. The December 21 changes below remain in place.

## December 21, 2026. Public Movies pagination

The daily Notion sync can succeed while the public Movies response stops at a database page boundary. The candidate reads all pages of the existing public film projection in a stable order and checks the count. An interrupted or inconsistent read returns a temporary error with caching disabled. The scheduled job, data source, access rules and design are unchanged.

Use the pull request for the tested revision and release checks. After a reviewed merge, confirm the production alias and compare the public count with the stored total on both a normal request and a fresh request. Check that only public fields are present. Revert just this change through a reviewed pull request if needed. No database or scheduler rollback is required. Keep the earlier website tools release intact.

## December 21, 2026. Website tools approved for publication

Matthew narrowed the list to this website. Keep the original numbers 61 to 70 for real estate, 81 to 90 for Austin and travel, and 91 to 100 for McKenzie OS. Removing an idea from the private list leaves the published essays, role and resume in place.

The local review branch is `codex/website-only-dec21`, based on `71859a0` from [PR 60](https://github.com/atthewm/matthewrmckenzie.com/pull/60). The last application commit is `1ef30d4`. Matthew authorized the release after the five-size gallery in light and dark. The application tree is unchanged since that review. Use the release PR for the exact tested revision, checks and deployment status. Keep the private guide work separate. No publishing or sharing of new guides.

- On a phone, follow Real estate or Austin and travel below the launcher. On desktop open Start Here. The routes are `/real-estate` and `/travel`. Each has ten tools with stable fragment links. Their inputs, selected photos, worksheets and exports use the browser. Use only fictional examples for QA.
- The GitHub window now has Get Info. Start Here has timed visits and a reading shelf. The public stack lives in the current tab. Reading history is limited to five public links on this device, with controls to pause or clear it. Recipes can be sent to Stickies by drag or by button. Search has conversion and elapsed-time answers. Time Machine includes a tool archive. View has desktop-only quiet and low data controls. Press ? for shortcuts and F6 for the Dock.
- Keep the earlier phone navigation, Spotlight keyboard and complete recipe print fixes in PRs 56 to 58. The public entry fixes from [PR 59](https://github.com/atthewm/matthewrmckenzie.com/pull/59) and the three unlinked personal app entries from PR 60 are already released. The broader desktop title change remains shelved. Leave PR 15 alone.

## Verification

Node 22 and `npm run ci:local` on the application commit passed a fresh dependency install, TypeScript, lint, 655 tests in 72 files, the production-style build, rendered metadata on 42 indexable pages, checks on 81 public files and 92 rendered files, video exclusion and the media redirect. The local source videos were restored. The final phone change defers requests for the card, contact and about pages until navigation. All three phone links passed keyboard entry and Back in both themes. The 20 worksheet links opened their matching tool after reload.

The private review on the Mac contains the 390, 1440, 382, 669 and 951 pixel screenshots, route list, accessibility checks, browser scenarios and print receipts. In WebKit, verify a quick trip from Start Here to Travel and back before the automatic desktop save runs. Check that editing a packing list cancels a pending download. Recheck the two recipe readers with both City Loaf and lamb. The 16 print checks passed in Chromium and WebKit with 12 and 10 steps respectively. Emulation does not replace physical device checks.

## Next queue and rollback

1. Keep photos, guide lists, QA downloads and review assets off GitHub. Recheck homepage paint with matched measurements. The prior simulation and directly throttled measurements differed.
2. Verify the merged commit on the production alias, then recheck the public routes, browser Back, deep links, phone controls, keyboard and print. Keep both public tool routes discoverable.
3. Keep the December 29 measurement reminder in the [baseline](baseline-nov-29.md). Preserve the prior [release history](https://github.com/atthewm/matthewrmckenzie.com/blob/71859a0/docs/agents/HANDOFF.md).

If a rollback is needed, revert only the website tools merge in a reviewed PR and verify the production alias and public entry points. No data or service migration is involved.
