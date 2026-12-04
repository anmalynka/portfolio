# Portfolio replica (placeholder content)

Status: `draft`. Direct run, unreviewed. Evidence type: AI-inferred from measured captures of the reference site.

## Open it
Open `index.html` in a browser. No server and no install needed.
Pages: `index`, `about`, `fun` (Pet projects), `talks`, and 4 pages in `case-study/`.

## Rebuild
`node build.mjs` regenerates all 8 pages. Page content lives in the constants at the top of `build.mjs` (`ME`, `WORK`, `APPS`, `POSTS`, `TALKS`, `WRITINGS`, `PLAY`, `JOURNEY`, `VALUES`, `CASES`).
Layout, tokens and motion: `assets/css/site.css`. Behaviour: `assets/js/site.js`.

## What is placeholder
All text, names, testimonials and images. Images are hatched boxes with a label (`.ph`). Swap them for real files.
Locked case studies (Seismic, Fintech) use one shared passcode, set in `assets/js/site.js`. It is a front-end gate only: the passcode is readable in that file.

## Measured vs inferred
Measured from the reference: layout sizes, spacing, colors, type sizes, nav pill slide, hover scale (+3% on Pet projects cards), scroll-reveal timing.
Inferred (not seen directly): journey pill expand, carousel 5s auto-advance, hero fan-out, assistant chat replies.
Not covered: Lottie and video assets, hover states on hero cards.

## Substitutions
Fonts are Google Fonts stand-ins, stored locally in `assets/fonts/`. The reference's own fonts, copy and photos are not used.

## Checks run
Playwright click-through: 34 checks, all behaviours pass. No console errors. No horizontal overflow at 390px.
The case-study table of contents works. Clicking "Results" stops 161px from the top because the page ends there.

## Changes after first handoff
Nav item "Play" renamed to "Pet projects". Removed: footer "On repeat" block, header "Say Hello" button, assistant chat widget.
Home hero cards now use the second reference's style: 5 tall tilted cards with bold geometric patterns (colors: pink, purple, cyan, green, orange, yellow). Each card is a link.
Extra accent colors (red, pink, mint) added at the end of `site.css`.

## Real content (added 2026-12-04)
Name, role and the project list now come from the user's own portfolio site (crawled once, read-only). Text and images are copied as they were published.
- `projects.json`: the 9 projects (title, thumbnail, sections, images). `build.mjs` reads it.
- `assets/img/<key>/`: `thumb.png` plus the figures for each case study (copied locally, because the source image links expire).
- 7 projects have a case-study page. 2 (telecommuting, landing collection) show only a thumbnail: the source pages say "This website is not available".
- Still placeholder: hero text, About, Talks, Pet projects, email address (`hello@example.com`), footer note.
- The earlier e2e checks for the 4 placeholder case studies and the chat widget no longer apply.
