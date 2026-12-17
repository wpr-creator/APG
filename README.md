# Mr. Rogers — AP United States Government & Politics

Student site: `https://wpr-creator.github.io/APG/`

## Repository map

| Area | Start here |
| --- | --- |
| Student pages, course state and navigation | [Architecture and route guide](docs/ARCHITECTURE.md) |
| Lesson templates and pilot | [Templates](planning/templates/) and [winter preview](planning/overhaul/) |
| Interactive activities | [Games](games/) and [assets](assets/) |
| School service examples | [Integration templates](integrations/). Keep deployment sources and data in the school systems. |
| Checks and generators | [Scripts](scripts/) and [validation workflow](.github/workflows/validate-site.yml) |

Everything tracked here can be public, including drafts, unlinked pages and files under faculty. Keep student records, assessment keys, private banks, local work and recovery copies outside this checkout.

## Current experience

APG uses the same student-facing shell as the GOV course:

- Home
- Agenda
- Units
- Foundations
- Glossary
- Skill Builders

The visual and interaction system comes from GOV, while the curriculum, required documents, Supreme Court cases, vocabulary, exam weights, and resource links are AP Government content.

Unit 0 · First Bell is shared across the courses. Keep its five lesson titles, questions, descriptions, tasks, and sequence identical. Course-specific Classroom information may differ.

## Daily teacher workflow

1. Open the site.
2. Type `dev` while focus is outside a form field.
3. Use the private editor to update the current unit, unit locks, agenda, upcoming work, exit question, and resource links.
4. Preview the changes.
5. Publish the generated `site-content.json` update to the APG repository.

Set `currentUnit` and `currentLesson` in `site-content.json` when the class moves on. The homepage card reads both settings. The shared header uses the current course unit on every page. Lesson breadcrumbs still link to the lesson’s own unit. Lesson titles come from `course-data.js`, and Notes, Slides, and practice shortcuts come from `lesson-shortcuts.json`.

Publish only through authenticated Git. Never save publishing credentials in the site.

## Maintainer handoff

For work across devices, start with **APG RES: WEBSITE HANDOFF** in the school Drive under **~APG → RES**. Check the history and working tree in the relevant checkout before editing. The Drive handoff records verified deployments, decisions, and next actions. GitHub records source changes.

## Unit 2 Concept Practice

My Progress in the Reflecting Pool counts confirmed saves on the current browser for the selected period and student. The teacher spreadsheet remains the record across devices. A guest or recall attempt does not count.

The 2.4 and 2.5 Core Concept Practice banks are in `pool-practices.json`. Deploy the matching `recordPoolScore` mapping in the Apps Script collector before assigning either as scored work. Verify a confirmed save for each set.

## Main content files

- `index.html` — GOV-style APG application shell
- `styles.css` — shared visual system and responsive layouts
- `app.js` — routing, rendering, teacher editor, agenda, and interactive tools
- `course-data.js` — Unit 0, AP Units 1–5, lesson maps, resources, and starter glossary terms
- `glossary-data.js` — Full AP Government glossary library
- `foundations-data.js` — foundational documents, amendments, debates, and skill builders
- `site-content.json` — current unit, locks, agenda, upcoming work, and resource availability
- `us-politics-events.json` — complete 366-day source-linked U.S. political-history calendar

The existing standalone unit, document, case, review, and practice files remain in the repository so their established URLs and AP content continue to work.

Start with the [repository map](docs/ARCHITECTURE.md#where-changes-belong)
to find the right files for a change. Draft layouts live in
`planning/templates/`. Beat the Bench, Room for Discretion, and the Red Tape
implementation are grouped by game under `games/`.

## Course settings

- Google Classroom: `https://classroom.google.com/` (join code: `wxe36xms`)
- Initial current unit: `gov-0`
- Initial release: Unit 0 open; AP Units 1–5 locked

Dates, rosters, and assignments may remain preseason placeholders until school starts.

## Validation

Use Node 24. On a fresh clone check for existing hooks first. If no hooks are configured, enable the reviewed privacy hook once per clone with `git config --local core.hooksPath .githooks`. Keep existing custom hooks and integrate the check into them if needed.

Stage only intended paths. Review `git diff --cached`, then run these checks from the repository root.

```sh
node scripts/verify-site.cjs
npm ci --ignore-scripts && npm run preview:build
```

The first command checks indexed paths and text for privacy risks, validates pages and generated catalogs, then runs the standalone site and game tests. Use a clean tree for release checks. The site tests read working files. The preview build uses tracked paths.

[Validation](.github/workflows/validate-site.yml) runs on pull requests, main and codex branch pushes, and manual runs. CI runs after upload. It cannot keep a private file out of Git history or block a separate Pages deployment by itself.

## Publishing

Start from clean, current main. Use a codex/ branch. Review the staged changes and checks before updating main. Verify the Pages deployment and affected live routes afterward.

## Course entry pages

The active course starts at `index.html`, with `units.html`, `unit2.html`, `lesson-2-1.html`, and `lesson-2-2.html` as the approved editorial layouts. `course-tools.html` retains the interactive glossary, foundations, voter guide, exit-ticket form, and other existing activities. `entry-router.js` preserves old index hash bookmarks and lesson query links. Historical design-preview URLs redirect to their canonical pages. `unit2-reference.html` preserves the older standalone Unit 2 reference.

Use `course-data.js` for lesson titles and resource records, and `site-content.json` for availability, resource URL overrides, and the current unit and lesson. Keep lesson pages focused on finding materials. Essential questions must be copied exactly from the teacher’s guided notes; do not invent lesson explanations or scope. The current shared header uses the Capitol mark and includes the current lesson and Exit Ticket.

All course pages load `course-header.js` and `course-header.css`. Exported slide decks keep their presentation layout. `exit-ticket.html` leads to the existing form in `course-tools.html`; `exit-ticket.css` changes its layout without changing its question, field IDs, or submission logic.

Exit tickets are course-wide and change independently of lessons. Keep access in the shared header and homepage; do not put exit-ticket cards, questions, or links within individual lesson content.

Unit 1 uses `unit1.html` and `lesson-1-1.html` through `lesson-1-5.html` for student navigation. Its former overview is preserved at `unit1-reference.html`, including original section anchors. The canonical lesson names come from `course-data.js`; lesson pages preserve existing notes/slides URLs and do not infer essential questions. Exit tickets remain course-wide.

## Course search and visual polish

Use SEARCH in the shared header or press `/` outside a form field. Arrow keys
move through results, Enter opens a result, and Escape closes the palette. Search
covers lesson pages, their notes/slides/practice and other resource cards, case
guides, document readers, and glossary terms. It loads
its index on demand and does not store queries or student progress.

After changing lesson titles, resource cards, course data, reader titles, or glossary data, run
`node scripts/build-search-index.js`. CI checks index freshness and destinations
with `node scripts/build-search-index.js --check`. Shared search code lives in
`course-search.js`; styling is in `course-header.css`. `editorial-polish.css`
contains the editorial artwork layouts and motion, with reduced-motion support.

## Reader presentation and page transitions

All 30 case/document readers load `reader-editorial.css` after their existing
styles. Keep source passages and teaching annotations in their existing HTML;
the shared layer supplies title, passage, annotation, navigation, and mobile
presentation. Gold highlights retain their meaning on annotated documents.

`course-typography.css` is imported by the shared header stylesheet. It balances
headings and provides a brief native cross-document fade in supporting browsers.
Reduced-motion preferences disable the fade and smooth scrolling. Other browsers
continue to use normal links; no navigation interception or new dependency is used.

## Resource cards and wayfinding

`resource-navigation.js`, loaded by the shared header, adds breadcrumbs to units,
lessons, and readers, and section shortcuts to the eight canonical lesson pages.
Lesson resource cards show their actual destination type and tab behavior.
Destination labels follow resource URL overrides and availability changes;
unavailable cards retain their release controls. External lesson resources open
in a new tab; internal resources stay in the same tab. Styling lives in
`resource-navigation.css`. This enhancement does not save student preferences.

The unit lesson list summarizes resource types and marks the current lesson
using `site-content.json`. The shared header also preserves canonical Lesson 2.3
links for current-lesson and contextual return navigation.

## Search, fonts, images, and print finishing

Search categories can narrow results or browse a category. `search-engine.js`
supports SCOTUS (cases), POTUS (president), BOR (Bill of Rights), Fed + a number,
and conservative one-edit/transposed-letter title matching. Matching text is
highlighted with DOM-created marks. Search code and the index load on demand;
queries are not stored. Run `node scripts/test-site-search.js` for regression checks.

`course-fonts.css` serves the existing Newsreader, Public Sans, and IBM Plex Mono
families as WOFF2 files from `assets/fonts/`, with `font-display:swap`. Original
licenses and source details are included there. Main site styles no longer request
these families from Google Fonts; exported slide decks retain their own styling.

`course-finish.css` coordinates older reference-page styling, search filters, and
unit accents. `reader-editorial.css` adds small decorative document/case engravings
on wide screens. All 30 readers load `reader-print.css` last for print layout;
source sections remain visible, navigation is hidden, and a canonical page URL
is included in the printed output by `resource-navigation.js`.
Readers without an existing contents menu also get links to their section headings
when at least three sections are present, including the ten amendments reader.
Generated anchors avoid collisions and keep existing anchors intact.

Search material results follow the current unit releases, resource releases, scheduled
unlocks, and URL overrides in `site-content.json` when the palette opens. The Materials
filter narrows to lesson resources. Reader rows reserve a second column only when an
annotation is present; unannotated passages keep their full reading width.

The header search uses the same text-control treatment as the navigation.
Exit Ticket is emphasized only when `site-content.json` has a nonblank
`exitQuestion`; drafts do not open a ticket. Otherwise the header shows a quiet
closed status while retaining the link to the course-wide ticket page.

Unit 2 opens the current canonical lesson directly when it is the active unit.
Use `unit2.html?overview=1` for the lesson overview; the current lesson appears
first there, and lesson breadcrumbs/footer links preserve access to that list.

## Shared student check-in pilot

The shared header and Reflecting Pool support a single browser session with the
school score collector. The collector keeps the existing score sheet and
best-score logic. Optional review and guest practice still run independently.
The pilot appears only when the collector advertises support.

1. Confirm the private AP Gov Aeries Grade Export workbook's Student ID Map
   matches the score collector's Rosters tab. Set `APG_CHECK_IN_ROSTER_ID`
   to that private workbook's ID in the collector’s Script Properties.
2. Compare the public template with the current private collector. Preserve all private additions when applying a reviewed change. Set
   `APG_STUDENT_CHECK_IN_SECRET` to a randomly generated secret of at least
   40 characters. This secret stays server-side and signs the browser session.
   Students enter their school student number.
3. Set `APG_STUDENT_CHECK_IN_ENABLED` to `true` for the pilot. Test on a Chromebook
   using an approved test account. Start with a direct Concept Practice link,
   confirm a scored attempt under the same existing student row, and open
   another lesson in a second tab. Verify guest mode and sign-out.
4. Set `APG_REQUIRE_POOL_SESSION` to `true` after the pilot is verified. To back out, disable that property before disabling the pilot.
   Other activity integrations continue to use their existing check-ins.

The roster, student numbers and script properties belong only in the
restricted school workbook and Apps Script project.

### Game checkpoints

The shared account saves assigned Core Concept Practice checkpoints by lesson,
Rotunda daily climbs, Beat the Bench matches, Harrison Quick Recall, Room for
Discretion, Red Tape and 260 Days at Work. The school collector keeps checkpoints on the owner-only
Aeries workbook’s Game Progress tab. The browser also keeps the signed-in
student’s current checkpoint locally when a connection drops. Rotunda still
uses its separate leaderboard and verifies classroom completions through
the collector. Game checkpoints do not create grades.

Guest runs do not sync to the workbook. A sign-in inside an already-open
standalone game offers a link to reload into the signed-in run, so the existing
guest run is not reattributed. Review links to third-party websites, including
GerryMander, have their own storage.

### Lesson and synthesis layouts

Start future lessons from `planning/templates/lesson.html.template` and synthesis pages from the corresponding unit template. Keep `lesson-links.css` and the green SVGs in `assets/lesson-icons.svg`. Use thin dividers, natural height and an icon above each title. Replace each disabled draft slot with a verified resource link and its course resource ID, or omit it. Remove unused sections. Copy the exact essential question from the notes. Add Review Games only when the unit has its own games. Recall belongs only in the shared Review menu and Review page.

Run `node scripts/preview-lesson-layouts.js` to rebuild the local Unit 3–5 examples from the draft unit outlines. Open `index.html` in the sibling folder named after your checkout with the suffix `-lesson-previews`. These examples are disposable and excluded from Git. Keep the unit locks and public routes unchanged until release. Run `node scripts/test-course-entry.js` before publication.

### Achievement completion records

Keep the same activity ID when revising a game, question bank, page title or URL.
The school collector stores the first signed-in finish per account and ID in
Activity Completions in the private check-in workbook. Never clear it on replay.
Core practice and Rotunda use their existing submission handlers. Other finishes
are client reports for achievements only. A Harrison deck counts after every card
has been answered. FRQ rubrics and guest play are excluded. New activities need
a stable ID in the collector and a finish event at the actual end.
Test with `node scripts/test-first-finish.cjs` and `node scripts/test-pool-scores.js`.

### Private collectible evidence

The school collector keeps the Achievement Progress tab in the same private
workbook as Activity Completions. One row per account keeps earned IDs and
compact evidence. No public gallery, score change or FRQ tracking. Exploration
flags report deliberate actions such as opening a check or its reasoning. They
do not certify reading or mastery. Guest work is excluded. Never recycle a key.
Existing Activity Completions are consulted on first use. Do not infer historical
match wins, climb dates or improvement from a current checkpoint.

* Rotunda attendance uses verified unique school dates. Perfect attendance means
  all scheduled climbs in a school week. Regular requires two days in each of
  four consecutive eligible weeks. Weeks with fewer than two climbs are skipped.
  The later visit on the original browser requests a closed-day result using
  the original client ID, checked against a private keyed digest. Only a matched
  result counts for rank one, the 480-point Summit, or five improvements over
  earlier personal bests. Clearing browser storage can lose a pending lookup.
* A comeback means five more points than the first tracked Core score at equal
  length. Returning Scholar counts later-day repeats in three different lessons.
  Extended awards use only available banks. Prompt mastery combines correct
  Harrison responses across unit and lesson decks.
* Match awards use standard ten-card verdicts, with one persistent ID per match.
  The collector retains up to 500 distinct match results. A clocked-out shift
  records its agency. Explorer awards use unique explicit interactions, including
  all three exchange pairs in one triangle and all five actors in each of three
  networks. The reading awards use the nine required texts and fourteen cases.
* Update the inventory with `node scripts/build-milestone-rules.cjs` when changing
  the calendar, prompts, lesson banks or resource keys. Check with `--check`,
  `node scripts/test-milestone-client.cjs` and `node scripts/test-pool-scores.js`.
  Release the updated collector at the existing URL before deploying client changes.
