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
| Reflecting Pool and Rotunda | Their existing root pages, scripts and data. The private Rotunda Scores checkout depends on the current shared engine and curriculum paths. |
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

## Reflecting Pool scoring

The Reflecting Pool restores an unfinished practice on the same device after the
student re-enters the same period and name. Whole-unit and mixed review runs
use up to 20 questions and stay on the device. A single eligible lesson uses
its Core Concepts set. The score collector reads the 20 graded questions per lesson from `pool-practices.json`. The remaining lesson questions in `pool-extended.json` are optional and stay on the device. The legacy combined 1.1–1.2 URL remains available for review.

Treat `exit-ticket-script.gs` as a public template. Compare changes against the live private source and preserve school-specific logic. Release only reviewed changes through the existing deployment. The project owner must authorize the URL Fetch scope for the
server-side question bank. The endpoint responds with `poolScores: true` to
`?type=pool-health` once the new version is active. The first accepted score
creates the **Concept Practice Scores** tab on the existing collector
spreadsheet. The endpoint checks the roster and calculates the score from the
submitted choices. Keep the spreadsheet teacher-only. Students retry an
unconfirmed submission from the result screen or by reopening the same
practice on the same device.

The WebGPU light pass uses the same scene as the WebGL fallback, so the
Memorial entrance and pool camera are available on either graphics path.


## Privacy checks

The local pre-commit hook reads the Git index, including forced additions. It flags private paths, symlinks, school email addresses, common credential formats and some student identifiers. Existing public script templates have explicit paths. The existing encrypted bank is pinned to its reviewed Git blob. Keep new banks and all keys off the public site.

Review media, documents and free text manually for names, grades, keys and other sensitive information. Pattern checks cannot recognize every record or inspect image contents. A match stops the check. Use `git restore --staged -- <path>` to unstage an accidental addition, keep the original in restricted storage and rerun the check. For a previously pushed secret, restrict access and rotate it immediately. Removing a file in a later commit leaves earlier copies in history.

Add standalone tests under `scripts/test-*` and game tests under `games/` using the `.test.cjs` suffix. Use synthetic fixtures only. Run browser and school integration checks separately with an authorized test identity.
