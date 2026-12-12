# APG winter preview

The pilot covers Lesson 2.5, Federalist No. 78, Marbury v. Madison, Review, and Reflecting Pool.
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
and validates the initial HTML for all five routes. The pilot branch builds
in GitHub Actions. GitHub Pages continues publishing from main.
