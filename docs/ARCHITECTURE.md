# APG site architecture

APG is a dependency-free static site published from the repository's `main`
branch with GitHub Pages. There is no build step: the files in the repository
are the files students receive.

## Where changes belong

| Change | Start here |
| --- | --- |
| Homepage and shared navigation | `index.html`, `course-home.*`, `course-header.*`, `course-data.js` |
| Unit and lesson presentation | Published root HTML routes, `editorial-base.css`, and the shared styles linked from that page |
| Lesson titles and resource links | `course-data.js` and the relevant lesson HTML, with runtime overrides in `site-content.json` and shortcut mappings in `lesson-shortcuts.json` |
| Daily agenda, availability, and active lesson | `site-content.json` |
| Documents and cases | `docs/` and `cases/` |
| Interactive games | `games/<game>/` for game-specific code, with established public launch routes at the root and shared asset collections under `assets/` |
| Concept Practice and Rotunda | Keep the existing `reflecting-pool.html` and `rotunda.html` routes. See the [service map](#apg-student-services). The private Rotunda Scores checkout depends on the current shared engine and curriculum paths. |
| Draft unit and synthesis layouts | `planning/templates/`. Treat relative links as relative to the final published route. |
| Search, checks and generators | `scripts/`. Regenerate `search-index.json` with `node scripts/build-search-index.js` when changing indexed content. |
| School Apps Script integrations | `integrations/` and the existing integration entry points. Private credentials and student records belong in school-managed systems. |

The student homepage starts at `index.html`. `entry-router.js` preserves older
bookmarks. `course-tools.html` hosts existing interactive tools. Before changing
a shared stylesheet or module, check which HTML pages link to it. Preserve
established student URLs and use the same shared navigation and design layers
when revising multiple lesson pages.

## Standalone curriculum pages

The root `unit*.html`, document, assignment, and tool pages remain supported
student routes. Edit `scripts/course-header.cjs` for shared links and run
`node scripts/sync-course-header.cjs --write` to render them into the HTML.
The winter preview uses the same renderer. The validation runner rejects stale
menus. `course-header.js` adds settings-dependent unit and ticket links, search,
and account controls. Legacy slide embeds and the Unit 3 preview use its fallback.
Keep those pages independent of the published unit list.

Load `course-data.js` before dependent scripts. `window.loadCourseSettings()`
shares one fresh settings request per document and retries on the next call
after a failure. Keep teacher overrides on a copy of the returned object.
`course-header.css` imports the shared resource navigation styles.

The ungraded Six Ideals review is adapted from wpr-creator/GOV at
`35568cbddc49730aca630a64c59d250ef7d92641`. Its original progress is
browser-local. It does not submit a grade.

Long standalone readings and Supreme Court case pages use the optional
`reading-progress.js` / `reading-progress.css` pair for a slim scroll indicator.
The script only activates on document and case layouts, and the visual is
decorative rather than a screen-reader announcement.

The full Supreme Court case pages live under `cases/`. Same-named case files at
the repository root are compatibility redirects retained for old bookmarks.
Do not add independent content to the root redirect files.

## Typography roles

Use the shared variables in `course-type-scale.css` for new or revised components.
Choose the role by what the text does. Keep semantic heading levels in the HTML.

| Role | Typeface | Size variable |
| --- | --- | --- |
| Page title | Newsreader | `--type-size-display` or the established page hero scale |
| Section heading | Newsreader | `--type-size-section` |
| Card or linked resource title | Newsreader | `--type-size-card` |
| Subheading within a section | Newsreader | `--type-size-subheading` |
| Introductory copy or essential question | Public Sans | `--type-size-deck` |
| Body copy, glossary definitions, table text | Public Sans | `--type-size-body` |
| Captions and supporting text | Public Sans | `--type-size-caption` |
| Section labels and metadata | IBM Plex Mono | `--type-size-label` |
| Form controls and field labels | Public Sans | `--type-size-control` and `--type-size-control-label` |
| Original source passages | Georgia | `--type-size-source` |

The games can use their own type for artwork, titles, and scores. Course
navigation and student sign-in use the site type system.

## Legacy application files

Files including `index-app.js`, `data-core.js`, `data-content.js`,
`data-extra.js`, `data-skills.js`, `styles-base.css`, `styles-pages.css`, and
`styles-skills.css` support preserved standalone pages and earlier tools. They
are not the implementation of the current `index.html` shell. Confirm which
HTML page loads a legacy file before modifying or removing it.

The JavaScript data files remain loaded by `ap-tools.html`, and the legacy
stylesheets remain shared by the unit, document, case, agenda, extension, and
presidential-library pages. They cannot be removed without first migrating
those supported routes. A future retirement should migrate one page family at
a time, update its references, run validation, and verify the published URLs
before deleting shared files.

Likewise, `content.json` supports older standalone experiences;
`site-content.json` is the current shell's editable course-state file.

## Teacher publishing

Preview changes in the teacher editor, export the course settings, and
review the diff locally. Use authenticated Git for publication and keep
credentials out of the browser editor. For code changes, pull
the latest `main`, validate locally, commit and push the scoped change to
`main`, then verify the GitHub Pages deployment and live result.

The deployed Apps Script project no longer contains `weeklyArchive`. If an old
time-based trigger still refers to that function, delete that stale trigger in
Apps Script. Do not restore the old function: it moved and cleared rows from
the former period-wide response tabs, while the current collector creates
separate tabs for each ticket and period.

## Validation

Run [the full checks](../README.md#validation) before publishing. The shared runner includes `node scripts/validate-site.js`. GitHub
Actions runs the same validator for every pull request and every push to
`main`. The validator checks JavaScript and JSON syntax, local references,
required shell content, compatibility redirects, calendar integrity, basic
HTML accessibility, duplicate IDs, macOS metadata, and large-image budgets.

<a id="reflecting-pool-scoring"></a>

## APG Student Services

Use one school Apps Script project and its existing web app URL. The folder,
project and administration shortcut share a descriptive name. Keep file IDs,
deployment URLs, activity keys and bookmarked paths stable when labels change.

| Responsibility | Private project file |
| --- | --- |
| Shared configuration and web requests | `Code.gs` handles `doGet` and `doPost` |
| Student check-in, roster matching and sign-out | `Sessions.gs` |
| Exit tickets, duplicate receipts and classroom submissions | `Submissions.gs` |
| Rotunda completions, legacy Core scores and item evidence | `Scoring.gs` |
| Checkpoints, first finishes, milestones and award claims | `Progress.gs` |
| Scheduled assessment sync | `Unit2.gs` |
| Reflection reward | `Winter.gs` |
| Private Concept Practice index and scans | `BookReader.gs` |

The school identity service and Rotunda leaderboard have separate deployments.
Keep their existing connections. Keep the student ID map aligned with the
roster and restrict the workbooks to the existing audience.

### Concept Practice access

Keep [Concept Practice](../reflecting-pool.html) and its older lesson links.
The Blue Book reader reuses a valid student session or asks for check-in.
The site can recognize a school account when available. The student number
is the fallback. A number alone cannot verify who entered it.

The reader checks access on the server for the index and each scan. If the
embedded teacher check fails, use the teacher sign-in window. Teacher access
is read-only. A missing or expired session must leave the reader locked.
Keep guest play in games that support it.

The reader keeps marks per account and merges supported Unit 1 and 2
checkpoints with the last known revision. Preserve earlier completion receipts.
Choosing an answer on a scan creates no grade. The older score handler checks
the roster and scores eligible Core sets against the matching lesson bank.
It retains the best accepted score in Concept Practice Scores.

### Release checks

1. Compare the saved school project with the deployed version. Record the
   current version and URL for rollback. `exit-ticket-script.gs` is a public
   template only. Never replace private source with it.
2. Use fictional accounts to test check-in, sign-out, rejected requests, retry,
   progress conflicts, prior credit and teacher access. Run
   `node scripts/verify-site.cjs` and `node scripts/check-pool-browser.cjs`.
   The public test suite alone cannot verify the private deployment.
3. Update the existing web deployment. Preserve its audience, execution
   identity and script properties. The five-minute sync runs saved Head
   independently of the web version. Check it after saving.
4. Check `student-check-in-health`, `activity-finish-health`, `pool-health`
   and `rotunda-completion-health` through the existing endpoint. Confirm
   anonymous index and scan requests return no content from the bank.
   Test current and bookmarked routes in a fresh browser and after sign-out.
5. For a regression, select the last verified version on the same deployment.
   Restore saved source separately if a scheduled task is affected. Preserve
   records and keep the reader private throughout recovery.

### Game checkpoints

The shared account saves checkpoints for supported Concept Practice lessons,
Rotunda daily climbs, Beat the Bench matches, Harrison Quick Recall, Room for
Discretion, Red Tape and 260 Days at Work. The service stores them in the private
Game Progress tab. The browser also keeps the signed-in
student’s current checkpoint locally when a connection drops. Rotunda still
uses its separate leaderboard and verifies classroom completions through
Student Services. Game checkpoints do not create grades.

Guest runs do not sync to the workbook. Signing in during a guest game offers
a reload into the signed-in run. Earlier guest work stays with the guest. Review links to third-party websites, including
GerryMander, have their own storage.

### Achievement completion records

Keep the same activity ID when revising a game, question bank, page title or URL.
Student Services stores the first signed-in finish per account and ID in
Activity Completions in the private check-in workbook. Never clear it on replay.
Legacy Core scores and Rotunda completions use their existing handlers. Other finishes
are client reports for achievements only. A Harrison deck counts after every card
has been answered. FRQ rubrics and guest play are excluded. New activities need
a stable ID in Student Services and a finish event at the actual end.
Test with `node scripts/test-first-finish.cjs` and `node scripts/test-pool-scores.js`.

### Private collectible evidence

Student Services keeps the Achievement Progress tab in the same private
workbook as Activity Completions. One row per account keeps earned IDs and
compact evidence. Keep evidence private and separate from grades. Exploration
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
  Release the updated service at the existing URL before deploying client changes.

## Privacy checks

The local pre-commit hook reads the Git index, including forced additions. It flags private paths, symlinks, school email addresses, common credential formats and some student identifiers. Existing public script templates have explicit paths. The existing encrypted bank is pinned to its reviewed Git blob. Keep new banks and all keys off the public site.

Review media, documents and free text manually for names, grades, keys and other sensitive information. Pattern checks cannot recognize every record or inspect image contents. A match stops the check. Use `git restore --staged -- <path>` to unstage an accidental addition, keep the original in restricted storage and rerun the check. For a previously pushed secret, restrict access and rotate it immediately. Removing a file in a later commit leaves earlier copies in history.

Add standalone tests under `scripts/test-*` and game tests under `games/` using the `.test.cjs` suffix. Use synthetic fixtures only. Run browser and school integration checks separately with an authorized test identity.
