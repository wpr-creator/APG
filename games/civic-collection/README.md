# Civic Collection browser preview

The direct entry point is /APG/civic-collection-preview.html. Its sample unlocks
come from the preview catalog and reset on reload. This demo uses no student
sign-in, progress service, or score submissions.

The editable 3D artwork lives in APG Site Development / Civic Collection. The
browser combines the three compressed model exports in assets with gallery.js.
To rebuild the browser bundle, install dependencies in src and run
`npx esbuild viewer.js --bundle --minify --format=esm --outfile=../gallery.js`.
The two third-party license files accompany the bundle.

The dedicated Unit 2 case opens at /APG/civic-collection-unit-2.html from the
main gallery. The published model is the exact GLB from the approved stand-alone
demo, served as a separate compressed asset. The production viewer source is in
src/unit-2. After installing the dependencies in src, build from src with
`npx esbuild unit-2/case.js --bundle --minify --format=esm --outfile=../unit-2.js`.
