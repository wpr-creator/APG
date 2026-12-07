# Red Tape

Formerly Bill to Regulation / Law to Regulation. The URL and activity ID stay unchanged.

The standalone office-board game for APG Lesson 2.4. Public entry: ../../bill-to-regulation.html . Main source is in this folder; art and audio are in assets/. The original four-job office game is the ending Easter egg, not the main experience.

Movement is automatic; a one-time staffing roll varies team capacity. Case records, public input, revised notice, implementation and inspection persist. Verified violations can lead to a fine notice, company response, correction and Treasury payment. Passing companies receive no invented fine.

The law, data and fine schedule are classroom inventions, not current FDA guidance. Fine payments are not agency budget or learning scores. Student text stays in this browser. The separate school check-in receives only the final completion signal through ../../game-completion.js. Its final-success hook runs only after the independent explanations and any required payment are finished.

Run tests from repository root: `node --test games/bill-to-regulation/*.test.cjs`.

Lesson 2.4 and course search send assigned play through the school-only Apps Script period/name check-in. The public URL remains available for untracked practice.

## December 7 wording and process checkpoint

The active story, route effects, docket and generated case file now use plain student language while rendering the lesson's key terms as semantic bold capitals. A raised package comparison follows the same nicotine label / Strawberry flavor / V17 batch-code example through the draft, public picture finding, final rule, company changes and inspection. FDA owns inspection scheduling; the company owns package, store-page and file changes. The ending foregrounds the verified correction and what consumers can see; the fine receipt is secondary. One pending file link never excuses a candy picture when that picture ban applies.

The two independent explanations remain exact saved student text. School sign-in, final-only completion reporting and duplicate protections are unchanged. Their two-finish live school check-in test was completed before this wording pass; this pass does not add student records. Asset versions prevent old cached game models from mixing with the revised display.

Validation: 87 Node tests; site validation; search-index check; course-entry and search regressions. Browser checks covered the saved correction/fine ending, fresh start, staffing, authority terms, record-matching task, copier progression and package comparison. Full branch behavior is model-tested; this pass was not a fresh full browser/audio playthrough. Source in this folder supersedes the older local prototype and December 4 backup ZIP.

## December 7 puzzle-led revision

Weston superseded choice-led play with intentionally fussy, thematic office puzzles. New games use edition 2: seven seeded puzzle families (paper alignment/straightening, scanner dial, stamp drawer, numbered collation, copy mismatches, paper jams and interval confirmations), alongside the existing copier, docket scroll, publication hold, phone, staffing schedule and payment tray. The agency/company route is assigned per run and stated in a short receipt; it no longer presents a menu of policy choices. Package-only drafts later add store pages, so the public-comment return remains clear. The staffing roll and the two independent end explanations remain.

Only bursts of four invalid or blocked inputs within 1.4 seconds request additional interval confirmations; ordinary reading speed is not monitored. At most two such checks per game. Held key repeats do not count as valid confirmations; missed lights recur, progress is saved and hidden/unfocused time does not advance waits. No grade, money or prior work is lost. Existing in-flight saves retain their current task and switch to the new flow at the next desk.

Visuals: self-hosted Anton display lettering (SIL OFL included), Office Mono body type, raised paper tiles, stamped route receipts, existing raster office/stone backgrounds and a new generated metal document-machine panel. Image prompt/tool provenance is assets/office-machine-panel-prompt.json. The game remains grayscale/ivory with earned board colors. No preference-toggle controls were added; system motion preferences are respected.

Validation for this revision: 94 Node tests, including 24 complete puzzle-led seeded journeys, both compliant and corrected/fine outcomes, exact explanations, save restoration, old-save transition and capped rush handling. Browser exercised all seven puzzle families, extra processing and return to unfinished work, both comment rounds, publication stamps, hearing phone, inspection schedule, correction, final explanations, payment and completed ending. This browser run continued an earlier saved game; full fresh runs were model-tested. School completion protocol is unchanged and no live student/test records were written for this revision.

## December 7 clearer wording and package evidence

Weston flagged the staffing-roll instructions and candy-wrapper opening as confusing, then requested images of the product throughout the journey. The opening now explicitly identifies a nicotine vape whose package does not say so clearly. The die sets FDA's available staff, not a congressional team; staff counts and research/inspection consequences are explained in complete sentences. Product codes are compared with company product records rather than unexplained “file links.” Active scene text, route receipts, puzzle directions and generated summaries received the wording pass; exact student answers are untouched.

Three generated package photographs replace the CSS-only box examples: original Candy Cloud/Berry Blast without nicotine identification, clear NICOTINE VAPE/Strawberry/V17 label with candy pictures, and the version without candy pictures. The introduction shows the original. Later examples select the image that matches the proposed/final requirement, preserving the lawful narrower-rule branch. Image prompts and built-in tool provenance: assets/vape-package-art-prompts.json. All assets are in this folder and committed with source.

Validation: all 94 tests and site checks pass; actual opening/staffing and package rendering are checked in the browser before publication. Mechanics, saved progress, exact reflections, lesson-term formatting and school completion protocol are unchanged.

## December 7 full functionality and clear-step check

The active edition-2 screen copy is now centralized in OfficePuzzles.view, so the tested words are the words students see. Each step names the actor, explains what happened, and labels the next action specifically. Receipts state what FDA/Congress/the company decided rather than giving the student a hidden policy-choice instruction. The inspection step explicitly advances to the company deadline. Two independent end answers remain, with clearer prompts; stored answers are not rewritten. Puzzle counters now describe sheets, scans, stamps, pages, copying errors, scraps or confirmations rather than calling every action a receipt. At the end of the comment list, the instruction explicitly says to scroll back if the clerk is still processing.

Functional bug fixed: progress defaults disappeared when the first stamp hold created its saved entry. That changed count from 0 to undefined and made the UI rebuild the stamp during the hold. Progress now merges defaults with saved work, keeping the button stable; a regression test covers the initial hold. Enter repeats are also ignored at interval checks, and keyboard focus returns to the next usable puzzle control after each action.

Added generated law-to-agency, public-comment-record and inspection-record-check images with short captions and meaningful alternative text. The existing three product pictures still follow the actual draft/final requirement. Prompt/tool provenance: assets/process-evidence-art-prompts.json. No preference-toggle buttons added.

Verified this pass: 97 Node tests, including 128 complete randomized puzzle-led games and the active student-screen wording. A fresh browser game was played from opening to the corrected-company ending, with research copier reload, both comment rounds, new rule/deadline, final publication, funding/spending check, implementation, scheduling, inspection, missing report, correction/follow-up, saved explanations, payment, 100% completion, unlocked bonus link and restart. The playthrough exposed the stamp bug; after fixing it, the hold was retested and the same fresh case completed. That run exercised six of the seven puzzle families; all seven are model-tested and had been browser-tested in the prior pass. No browser errors at completion. Holding Enter across multiple light cycles registered only one confirmation. Draft answers and accepted copies survived reload. School completion bridge tests pass; no new live student/QA writes or school save retest were performed. Earlier two-sign-in/one-completion-row verification remains the live duplicate evidence.

## December 7 lesson-review refinements

The lesson chat reviewed the actual edition-2 copy and requested targeted fixes. The baseline package-label requirement now requires nicotine identification, flavor and a batch code, while the separate company-record requirement explains its strict or limited temporary-exception version. New inspection profiles (checkVersion 2) categorize missing matching company records, incorrect package labels, incorrect store-page information and candy pictures separately. Only the company-record category can use the one-in-20 temporary exception; it also requires a saved correction plan with a deadline. Label, store-page and picture checks allow zero errors. Small reported-company cases can genuinely concern only a missing product record, with the rest of the requirements prepared, preserving meaningful strict/flexible variation. Existing stored findings and in-flight legacy inspection profiles remain compatible and are not regraded; older flexible matching-record findings retain their original outcome and are displayed as record checks.

The inspection table names the counted item, sample size, allowed amount, result and any correction deadline. It does not mix sample totals with the separately confirmed full-company-record counts used in the fine. End titles, images/captions and public-result language refer to checked packages and a passing sample, with continued monitoring; they do not certify the whole company from 20 checks. Fine notice/response/payment and full-record confirmation remain distinct.

Transitions after new public comments and before follow-up briefly restate the actual saved changes. Secondary labels use final rule, copies saved and FDA’s response; the board legend names the President, Congress and courts. Staffing explicitly identifies the die as assigning the team for this game. No policy menus, extra quiz screens, preference controls, new student-record writes or changes to exact end answers/completion identity.

Validation: 102 Node tests, including 128 complete randomized games, direct tests of all finding categories, missing correction-plan rejection, an allowed dated-record exception with strict product requirements, saved legacy finding display, sampling language and actual transition text. Site validation, course entry/search regressions and search freshness pass. This is a targeted model/display refinement after the prior full browser playthrough; report selected browser checks separately rather than claiming another complete live school/game run.

### December 7 — portrait board / larger activity area
The 30-space board now uses three columns and ten rows in a scrollable left column. Desktop layout reserves one-third for the board and two-thirds for the current learning activity. The board follows stage changes without interrupting manual scrolling during a puzzle. Briefcase and institutional-return paths fit the new geometry. Narrow phones stack the compact map above the activity. No policy, save, or school-completion logic changed.
Verified: browser at 1280px measured 392px board / 785px activity, no horizontal overflow; law-to-agency transition rendered its puzzle; 102 Node tests, site validation, search and course-entry checks passed.
