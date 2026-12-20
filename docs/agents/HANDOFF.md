# Handoff

## December 20, 2026. Personal apps in the GitHub window

[PR 59](https://github.com/atthewm/matthewrmckenzie.com/pull/59) merged as `198d097`. The production alias reached that commit. Signed-out checks passed on desktop and phone, including search, keyboard return and Recipes. All ten public pages sampled returned 200 with the expected metadata.

This follow-up only revises the existing GitHub window at `/?open=github-projects`. Introduce why Matthew builds apps for himself. Keep the three existing entries in order and without links. Group the filters with the six linked repositories. The professional resume, account profile and other repos are outside this change.

Show Matthew the local production comparison in both appearances at all five sizes. This change needs its own visual approval. The release of PR 59 covers only the previous gallery. Keep the proposals private. Revert the GitHub window change alone through a reviewed PR if needed.

## Public entry release

Matthew authorized the fixes from the December 19 review for release through a reviewed PR. The application changes are based on `ae710c7`. The release PR holds the exact tested SHA, site checks and outcome. [Previous handoff](https://github.com/atthewm/matthewrmckenzie.com/blob/ae710c76f4de35ae3a9fe24af672cc99867ae951/docs/agents/HANDOFF.md) preserves the longer release history. Keep the December 29 measurement reminder in the [baseline](baseline-nov-29.md).

- Preserve the shipped phone navigation, Spotlight keyboard and complete print releases in PRs 56, 57 and 58. Leave PR 15 alone.
- The public entry changes remove a duplicate search result, keep windows inside the workspace, restore focus, retain public phone history and clear safe areas. The reviewed GitHub and Links appearance is isolated in `ea88c0c`. The wider desktop title proposal stays shelved.
- The social previews, recipe structured data and guide links use each page's own data. Profile modification dates match the sitemap and missing pages inherit no positive indexing directive.
- The card and reading pages defer speculative navigation. Only readers that use custom fonts preload them. The music players now advance from the current track and release their timers when closed. WebKit can return to the same place after recipe printing. The recipe copy and print geometry are unchanged.
- The personal app introduction in the GitHub window is a separate copy review. Keep unpublished destinations unlinked. The private feature list does not commit the site to a new section or service.

### Checks

Use Node 22 and `npm run ci:local` in a clean checkout without production credentials. The Ubuntu verify job installs dependencies, checks types and lint, tests, builds and checks video exclusion and the 308 media redirect. The local command restores the originals. The [last baseline job](https://github.com/atthewm/matthewrmckenzie.com/actions/runs/50355399604) took 78 seconds. Allow about two runner minutes per comparable run.

Use a loopback production build for anonymous entry, keyboard, browser Back, link, cache, rendered metadata, print and performance checks. Review the five sizes from AGENTS.md in both themes. Keep browser receipts on the Mac. Native Safari print and real device testing remain distinct from WebKit emulation.

### Rollback

Revert the release merge through a new reviewed PR if required. Keep the earlier shipped changes. Recheck the build, public URLs and production alias. No service configuration rollback is needed.
