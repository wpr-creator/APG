# Room for Discretion

Main Lesson 2.4 / Unit 2 Synthesis practice, replacing the main Red Tape links. One FDA vape-packaging case travels through the building. 32 source-mapped encounters cover organization, career expertise/merit, delegation and discretion, research/proposal, evidence/comments/revision/renewed notice, final rule/dates/implementation, committee testimony, appropriations, presidential direction, inspection/correction, iron triangles, issue networks, court review and independent transfer.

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
