# APG winter preview

The preview covers all five Unit 2 lessons, Unit 2 Synthesis, all case and document readers, Review, and Reflecting Pool.
The existing page files own the teaching copy. `pilot.11ty.js` generates the
course header and breadcrumbs in the delivered HTML and removes the old reader
navigation. Native Resources and Review menus work while JavaScript loads.
Search, student check-in, and course availability remain enhancements.

On either laptop with Node 24:

```sh
npm ci
npm run preview:serve
```

Open http://127.0.0.1:8849/APG/lesson-2-5.html. The preview serves the original
student paths beneath `/APG/`. The preview server binds to localhost and blocks
external requests from scripts, forms, and frames so it cannot submit student
work to production. External links still open their normal destinations.
Use guest Concept Practice during preview. Start at
http://127.0.0.1:8849/APG/review.html and choose your assigned lesson in
Reflecting Pool. Existing Classroom links still open the same lesson and default
to Core Concept Practice. Extended and mixed review remain available separately.

`npm run preview:build` writes a fresh static copy to a temporary directory
and validates the initial HTML for all pilot routes. The pilot branch builds
in GitHub Actions. GitHub Pages continues publishing from main.

The six Unit 2 lesson HTML files also carry the generated shell in their
tracked source for the existing GitHub Pages branch deployment. After changing
the shared layout, run `node scripts/build-winter-preview.mjs --write-unit-2`
and commit the six updated lesson files with the generator change. The case and document readers also carry the generated shell. Run
`node scripts/build-winter-preview.mjs --write-readers` after changing the shell
or lesson assignments. Lesson return links come from the published lesson pages.
Other preview-only shells are generated locally.

Lesson display titles, resource destinations and homepage shortcut order are
maintained in `course-data.js`. Run `node scripts/build-search-index.js` after
editing the catalog. It generates search, homepage shortcuts and the Reflecting
Pool lesson directory, and checks that lesson card links agree with the catalog.
Keep day-to-day release settings and link overrides in `site-content.json`.
Question banks are separate from the lesson directory.
