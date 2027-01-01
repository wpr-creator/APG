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

## Release checks

Before any authorized GitHub write, verify that the active account is wpr-creator and the destination is wpr-creator/APG. Stop on a mismatch or if either cannot be verified. Confirm the latest main revision before pushing.

## Course entry pages

Start at `index.html`. Use `unit3.html` for the seven lessons. Lesson 3.6 covers privacy. The synthesis is a separate page at `unit3-synthesis.html`. The earlier 1.6 and 2.6 bookmarks keep their historic destinations.

Edit lesson titles, readings, practice links and shortcut order in `data/units/`. Set availability and the current lesson in `site-content.json`. The ordered inputs in `scripts/parts.json` assemble the existing student URLs. Keep each entry in the matching source section.

    node scripts/assemble-course.cjs --write
    node scripts/sync-course-header.cjs --write
    node scripts/build-search-index.js
    node scripts/stamp-course.cjs --write
    node scripts/verify-site.cjs
    npm run preview:build

The Blue Book reads scans through APG Student Services. Units 3–5 use ungraded account checkpoints. The earlier scoring catalog remains separate. Keep all question banks, deployment configuration and student records private.

For an independent slide package, run `node scripts/export-slides.cjs unit-0 lesson-01 OUTPUT` with a new output folder outside the repository. The standalone Unit 1 Lesson 5 export already has its own library.
