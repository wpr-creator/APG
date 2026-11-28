# Reflecting Pool

Three.js 0.170.0 is vendored unchanged from its npm build. Its MIT license is in THREE-LICENSE.txt. Reflector.js is also from Three.js 0.170.0; only its import path is changed. The scene, journal, and water animation are APG source files. All assets are self-hosted.

Audio: “Park ambiences” by Thimras (2022), https://opengameart.org/content/park-ambiences — CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/. The birds recording was converted from WAV to AAC for browser playback. This is an outdoor park recording, not a recording made at the Washington Reflecting Pool.

To refresh the reviewed question bank after course content changes, run:

    node scripts/build-pool-questions.js
    node scripts/test-pool-questions.js

Units 1–2 reuse concept practice without attached passages, tables, or images. All units reuse glossary definitions; case descriptions use data-required.js and document arguments use foundations-data.js. The game generates answer order and distractors locally, not new instructional claims. Progress saves in localStorage; natural ambience defaults on, starts when browser playback policy permits, and retries on the first trusted gesture; a chosen mute is remembered. The journal works if WebGL is unavailable.

The distant World War II Memorial is modeled as a simplified Rainbow Pool, 56 pillars, and two pavilions. Reference: https://www.nps.gov/articles/ww2memorialguide.htm. The camera looks east along the pool axis from the Lincoln Memorial end; spacing and peripheral landscaping remain stylized.

The page is named The Reflecting Pool. Its scene title is visible during setup and hidden during both selected review and direct lesson practice; mobile layout removes the title space during play. The standalone header links back to the AP Government site, with no Rotunda cross-link.

The earlier photo-based scene used [Carol M. Highsmith’s Lincoln Memorial photograph](https://www.loc.gov/pictures/item/2010630879/) from the Library of Congress, digital image `highsm.04899`.

The seated sculpture is based on [Lincoln Memorial Sketch Model](https://sketchfab.com/3d-models/lincoln-memorial-sketch-model-bcbee3da51a347709f5b53a81bd7f2b9), a scan by **jerryfisher**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). APG reduced the mesh to about 38,000 triangles, removed vertex colors, and applied a cel-shaded stone material. `GLTFLoader.js` and `BufferGeometryUtils.js` are from Three.js 0.170.0 under the bundled MIT license, with imports adjusted for self-hosting.

The in-game central chamber follows the [National Park Service’s published proportions](https://www.nps.gov/linc/learn/historyculture/lincoln-memorial-building-statistics.htm), including the two Ionic colonnades and the statue’s pedestal height. The side chambers and decorative details are simplified.
