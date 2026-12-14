# Room for Discretion

## Route completion for Civic Collection

Signed-in play uses the existing Game Progress checkpoint for room-for-discretion. Count distinct keys of completedRoutes (basics and full-case), never saves or attempts. Each value has completedAt (first completion, client UTC ISO string, null for a previously finished save with unknown time). Basics requires the last correct answer including any required review. Full Case requires successful filing. Replays retain both keys. Guest play remains local. These are practice milestones, not verified exam scores. The gallery preview still uses sample unlocks.

## Current route — From Bill to Rule

process.js supplies eleven term questions paired with eleven applications in fixed order. Congress passes a bill and the president signs it as context above the first question. After the five stages, six questions cover the president’s agenda, congressional oversight and the power of the purse. These checks apply throughout. The five-step sort and illustrated report follow. No adaptive detours. The Basics is independent vocabulary practice. Keep the existing full-case milestone key. case.js supplies shared definitions, save compatibility and historical test coverage. The earlier 38-question route is superseded.

## Previous December 14 classroom route

Students order five steps and drag lesson terms onto the lines of an illustrated report answering the essential question. Presidential direction and congressional oversight can happen throughout. Older written answers remain saved.

Both modes open directly on a question and save independently in the same checkpoint. The Basics uses 18 key terms and the fictional announcement, safety and farm examples from Lesson 2.4 notes, The Fourth Branch. After two intervening questions, a missed term may return in a new scenario, capped at two extra questions. Only the Full Case has a notebook and bonus links.

The Full Case begins with the bill becoming law. Five red-string stages lead to 38 core questions covering 26 terms, the partner puzzle, a five-stage sort and a final report. The ribbon hides during the sort. The 12–18 minute pacing target awaits classroom timing. Twenty illustrated backgrounds support the route. Motion respects system preferences.

Only missed terms qualify for extra scenarios. After two misses the speaker gives a clue. A missed follow-up can return as a simpler definition at a later eligible desk. Each host can ask one follow-up, with six maximum across the case. Older saves keep solved work and written responses. The shared student-session service handles signed-in checkpoints and guest saves stay local.

## Earlier releases and source history

Main Lesson 2.4 / Unit 2 Synthesis practice, replacing the main Red Tape links. One FDA vape-packaging case travels through the building. 29 case encounters and nine short definitions cover organization, career expertise/merit, delegation and discretion, research/proposal, evidence/comments/revision/renewed notice, final rule/dates/implementation, committee testimony, appropriations, presidential direction, inspection/correction, iron triangles, issue networks, court review and independent transfer.

## Sources and instructional limits

Current canonical NTS: https://docs.google.com/document/d/1n9XhYsERbjyjQdznk1v6pHbo4sASVQ59JnC_rjFIX_I/edit . Teacher plan: https://docs.google.com/document/d/1XfNbW2q8IcRNqbIq9XzYIN8CrJMMj-hKVR7r--OnlWI/edit . Repository `pool-practices.json`, bank `unit2-bureaucracy-concept-practice` (20 mixed TB-labeled and teacher-authored questions). These source labels are not a claim that original AP Classroom items were independently verified. Original game dialogue applies their distinctions, rather than reproducing question stems. College Board CED effective Fall2026, Topics2.12–2.14: https://apcentral.collegeboard.org/media/pdf/ap-us-government-and-politics-course-and-exam-description.pdf .

The law, findings and package requirements are invented game material, not current FDA law or measured health evidence. No current prevalence statistic is reused. The game preserves public comments versus votes, proposal versus final rule, effective versus compliance dates, authorization versus appropriation, committee recommendation versus enactment, agency spending versus company compliance, and influence versus legal authority. Court review is a transfer check, not an assertion that courts choose preferred labels. Requiring a response and passing game tests do not prove learning; exact independent explanations remain for teacher review.

## Runtime and tracking

`room-for-discretion.html` is the standalone main entry. `bill-to-regulation.html` is a compatibility redirect preserving query/hash, including the existing school wrapper route. New main loads `game-completion.js` early to receive the wrapper handshake, and calls completion only after every encounter, correct five-stage order and both explanations. Guest/class browser saves are separate. New starts always begin at the entrance; Resume is explicit. Existing Red Tape and 260 Days saves remain separate and unchanged.

School collector/deployment/assignment ID are unchanged. This reuses the existing Lesson2.4 game assignment and its duplicate protection; it does not create a separate completion row/category for students who already completed that assignment. No new live student-record write or school-account full playthrough was performed during this build. Classroom completion is a client finish signal, not server-side answer grading.

Red Tape and 260 Days appear only after new-main completion, as Hardcore and Office Horror unlocks. Public direct old URLs remain usable for compatibility; this is an end-game navigation unlock, not access security. Red Tape `bonus=1` does not invoke the school completion signal. The 260 Days title includes a visible return to the main adventure.

## Visuals and sound

Every encounter has a raster scene, across twelve distinct illustrated locations plus a package comparison asset. Original built-in image_gen artwork, converted non-destructively to optimized WebP, in `assets/`. Exact prompt construction in `art-prompts.json`; original desktop reference pictures were style references and are not republished. Cast revised for visibly varied skin tones, hair, age and gender, in the same simplified, nonrealistic ink-comic style. Reference anatomy is not realistic/photographic. Local discarded intermediate renders are not published.

Ordinary first interactions initialize Web Audio. Quiet office noise, nonverbal murmur, paper movement, footsteps, door/correct/retry cues; no extra audio controls. Text carries all dialogue; no speech recognition or recorded student audio. Motion preferences respected in CSS. One-step image preloading and ~0.3–0.6MB scene WebPs limit loading cost.

## Verification

`node --test games/room-for-discretion/*.test.cjs games/bill-to-regulation/*.test.cjs` covers complete seeded journeys with retries/restore, final-success gates, deterministic varied response positions, shipped assets, links and guest/bonus reporting guards. Existing site checks, search generation and course-entry tests apply; immersive route exceptions are scoped to exact paths.

December11 guest browser playthrough completed the full route, checked an incorrect reply, reload/resume, both saved explanations, final order/blank-answer gates, certificate, and both bonus destinations. 1024×600 completion layout checked. No console errors observed on that main playthrough. Audio code initialized on gameplay gestures; no separate human audio-listening test claimed.

Lesson-owner source review follow-up: added a concrete connection from observed candy-picture mix-ups/clear labels/product tracing to the final requirements; spelled out agency/committee/industry exchanges; explicitly introduced AGENDA and JUDICIAL REVIEW; replaced several implausible distractors with proposal-enforcement, implementation-responsibility, authorization/appropriation and triangle/network confusions. No new stages or tracking changes.

December11 movement update: three additional optimized raster assets provide a long hall, near-office view and transparent FDA door leaf. The saved opening moves through entrance hinge opening, forward hallway travel, right turn, office hinge opening and assignment pickup. FDA lettering is painted into the artwork. Gold doorknobs/path markers are accessible buttons; the extra chapter narration is hidden. Learning-door choices use office lettering and gold knobs rather than overlay cards. Between encounters, a short hall walk/turn with footsteps replaces the paper wipe. Reduced-motion preferences shorten these transitions. Mouse-tested the complete new opening and first room transition locally; added journey save/restore and asset regression tests. Fixed global button press styling that displaced small positioned hotspots during a click. Existing lesson stages, final notebook, independent answers, completion identity and bonus games are preserved.

Superseding December11 instruction: this is ungraded review. Main now opens directly to START/explicit Resume as a guest, without a login/guest selection screen, class collector handshake or completion report. Existing guest save key is preserved. Prior class saves remain untouched in storage but are not used. Old standalone bonus-game collectors are unchanged. This supersedes earlier main-game school-tracking descriptions above.

December11 throughout-game movement and recall refinement: each non-hall location now has saved doorway → room-wide approach → conversation framing, using an original transparent interior-door sprite and existing comic scenes. Gold markers guide moving to desks, research benches, inspectors, the witness seat and meeting tables. Later speakers in a shared room use different camera targets. Room entry does not award a correct response or advance the lesson. Old solved answers remain solved; old response labels fall back to current concept feedback. Guest-only START/Resume and bonus games preserved.

Recall changes follow canonical Lesson2.4 NTS and the existing20-item bureaucracy concept-practice bank: identify CIVIL SERVICE, FEDERAL BUREAUCRACY, COMMISSION, RULEMAKING, CONGRESSIONAL OVERSIGHT and IRON TRIANGLE; explain merit versus patronage, discretion, regulation versus law, implementation and the process sequence. No new notes/slide changes. Short definitions appear after a correct response, not as answer labels above recall questions. Academic terms are escaped, matched case-insensitively and rendered semantic bold ALL CAPS without nested formatting or partial-word matches. Original final five-stage order and independent answers retained.

Verification: full fresh local guest playthrough with room entry/approaches through all32 encounters, wrong network reply/retry, doorway and approach reload/Resume, final order/explanations/certificate and bonus links. A second full route at1024×600 measured all32 prompts and correct feedback (64 states), with no response overlap, text overflow or offscreen response buttons. Compact notebook layout adjusted to include the filing control. No console errors observed; audio code initialized, no separate listening audit. Game tests include room phase/save continuity and term formatting; passing these is not proof of student learning.

Iron-triangle practice added at the existing policy meeting: match FDA, congressional committee and manufacturers’ association to their contributions, then identify IRON TRIANGLE. Drag or select-and-place (keyboard supported); incorrect/incomplete placement cannot unlock the concept response. Placements save, can be returned/swapped, and older already-solved visits are preserved. Verified using a disposable local-only fixture: wrong/empty check, wrong seats, reload/Resume, return/reseat with keyboard, correct partner check and term response at1024×600. Fixture removed before publication.

December11 entrance clarification: the first doorway is now giant wide double doors painted ENTER THE BUREAUCRACY, not FDA. Both gold handles open the two leaves. The hall then leads to the distinct FDA Labels & Packaging office. Entrance asset and dynamic alt/action labels match this sequence. Local browser checked right-handle mouse opening, later FDA office opening and left-handle keyboard opening; existing opening phases and saves retained.

December11 issue-network recall: existing three conference-room encounters now form a focused sequence: define ISSUE NETWORK, identify it from varied participants, distinguish it from IRON TRIANGLE. Existing IDs/order/save compatibility, speaker movement and final notebook preserved. Influence versus government authority remains in the final explanation. Source: canonical notes Part4 and existing concept-practice bank.

December11 all-term recall: all26 terms in the game definition map now receive direct definition/name recall, with19 new short first-use exchanges plus7 existing direct-recall encounters. Checks sit with the relevant speaker: personnel/organization, delegation, comments/rulemaking, implementation, congressional funding, presidency, inspection/enforcement, policy partners and courts. Original32 encounter IDs/order, room entry/approach movement, saved class-free guest progress, triangle placement, five-stage notebook, exact independent explanations and bonus games are preserved. Recall progress/answers save separately from the main room task; correct definitions alone do not finish a room or advance the process. Older already-solved visits remain solved. Definitions are not shown before an attempt; wrong answers receive a short definition explanation. Current canonical NTS and concept-practice bank govern definitions and distinctions.

All-term verification:32 seeded complete model journeys now answer the definition exchanges before each room task, including retries, JSON restore, triangle gating, final ordering and exact independent answers. Targeted browser checks covered all19 new definitions with their room approaches and handback to the main task;38 prompt/feedback layouts at1024×600 had no overlap/overflow/offscreen controls. Wrong-answer retry and recall-progress reload/Resume verified. No console errors observed. Temporary fixture removed. This was targeted UI coverage plus complete model routes, not a new full live51-question student playthrough.

December11 walking/room distribution refinement: each recall exchange now has its own saved scene/room visit. Short definition stops are followed by moving to a different office or approach point rather than KEEP TALKING at one desk. Personnel, appointments, department headquarters, agency lab, public-service mailroom, counsel, budget, program operations and inspection stops distribute the26 terms through the journey. Three new raster rooms use tiny exaggerated sharp-beaked figures and impossible paperwork architecture, matching the original surreal black-and-white direction; sepia editorial drafts were rejected, not shipped. Existing room IDs/recall answers remain compatible.

A hand-drawn red cord with pinned route markers remains at the top while playing; current marker is gold and visited markers turn red. Notebook stays unfinished until filed. Main hallway goal is FIND THE FDA OFFICE with a forward arrow; later door labels and gold controls guide movement without turn/open/walk narration. Room captions name a destination rather than narrating the action. Reduced motion and keyboard controls retained.

Choice review: revised plausible alternatives and similar response lengths; mixed lengths remain, so the correct response is not reliably longest. Concept-name questions include wrong academic terms too; regression checks prevent correct-only bold key-term choices. Feedback updated to match revised choices and preserve legal/institutional distinctions.

Walking/route verification: seeded model tests traverse all51 exchanges, preserve each question-specific doorway/approach state and cover more than30 art/location changes. Choice checks reject a correct-only bold term and keep uniquely-longest correct responses below one-third. Targeted local browser: personnel→appointments→personnel, department headquarters→specialist lab→new mailroom→directory, budget→legal counsel→hearing, saved mailroom Resume, straight hallway goal/arrow, and final order/answers/certificate/bonus links at1024×600. Red cord current/visited/notebook states checked; final filing control and bonus links fit without scrolling. No console errors observed. Temporary fixture removed before site validation. This is targeted browser coverage plus complete model routes, not a new full live51-exchange student run.

## Office practice visits

Related definition checks and application tasks share a location. The next-task button keeps players in the current room for follow-up work, or takes them directly to the next location named on the button. Door choices are used for the committee summons and EPA transfer, where identifying the destination is the answer. Older guest saves resume the pending exchange even if they contain an earlier doorway or approach phase.

## Animation and recall review

Office changes dissolve between the existing room illustrations. The opening uses shorter door and hallway moves, in-room camera shifts are quicker, and the certificate stamps when filed. Reduced motion disables those visual effects.

A concept missed on the first pass can return as a short case question in a later, related office. Case questions use a new example and four seeded choices, prioritize repeated misses, and save with the visit. The base route and notebook requirements stay the same.
