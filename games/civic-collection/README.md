# Civic Collection preview

The preview is for local development. Its two entry files are kept in the Civic Collection work area outside the Pages checkout.
All five units share one scene. Progress is fictional and resets on reload.

Install dependencies in src and run
`npx esbuild unified/case.js --bundle --minify --format=esm --outfile=../gallery.js`.
The viewer loads assets/exhibit.glb.gz, the gzip-compressed unified Blender export.
Editable art lives under Civic Collection development.
