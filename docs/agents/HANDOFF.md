# Handoff

## December 28, 2026. Contact and card contrast

Production matches `e400ed0` from [PR 64](https://github.com/atthewm/matthewrmckenzie.com/pull/64). The Contact app opens Schedule without the WebKit frame error. The release passed all four anonymous phone and desktop checks, 41 public sitemap pages, the access checks and 16 recipe print cases. The calendar was displayed without making a booking. Roll back that fix only by reverting PR 64 through a reviewed PR.

This branch contains two visual changes pending owner review. `eb867a9` darkens the three Contact form hints in light mode. `f61a944` makes the .vcf suffix inherit the Save contact button text color. No destination, handling, content or layout change. The second SHA passed the full Node 22 checks and all 669 tests. The private gallery compares both themes at 382, 669, 951, 390 and 1440 pixels. Approval is required before merging.

1. Keep the contrast changes separate from the shipped browser fix. Give the owner the local before and after gallery. No screenshots or analytics data belong in the repository.
2. After approval, recheck main and the reviewed diff. Repeat the gate and local screenshots if the application changes. Confirm the production alias, three placeholder colors on /?open=contact and the .vcf label at rest and in keyboard focus on /card. Do not submit a form, book or download a card in automated checks.
3. Roll back only the visual PR if needed. Keep the [measurement plan](baseline-nov-29.md), [public navigation handoff](https://github.com/atthewm/matthewrmckenzie.com/blob/936a688/docs/agents/HANDOFF.md) and all prior release boundaries in place. The public application has no commercial offer added by this work.
