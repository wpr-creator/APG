# Civic Collection browser preview

The direct entry point is /APG/civic-collection-preview.html. Its sample unlocks
come from the preview catalog and reset on reload. This demo uses no student
sign-in, progress service, or score submissions.

The editable 3D artwork lives in APG Site Development / Civic Collection. The
browser combines the three compressed model exports in assets with gallery.js.
To rebuild the browser bundle, install dependencies in src and run
`npx esbuild viewer.js --bundle --minify --format=esm --outfile=../gallery.js`.
The two third-party license files accompany the bundle.
