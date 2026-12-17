# Rotunda artwork

`apotheosis.webp` is the Architect of the Capitol's photograph of Constantino Brumidi's 1865 fresco, *The Apotheosis of Washington*. Downloaded November 19, 2026 from the official AOC article:
https://www.aoc.gov/explore-capitol-campus/art/apotheosis-washington

Image URL:
https://www.aoc.gov/sites/default/files/styles/alternative_xl/public/2025-01/20210715_084321_SG-2000w-The-Apotheosis-Washington.jpg.webp?h=84071268&itok=Yhs8YEg3

The architecture, decorative wall illustrations, and floor pattern are original procedural artwork. The room is a stylized setting rather than an architectural survey. No images or code were taken from Krillion. The original release used the course’s existing Three.js dependency; the pixel edition renders directly in Canvas 2D.

The November 19 pixel edition uses original Canvas 2D artwork and nearest-neighbor scaling. The canopy photograph is palette-reduced at runtime to fit that artwork. Pixelify Sans is self-hosted under the SIL Open Font License in `pixelify-OFL.txt`; source: https://github.com/google/fonts/tree/main/ofl/pixelifysans .

The class-competition edition uses a course-owned weekday prompt pool. `rotunda-curriculum.json` controls the current lesson list and AP-topic cutoff. Each `rotunda-data.json` question has lesson/topic tags and a source; `scripts/audits/rotunda-notes.json` records the eight notes revisions reviewed. To add a lesson, author sourced categories in `rotunda-trivia-categories.json` and run `node scripts/build-rotunda-bank.js`. Current letter categories use presidents and states; `rotunda-category-selection.json` selects the covered-course categories and optional glossary letters. Keep the competition ID stable so students cannot gain a second attempt. Use a new revision and future effective date, preserving the prior bank/configuration, so already-started daily sets do not change in place. Synchronize the score-service source with `node scripts/sync-apg.mjs` from the adjacent `apg-rotunda-scores` checkout, test/deploy that service, then publish APG. Rotunda and the all-five-unit Reflecting Pool have separate banks and game state.

The cinematic edition gives each scored answer a 2.8–4.8 second camera ascent before the result card appears. Rank crossings use the shared score thresholds; reduced-motion mode and Skip ascent settle immediately. Sound defaults on and unlocks on the first trusted click or keypress; an explicit mute is remembered. `rotunda-audio.js` mixes original arcade cues with the short public-domain raptor recording credited in `audio-credit.json`. Each ascent triggers one cry; the sound toggle stops it immediately. No Krillion art, audio, or source code is included. The final score remains server-controlled.

The arcade pass keeps one full-width pixel-art world for prompts, ascent, and results. The title screen shows the timer and rarity rule, without lesson/topic coverage. Unrecognized nonblank guesses return `retry: true` from the score service without saving a response or extending the deadline; a correct answer, blank pass, or expired deadline ends the prompt. Explanations stay behind Other answers and the end recap.

The rendering refinement uses elapsed-time easing for the eagle and camera, with a 60 fps frame budget that falls back to 30 under sustained draw cost and retries 60 after recovery. Rear stonework, wall details, near pilasters, and motes have separate parallax rates. The motion checkbox follows the device preference until explicitly changed; a saved choice then controls both CSS and canvas effects. The leaderboard returns the completed player's round breakdown in the same snapshot as its total; all result fields refresh together, retaining open recap entries.

The detailed edition replaces the enlarged low-resolution viewport with display-resolution Canvas 2D (up to 2× device-pixel density). A cached 1800×4200 architectural illustration supplies fine wall details; the automatic ascent reveals a coffered ceiling and a 900×540 palette-adjusted fresco. The recognizable bald eagle has animated wings and carries a rolled-paper delivery. Manual pan/zoom controls and listeners are removed. The readable opening panel has one context-sensitive Start/Continue/View Results action. Results include a 0–700 height marker and interactive seven-round ascent bars; explanations remain collapsed. Existing daily identifiers and server attempts are preserved.

The November 20 trivia revision has 68 categories and 499 answer groups, each with at least three distinct correct answers. Seven shared weekday rounds progress through two baseline, three intermediate, and two advanced categories; the last uses a glossary letter. Presidents, rights, and broad government knowledge accompany AP concepts. No state/geography quizzes. Each answer has a baseline rarity (20–100 points), blended with observed frequencies using 20 prior players. Canonical names and aliases identify the same answer; ambiguous presidential surnames require a full-name choice. Typing a recognized variant offers its full canonical name without revealing untyped answers. The archived bank and previous curriculum preserve November 19 and older sessions.

The teacher-requested November 19 easier replacement deliberately uses a fresh competition ID so devices that already played can test the new seven-category set. `dailyOverrides` fixes that day’s seven broad prompts. The score service resolves retired sessions against the archive and retains all existing rows; it never deletes student attempts. Routine future content edits should keep this new competition ID stable.

The HD-2D polish keeps the artwork original and code drawn: fine facade pixels, recessed windows, dome ribs, baked shafts of warm light, and sharp room layers under soft interface glass. `rotunda-rank-art.js` draws score-based copper, silver, and gold insignia; the 700-point summit adds a gavel, scroll, and radial light with ceremonial banners. The daily leader receives a gold crest. Reduced motion freezes decorative movement. Result charts live inside Round details. Rotunda has no links to the separate Reflecting Pool game.

The current scenery is drawn by hand in Canvas on a fixed 320-pixel grid: stepped Capitol architecture, restrained clouds and trees, an interior ascent, and a coffered dome with a small symbolic pixel fresco. A limited stone, blue, and gold palette and nearest-neighbor scaling keep edges deliberate. The original release used only code-drawn scenery; the current canopy uses the credited AOC image already stored in this directory. The compact results ledge keeps the dome visible, with round details expandable below. Gameplay, scoring, sound controls, and reduced-motion support are retained.

November 20 full-bank rarity audit: all 126 active categories and 968 answer entries were reviewed. Equally familiar answers can tie; increasing list position is never a scoring rule. `scripts/audits/rotunda-rarity-changes-20261120.json` records the changed source ratings and `rotunda-rarity-review.json` holds the rationale for every category. The competition namespace and answer IDs remain stable.

The revised climb uses warmer sandstone, fluted Doric pilasters, broad history paintings, carved wreath panels, a monochrome history frieze below the window drum, and coffer rings around the oculus. Geometry remains a stylized panorama, not an architectural survey. Reference: https://www.aoc.gov/explore-capitol-campus/buildings-grounds/capitol-building/rotunda . The existing credited AOC image of the Apotheosis is cropped to the canopy and reduced to a 32-color, 256-pixel texture at runtime. It is no longer just a symbolic sprite fresco. Scoring/ranks remain linear; a separate monotonic camera curve reveals the ceiling progressively from 40 to 320 points, then moves closer through 700. Portrait framing limits the canopy height to preserve its proportions. Image-load failure retains the drawn fallback.

Do not publish roster-derived autocomplete data.

Teacher-authorized November 20 named-board reset: the Worker performs one atomic, date-and-scope-limited deletion of completed current-board sessions and their answers, guarded by the persistent `rotunda_board_resets` marker `2026-11-20-first-name-board`. It preserves unfinished sessions, other scopes, and earlier days. The marker prevents repeats across requests and Worker restarts. Curriculum metadata tells the client to discard pre-reset completed-game state while retaining the separately stored first name. New sessions carry the reset ID. No public reset endpoint is exposed.

### West Front welcome scene

The welcome scene uses an Architect of the Capitol photograph of the Capitol’s West Front, public domain in the United States. The Wikimedia Commons copy was straightened by Crisco 1492. The game samples it on a 460-pixel grid and applies the scene palette at runtime. The original hand-drawn exterior remains the image-load fallback.

Source: https://commons.wikimedia.org/wiki/File:United_States_Capitol_-_west_front_tilt_correct.jpg

The climb uses a public-domain Architect of the Capitol interior photograph, reduced to the same pixel palette. The camera moves from its paintings and floor toward the frieze and windows, then blends into the existing fresco view. The illustrated interior remains available as the image-load fallback.

Source: https://commons.wikimedia.org/wiki/File:Flickr_-_USCapitol_-_Capitol_Rotunda.jpg

The upward view also uses a public-domain Architect of the Capitol photograph. The game uses the same pixel palette for both interior photographs and blends the view upward during the climb.

Dome source: https://commons.wikimedia.org/wiki/File:U.S._Capitol_Rotunda_(30453239555).jpg
