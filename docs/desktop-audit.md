# McKenzie OS design and interaction audit

December 12, 2026. Local review on `codex/panther-time-machine`, based on `a34cccd`. No production change.

## What to try

Open Time Machine from the Dock, the phone launcher, the desktop context menu, File > Open, Spotlight or `/?open=time-machine`. Select 2007 and switch to Leopard. Return through the same app and choose 2003. The preview changes before the desktop does. Choosing the current era closes the preview. Time Machine changes the site's appearance. It does not back up or restore files.

Panther remains the default. I chose Leopard as the second era because [Apple introduced Time Machine in Mac OS X 10.5](https://www.apple.com/ie/newsroom/2007/10/16Apple-to-Ship-Mac-OS-X-Leopard-on-October-26/). A single setting, `mmck-era`, lives in browser storage independently of Graphite, wallpaper choice, desktop windows and sticky notes. A custom background takes precedence in either era. The phone and reduced-motion modes use still wallpaper. Reduced motion also skips the flight between eras.

## Findings and changes

| Area | Observed before | Change and verification |
| --- | --- | --- |
| Phone | Notes extended beyond the right edge. The backpack obscured content. | Two columns on phones, section labels and controls outside the moving canvas. Checked opening, backing out, pinch, fit and zoom. |
| Boards | Decorative fasteners competed with headings. Some accessible names differed from the visible labels. | Color-coded sticky cards retain their groups, links, saved coordinates, keyboard moves, pan, drag, tidy, zoom, fit and downloads. Verified keyboard and drag downloads to the backpack. |
| Desktop | The default was a static gradient. The phone and desktop looked unrelated. | A silent 15-second Aqua loop, era-specific wallpaper, matching app icons, metal window controls, menus and Dock. A draggable shortcut opens the existing Business Card. The original ambient videos and settings remain available. |
| Menus | File > Open ran to pixel 795 on a 620-pixel screen. Keyboard focus could disappear. Escape also closed the window under a context menu. | Bounded and scrollable menus. Tested the final item with the keyboard, focus return and Escape over About. |
| Stickies | Repeating New Sticky Note could just show existing notes. | Each request creates an editable note. Existing notes retain their text, size, color and position. Verified adding, hiding and reopening, including across an era switch. |
| Access | Automated checks flagged target size, label mismatches and contrast. | Enlarged controls, aligned accessible names and increased contrast, including the Spotlight hint. Keyboard and touch paths were exercised separately. |
| Startup | The first redesign rendered the phone profile twice. | Reused the profile while React starts up. The simulated phone performance score went from 80 to 93. Largest contentful paint went from 5.4 to 3.2 seconds. |

The reading pages, routes, personal copy, owner checks, server integrations and submission handlers are unchanged. The existing public contact links and the reading fallback without JavaScript were checked. External messages, OAuth, calendar bookings, live media services and authenticated writes were excluded.

## Evidence

- The local production build passed on Node 22. The release script ran with the matching dependency tree shared from an existing checkout, skipping its clean install. TypeScript passed. ESLint reported no errors and two existing hook warnings in YouTubeWinampPlayer and ZunePlayer about `initPlayer`. The build also noted an old Browserslist database. No dependency or lockfile changes.
- All 500 tests in 54 files passed. Metadata passed on 40 indexable pages. Public build checks covered 74 static and 88 rendered files. The production video redirect check passed and the local video directory was restored.
- Playwright ran 38 checks per era in Chromium. Both runs passed with no outstanding warnings. The checks included all 40 sitemap routes, public app visibility, deep links, menu navigation, desktop icon moves and reload, window controls, Spotlight, Exposé, Graphite, cards, notes and downloads.
- Chromium and WebKit completed all 10 round trips across the five sizes, including reload and reduced-motion cases. On desktop, About retained its bounds and a typed note retained its content. A concurrent run sampled an icon before image decoding finished. The repeat waited for loaded images and passed. Separate checks passed for right-click, Spotlight, File > Open, the existing Beach wallpaper with local media, video failure and the in-app motion setting.
- The gallery contains 68 baseline captures and 180 current captures. All 248 images decoded at their expected widths and the walkthrough played. The five production-build viewports were 390 × 844, 382 × 618, 669 × 902, 951 × 620 and 1440 × 900, in light and dark. Home, Work, Recipes, Health, Media, About and Time Machine were checked at every size. Desktop checks added the context menu, Stickies, Spotlight, File > Open and Exposé. The extra menu/search screens and the new Time Machine view have current captures only.
- For all 180 current states, axe-core reported zero violations under the configured WCAG A and AA tags. No broken visible images, page overflow or off-screen controls were detected in the measured Dock, board controls, shortcuts and Time Machine. These checks do not establish full accessibility conformance. Test with assistive technology and physical devices before claiming that.
- The frontend design consistency script raised 41 failures and 9 warnings. One failure is the local analytics endpoint below. Six shader findings refer to bundled JavaScript. The rest assume a scrolling sales page with a hero, a call to action, full-height sections, prescribed typography and a footer. The desktop deliberately uses a menu bar, windows, icons and a Dock. The phone retains its profile and app launcher. Both expose the name as a heading. I kept this structure to meet the brief.

### Lighthouse 12.8.2

| Local home | Performance | Accessibility | Best practices | SEO | Largest contentful paint | Layout shift | Blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Simulated phone | 93 | 100 | 96 | 100 | 3.2 s | 0 | 20 ms |
| Desktop | 98 | 100 | 96 | 100 | 0.6 s | 0 | 0 ms |

These are single lab runs. The phone measurement preceded the final Spotlight hint adjustment. The phone paint time is above the 2.5-second target. The host provides `/_vercel/insights/script.js`, so a local Next server returned 404 for that script. The resulting console errors affected Best Practices. Analytics remains enabled. On the 382 × 618 display, fitting every Work or Health note makes secondary text small. Pinch or use + to read it at a larger scale.

## Asset provenance and publication

The direct Google query returned an interstitial. I used the [GUIs archive](https://guis.org/macos/icons/#applications-time-machine) to identify artwork from its 10.5 column. The [2007 Time Machine app icon](https://guis.org/icons/macos/applications/time-machine/105@3x.png) was checked against the neighboring releases. Both desktops use that icon as the entry point. The pack includes 47 transparent lossless WebP assets. [Source mapping](leopard-icons.json) records the individual URLs. Some artwork spans releases and carries an earlier filename. [Chess](https://guis.org/icons/macos/applications/chess/102@3x.png) uses the design shared with Panther.

The Panther loop is an original rendering of moving Aqua curves with a matching fallback frame. The Leopard Aurora still is a web-sized derivative from [512 Pixels](https://512pixels.net/projects/default-mac-wallpapers-in-5k/).

**Before public release**, confirm the rights for the icons and Aurora image or replace them with cleared artwork. The archive provides historical references. I found no public-use permission with the files. [Apple's third-party guidelines](https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html) address use of its icons on websites. No purchase, public upload, PR, merge or deployment was made.
