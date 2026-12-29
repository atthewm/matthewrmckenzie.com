# Handoff

## December 28, 2026. Contact and Schedule

The public baseline is `936a688`. On the phone, opening Schedule from Contact triggered a WebKit error because the Browser app tried to inspect the calendar document. The booking frame still appeared. The nonvisual patch checks the target origin first. It preserves the local blank-page fallback, sandbox, destinations and event names.

Application revision `695384a` passed Node 22 local release checks, 669 tests, the production build and the metadata audit on 41 indexable pages. The local production site passed the Contact to Schedule path in WebKit at 390 and Chrome at 1440, in light and dark. No message or booking was submitted. See the release PR for the exact tested SHA and full checks.

1. After a reviewed merge, match the production alias to the merge commit. Test the anonymous Contact app, Schedule, app Back on the phone and closing the Browser on desktop. Confirm one scheduling intent per action with analytics intercepted.
2. Keep the earlier recipe withdrawal, Movies, tools and public entry fixes. Use the [prior release notes](https://github.com/atthewm/matthewrmckenzie.com/blob/936a688/docs/agents/HANDOFF.md) and [measurement plan](baseline-nov-29.md). Keep private reviews and measurements outside the repository.
3. If this change needs rollback, revert its merge through a reviewed PR, then test the prior path on production. No data, dependency or service change is involved.
