/* Editorial homepage: an open, print-inspired cover and field guide. */
#home { color: #182838; }
.home-hero {
  min-height: 0;
  margin: .5rem 0 1.8rem;
  padding: clamp(1rem, 2vw, 1.75rem) 0 2rem;
  grid-template-columns: minmax(0, 1.08fr) minmax(290px, .92fr);
  gap: clamp(1.5rem, 5vw, 4rem);
  place-items: start stretch;
  color: #182838;
  background: transparent;
  border: 0;
  border-bottom: 1px solid #aeb4b5;
  border-radius: 0;
  overflow: visible;
  text-align: left;
}
.hero.home-hero { background: transparent; border-bottom: 1px solid #aeb4b5; }
.home-hero .hero-copy { color: #182838; text-align: left; }
.home-hero::before { display: none; }
.home-hero .hero-copy { z-index: auto; }
.home-hero .eyebrow { max-width: 36rem; margin-bottom: 1.2rem; color: #46525b; font-size: .72rem; letter-spacing: .13em; }
.hero.home-hero .eyebrow { color: #46525b; }
.home-hero h1 { max-width: 760px; color: #182838; font-family: var(--type-display); font-size: clamp(4rem, 8.6vw, 7.6rem); font-weight: 500; letter-spacing: -.065em; line-height: .88; text-transform: none; }
.home-hero h1 span:last-child { color: #9b343c; font-style: italic; }
.home-hero .now-panel { width: 100%; margin: 1.35rem 0 0; padding: 1.1rem 0 0; grid-template-columns: minmax(0, 1fr) auto; gap: 1rem; align-items: end; background: transparent; border: 0; border-top: 2px solid #182838; border-radius: 0; box-shadow: none; }
.home-hero .unit-number { color: #9b343c; }
.home-hero .now-main h2 { max-width: 30rem; margin: .3rem 0; color: #182838; font-family: var(--type-display); font-size: clamp(1.35rem, 2.5vw, 2rem); font-weight: 600; line-height: 1.05; text-transform: none; }
.home-hero .essential-question { max-width: 34rem; font-size: .93rem; line-height: 1.45; }
.home-hero .next-step { padding: 0; border: 0; }
.home-hero .primary-action { min-height: 48px; padding: .55rem 0; justify-content: flex-start; color: #8f3438; background: transparent; border-bottom: 1px solid #8f3438; border-radius: 0; font-size: .75rem; letter-spacing: .04em; }
.home-hero .primary-action:hover { color: #182838; background: transparent; }
.home-hero .current-lesson-action { color: #174f85; border-color: #174f85; }
.featured-documents { width: 100%; max-width: 480px; margin: 0 auto; }
.featured-documents-heading { min-height: 64px; margin-bottom: .35rem; display: flex; align-items: end; justify-content: space-between; gap: .7rem; border-bottom: 2px solid #182838; }
.featured-documents-heading .eyebrow { margin: 0 0 .25rem; color: #8f3438; font-size: .61rem; letter-spacing: .14em; }
.featured-documents-heading h2 { margin: 0 0 .55rem; color: #182838; font-family: var(--type-display); font-size: clamp(1.25rem, 2vw, 1.65rem); font-weight: 500; line-height: 1.05; text-transform: none; }
.featured-documents-heading > a { min-height: 44px; display: inline-flex; align-items: center; gap: .4rem; color: #8f3438; font-family: Arial, sans-serif; font-size: .65rem; font-weight: 800; letter-spacing: .06em; text-decoration-thickness: 1px; text-underline-offset: 4px; white-space: nowrap; }
.featured-document { min-height: 100px; padding: .65rem 0; display: grid; grid-template-columns: 86px minmax(0, 1fr) 24px; align-items: center; gap: .75rem; border-bottom: 1px solid #c5c4bf; color: #182838; text-decoration: none; }
.featured-document-image { width: 86px; height: 78px; display: block; overflow: hidden; background: #ddd6c6; border: 1px solid rgba(24, 40, 56, .16); }
.featured-document-image img { width: 100%; height: 100%; display: block; object-fit: cover; filter: sepia(.16) saturate(.76) contrast(.98); transition: transform .25s ease; }
.declaration-detail img { object-position: 43% 30%; }
.constitution-detail img { object-position: 50% 18%; }
.birmingham-detail img { object-position: 38% 12%; }
.featured-document-copy { min-width: 0; display: grid; gap: .16rem; }
.featured-document-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: .25rem .55rem; color: #68737a; font-family: var(--type-label); font-size: .58rem; font-weight: 500; letter-spacing: .04em; line-height: 1.3; }
.featured-document-meta time { color: #8f3438; font-size: .68rem; }
.featured-document-copy strong { color: #182838; font-family: var(--type-display); font-size: 1rem; font-weight: 600; line-height: 1.1; }
.featured-document-copy > span:last-child { color: #505b62; font-family: Arial, sans-serif; font-size: .73rem; line-height: 1.35; }
.featured-document-arrow { color: #8f3438; font-size: 1rem; text-align: right; transition: transform .2s ease; }
.featured-document:hover .featured-document-image img { transform: scale(1.07); }
.featured-document:hover .featured-document-arrow { transform: translate(2px, -2px); }
.featured-document:focus-visible { outline-offset: 2px; }
.home-section-label { margin: 2.4rem 0 .3rem; padding: .75rem 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .4rem 1rem; border-top: 3px solid #182838; border-bottom: 1px solid #aeb4b5; color: #8f3438; font-size: .67rem; font-weight: 900; letter-spacing: .14em; }
.home-section-label span:last-child { color: #5c646b; font-size: .61rem; }
.home-dashboard { grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); grid-template-areas: "election history" "links links"; column-gap: clamp(1.5rem, 4vw, 3.5rem); row-gap: 2.2rem; }
.home-dashboard .dashboard-card { padding: 1.15rem 0; background: transparent; border: 0; border-top: 1px solid #aeb4b5; border-radius: 0; box-shadow: none; }
.home-dashboard .card-heading { min-height: 72px; padding: 0 0 .8rem; align-items: center; border-bottom: 1px solid #aeb4b5; }
.home-dashboard .card-heading h2, .course-links-heading { font-size: .77rem; letter-spacing: .1em; }
.home-dashboard .card-heading .eyebrow { margin: 0 0 .3rem; color: #9b343c; font-size: .65rem; }
.home-dashboard .election-tracker-layout { height: auto; grid-template-columns: minmax(130px, .52fr) minmax(0, 1fr); }
.home-dashboard .election-countdown { padding: .8rem 1rem .8rem 0; }
.home-dashboard .election-tracker-card .election-countdown strong { color: #9b343c; font-family: var(--type-display); font-size: clamp(4rem, 7vw, 6.3rem); font-weight: 500; line-height: .95; }
.home-dashboard .election-tracker-copy { padding: .8rem 0 .8rem 1rem; border-left: 1px solid #aeb4b5; }
.home-dashboard .election-tracker-copy h3 { color: #182838; font-family: var(--type-display); font-size: clamp(1.3rem, 2.4vw, 1.8rem); font-weight: 500; line-height: 1.06; text-transform: none; }
.home-dashboard .election-tracker-copy > p:not(.eyebrow) { font-size: .91rem; font-weight: 400; line-height: 1.5; }
.home-dashboard .election-tracker-copy .primary-action, .home-dashboard .upcoming-unit-link { width: fit-content; min-height: 44px; padding: .5rem 0; color: #8f3438; background: transparent; border-bottom: 1px solid #8f3438; border-radius: 0; font-size: .72rem; }
.home-dashboard .election-tracker-copy .primary-action:hover, .home-dashboard .upcoming-unit-link:hover { color: #182838; background: transparent; }
.home-dashboard .date-badge { padding: .35rem 0; color: #5c646b; background: transparent; font-weight: 800; }
.home-dashboard .history-body { min-height: 0; padding: 1.2rem 0 .6rem; grid-template-columns: minmax(90px, 130px) minmax(0, 1fr); gap: 1rem; }
.home-dashboard .history-year { color: #9b343c; font-family: var(--type-display); font-size: clamp(2.7rem, 5vw, 4rem); font-weight: 500; }
.home-dashboard .history-body p { font-size: .95rem; font-weight: 400; line-height: 1.5; }
.home-dashboard .upcoming-row { padding: .65rem 0; }
.home-dashboard .upcoming-row span { color: #46525b; background: transparent; font-weight: 750; }
.course-links-card { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 clamp(1rem, 3vw, 2rem); }
.course-links-heading { grid-column: 1 / -1; margin: 0; padding: 0 0 .65rem; border-bottom: 1px solid #aeb4b5; }
.home-dashboard .course-link-tile { min-height: 100px; padding: 1rem 0; aspect-ratio: auto; justify-content: center; gap: .4rem; color: #182838; border: 0; border-bottom: 1px solid #aeb4b5; }
.home-dashboard .course-link-tile h2 { color: #182838; font-family: var(--type-display); font-size: clamp(1.2rem, 1.7vw, 1.55rem); font-weight: 600; text-transform: none; }
.home-dashboard .course-link-tile > span { color: #8f3438; font-size: .67rem; letter-spacing: .06em; }
.home-dashboard .course-link-tile:hover, .home-dashboard .course-link-tile.ap-classroom-tile:hover, .home-dashboard .course-link-tile.test-corrections-card:hover { color: #8f3438; background: rgba(255, 253, 248, .65); }
.home-dashboard .course-link-tile.test-corrections-card, .home-dashboard .course-link-tile.ap-classroom-tile { color: #182838; background: transparent; border-color: #aeb4b5; box-shadow: none; }
.home-dashboard .course-link-tile:focus-visible { outline-offset: 3px; }
.portrait-rain {
  position: fixed; z-index: -1; inset: 0;
  pointer-events: none; overflow: hidden;
}
.portrait-rain span {
  position: absolute; top: -190px; left: var(--left);
  width: var(--size); aspect-ratio: 1; border-radius: 50%;
  background: var(--portrait) center 16% / cover no-repeat;
  border: 5px solid rgba(13, 13, 14, .35);
  box-shadow: 0 8px 0 rgba(13, 13, 14, .13);
  filter: grayscale(1) contrast(1.08);
  opacity: .1;
  animation: portrait-rain-fall var(--duration) linear var(--delay) infinite;
}
.hero { min-height: 285px; padding: clamp(3rem, 7vw, 5.5rem) clamp(1.25rem, 5vw, 4rem); display: grid; place-items: center; color: var(--white); background: var(--black); border-radius: 8px; overflow: hidden; position: relative; border-bottom: 12px solid var(--slate); text-align: center; }
.hero::before { content: ""; position: absolute; inset: 0; opacity: .14; background: repeating-linear-gradient(90deg, transparent 0 86px, #fff 86px 87px); }
.hero-copy { position: relative; z-index: 1; width: 100%; }
.eyebrow { margin: 0 0 .6rem; color: var(--slate); font-size: .77rem; line-height: 1.2; font-weight: 950; letter-spacing: .16em; text-transform: uppercase; }
.hero .eyebrow { color: var(--stone); }
.hero h1, .page-intro h1 { margin: 0; line-height: .92; letter-spacing: -.055em; }
.hero h1 { font-size: clamp(2.3rem, 6vw, 5.4rem); }
.hero h1 span { display: block; }
.hero-line-primary { color: var(--white); font-size: .66em; letter-spacing: -.025em; }
.hero-line-secondary { margin-top: .12em; color: var(--stone); white-space: nowrap; }
.page-intro h1 { font-size: clamp(2.6rem, 5.3vw, 4.9rem); }

.now-panel { position: relative; z-index: 2; width: calc(100% - 7vw); margin: -38px auto 2.5rem; padding: 1.2rem 1.25rem 1.2rem 1.5rem; display: grid; grid-template-columns: 1fr minmax(230px, 330px); gap: 1.5rem; align-items: center; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
.unit-number { margin: 0; color: var(--slate); font-size: .75rem; font-weight: 900; letter-spacing: .12em; text-transform: uppercase; }
.now-main h2 { margin: .2rem 0; font-size: clamp(1.35rem, 2.5vw, 2rem); }
.essential-question { margin: 0; color: var(--muted); }
.next-step { padding-left: 1.5rem; border-left: 1px solid var(--line); }
.next-step p { margin: 0 0 .5rem; color: var(--muted); font-size: .75rem; font-weight: 900; text-transform: uppercase; }
.next-step small { display: block; margin-top: .45rem; color: var(--muted); }
.primary-action { min-height: 52px; padding: .8rem 1rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; color: var(--white); background: var(--black); border-radius: 3px; text-decoration: none; font-weight: 900; }
.primary-action:hover { background: var(--charcoal); }

.home-dashboard { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-areas: "election election election election election election election history history history history history" "links links links links links links links links links links links links"; gap: 1.2rem; align-items: stretch; }
.exit-card[hidden], .current-lesson-action[hidden] { display: none; }
.next-step { display: grid; gap: .65rem; }
.current-lesson-action { background: #174f85; }
.lesson-jump { margin: 1.25rem 0 .75rem; }
.lesson-jump label { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; font-size: .9rem; font-weight: 800; }
.lesson-jump select { max-width: 100%; min-height: 48px; padding: .65rem; color: var(--black); background: white; border: 2px solid #174f85; font: inherit; }
.unit-resource-group { scroll-margin-top: 1.5rem; }
.dashboard-card { padding: 1.5rem; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: 0 8px 24px rgba(0,0,0,.05); }
.card-heading { display: flex; align-items: start; justify-content: space-between; gap: 1rem; padding-bottom: 1rem; border-bottom: 2px solid var(--black); }
.card-heading h2 { margin: 0; font-size: 1.35rem; }
.date-badge { padding: .35rem .6rem; color: var(--white); background: var(--black); font-size: .72rem; letter-spacing: .08em; }
.history-card { grid-area: history; }
.test-corrections-card { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 1rem; color: #fff; background: #a32638; border: 4px solid #174f85; box-shadow: inset 0 -8px 0 #174f85; text-decoration: none; }
.test-corrections-card:hover { background: #84202e; }
.test-corrections-card:focus-visible { outline: 3px solid var(--black); outline-offset: 4px; }
.test-corrections-card .eyebrow, .test-corrections-card h2 { margin: 0; color: #fff; }
.test-corrections-card h2 { font-size: clamp(1.4rem, 2.4vw, 2rem); }
.test-corrections-card > span { font-weight: 900; }
.election-tracker-card { grid-area: election; padding: 0; overflow: hidden; }
.election-tracker-card .card-heading { padding: 1.5rem; }
.election-tracker-layout { display: grid; grid-template-columns: minmax(220px, .7fr) minmax(0, 1.3fr); height: calc(100% - 91px); }
.election-tracker-card .election-countdown { padding: 1.5rem; border-top: 0; }
.election-tracker-card .election-countdown strong { font-size: clamp(4.5rem, 7vw, 6.5rem); }
.election-tracker-copy { padding: clamp(1.4rem, 3vw, 2rem); display: flex; flex-direction: column; justify-content: center; }
.election-tracker-copy h3 { margin: 0 0 .7rem; font-size: clamp(1.35rem, 2.4vw, 1.9rem); line-height: 1.05; }
.election-tracker-copy > p:not(.eyebrow) { max-width: 650px; margin: 0 0 1.4rem; color: var(--muted); font-weight: 650; }
.election-tracker-copy .primary-action { width: min(100%, 390px); }
.history-body { min-height: 130px; padding: 1.25rem 0; display: grid; grid-template-columns: minmax(145px, 175px) minmax(0, 1fr); gap: 1.25rem; align-items: start; }
.history-year { max-width: 100%; color: var(--stone-dark); font-size: clamp(2.5rem, 5vw, 4rem); line-height: 1; font-weight: 950; letter-spacing: -.06em; white-space: nowrap; }
.history-body p { margin: 0 0 .8rem; max-width: 850px; font-size: 1.05rem; font-weight: 650; }
.upcoming-list { display: grid; }
.upcoming-unit-link { min-height: 44px; padding: .55rem .7rem; display: inline-flex; align-items: center; color: var(--white); background: var(--black); text-decoration: none; font-size: .7rem; font-weight: 900; white-space: nowrap; }
.upcoming-row { padding: 1rem 0; display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--line); }
.upcoming-row:last-child { border-bottom: 0; }
.upcoming-row strong { text-transform: uppercase; }
.upcoming-row span { padding: .3rem .55rem; background: var(--stone); font-size: .72rem; font-weight: 900; white-space: nowrap; }
.empty-state { color: var(--muted); font-weight: 700; }
.classroom-card { display: grid; grid-template-columns: auto 1fr; gap: 1rem; align-items: start; }
.classroom-mark { width: 54px; height: 54px; display: grid; place-items: center; color: var(--white); background: var(--black); font-size: 1.5rem; font-weight: 950; }
.classroom-card h2 { margin: 0 0 .35rem; }
.classroom-card p:last-child { margin: 0; color: var(--muted); font-size: .85rem; font-weight: 650; }
.classroom-card .primary-action { grid-column: 1 / -1; }
.classroom-code { grid-column: 1 / -1; padding: .8rem 1rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; background: var(--stone); border-left: 4px solid var(--black); }
.classroom-code span { color: var(--black); font-size: .75rem; font-weight: 950; letter-spacing: .08em; }
.classroom-code code { color: var(--black); font-size: 1.15rem; font-weight: 950; letter-spacing: .08em; text-transform: none; }
.classroom-code-list { grid-column: 1 / -1; display: grid; gap: .55rem; }
.classroom-code-list .classroom-code { grid-column: auto; }
.ap-classroom-card .classroom-mark { font-size: 1rem; }
.course-links-card { grid-area: links; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.2rem; }
.course-link-tile { box-sizing: border-box; aspect-ratio: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 1rem; padding: clamp(1rem, 3vw, 2rem); color: #174f85; border: 4px solid #174f85; text-decoration: none; }
.course-link-tile h2 { margin: 0; font-size: clamp(1.25rem, 2.4vw, 2rem); overflow-wrap: anywhere; }
.course-link-tile > span { font-size: .9rem; font-weight: 850; }
.course-link-tile:hover { background: #edf5fc; }
.course-link-tile.test-corrections-card { color: #fff; background: #a32638; border-color: #a32638; box-shadow: inset 0 -8px 0 #7f1d2d; }
.course-link-tile.test-corrections-card:hover { background: #84202e; }
.course-link-tile.ap-classroom-tile { color: #fff; background: #174f85; border-color: #174f85; box-shadow: inset 0 -8px 0 #103a63; }
.course-link-tile.ap-classroom-tile:hover { color: #fff; background: #103f6d; }
.course-link-list { display: grid; gap: .65rem; padding-top: .8rem; }
.compact-course-link { padding: .7rem; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: .6rem; align-items: center; background: var(--paper); border: 1px solid var(--line); }
.compact-course-link .classroom-mark { width: 46px; height: 46px; font-size: 1rem; }
.compact-course-link h3 { margin: 0; font-size: .95rem; }
.compact-course-link > div > p { margin: .15rem 0 0; color: var(--muted); font-size: .72rem; font-weight: 700; }
.compact-course-link > a { min-height: 44px; padding: .55rem .7rem; display: inline-flex; align-items: center; gap: .3rem; color: var(--white); background: var(--black); text-decoration: none; font-size: .72rem; font-weight: 900; }
.compact-code, .compact-code-list { grid-column: 1 / -1; }
.compact-code { margin: 0; padding: .45rem .6rem; display: flex; align-items: center; justify-content: space-between; gap: .6rem; background: var(--stone); font-size: .68rem; font-weight: 900; }
.compact-code code { font-size: .85rem; font-weight: 900; }
.compact-code-list { display: grid; grid-template-columns: 1fr 1fr; gap: .45rem; }
.compact-code-list .compact-code { grid-column: auto; }
.home-exit-ticket { margin: 1.2rem 0 2rem; min-height: 112px; padding: 1.1rem 1.4rem; display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; align-items: center; gap: 1.1rem; color: var(--white); background: var(--black); border: 3px solid var(--black); box-shadow: 7px 7px 0 var(--stone-dark); text-decoration: none; }
.home-exit-ticket:hover { color: var(--black); background: var(--white); }
.home-exit-icon { width: 64px; height: 64px; display: grid; place-items: center; color: var(--black); background: var(--white); font-size: 2rem; }
.home-exit-ticket:hover .home-exit-icon { color: var(--white); background: var(--black); }
.home-exit-ticket small, .home-exit-ticket strong { display: block; }
.home-exit-ticket small { margin-bottom: .2rem; color: var(--stone); font-size: .68rem; font-weight: 900; letter-spacing: .12em; }
.home-exit-ticket:hover small { color: var(--muted); }
.home-exit-ticket strong { font-size: clamp(1.1rem, 2.3vw, 1.65rem); line-height: 1.05; }
.home-exit-ticket > b { font-size: 2rem; }
.exit-ticket-view { max-width: 1040px; margin: 0 auto; padding-bottom: 3rem; }
.exit-page-header { min-height: 210px; margin-top: 1rem; padding: clamp(1.5rem, 5vw, 3rem); display: flex; align-items: center; justify-content: space-between; gap: 1rem; color: var(--white); background: var(--black); }
.exit-page-header h1 { margin: 0; font-size: clamp(3.2rem, 8vw, 6.5rem); line-height: .85; letter-spacing: -.06em; }
.exit-page-header .eyebrow { color: var(--stone); }
.exit-page-number { color: var(--slate); font-family: Georgia, serif; font-size: clamp(5rem, 14vw, 10rem); line-height: .7; }
.exit-card { margin: 0 0 1.5rem; padding: 0; overflow: hidden; border: 3px solid var(--black); border-top: 0; box-shadow: 9px 9px 0 var(--stone-dark); }
.exit-card.is-empty .exit-question { margin: 0; padding: clamp(2rem, 5vw, 4rem); text-align: center; font-size: clamp(1.3rem, 3vw, 2rem); }
.exit-question { padding: 1.5rem; display: grid; gap: 1rem; background: var(--stone); }
.exit-prompt { position: relative; min-height: 180px; display: grid; grid-template-columns: 112px minmax(0, 1fr); overflow: hidden; color: var(--black); background: var(--white); border: 3px solid var(--black); border-radius: 16px; box-shadow: 7px 7px 0 var(--slate); }
.exit-prompt::before, .exit-prompt::after { position: absolute; z-index: 2; top: 50%; width: 22px; height: 22px; content: ""; background: var(--stone); border: 3px solid var(--black); border-radius: 50%; transform: translateY(-50%); }
.exit-prompt::before { left: -14px; }
.exit-prompt::after { right: -14px; }
.exit-prompt-marker { padding: 1rem .7rem; display: flex; align-items: center; flex-direction: column; justify-content: center; gap: .55rem; color: var(--white); background: var(--black); border-right: 3px dashed var(--white); text-align: center; }
.exit-prompt-marker span { font-size: 2.15rem; line-height: 1; }
.exit-prompt-marker b { font-size: .65rem; line-height: 1.15; letter-spacing: .07em; }
.exit-prompt-copy { padding: clamp(1.1rem, 3vw, 1.7rem); display: flex; flex-direction: column; justify-content: center; }
.exit-prompt-copy > p:first-child { margin: 0 0 .8rem; font-size: clamp(1.05rem, 1.7vw, 1.3rem); font-weight: 900; line-height: 1.3; }
.exit-support { margin: .3rem 0; font-size: clamp(.9rem, 1.35vw, 1rem); line-height: 1.45; }
.exit-side { padding: .75rem 1rem; background: var(--white); border: 2px solid var(--black); }
.exit-side:nth-of-type(2) { border-left: 8px solid var(--slate); }
.exit-side:nth-of-type(4) { border-left: 8px solid var(--black); }
.exit-or { font-weight: 950; text-align: center; }
.exit-direction { margin-top: .75rem; font-weight: 900; }
.exit-form { margin: 0; padding: 1.5rem; background: var(--white); border-top: 3px solid var(--black); }
.exit-form-heading { padding-bottom: 1rem; border-bottom: 1px solid var(--line); }
.exit-form-heading h2 { margin: 0; font-size: 1.35rem; }
.exit-card label { display: block; margin: 1rem 0 .4rem; font-size: .76rem; font-weight: 900; letter-spacing: .04em; }
.exit-identity { display: grid; grid-template-columns: 1fr 2fr; gap: .75rem; }
.exit-card textarea, .exit-card select, .admin-panel textarea, .admin-panel input, .admin-panel select { width: 100%; min-height: 48px; margin-top: .4rem; padding: .8rem; border: 2px solid var(--stone-dark); background: var(--white); color: var(--black); font: 700 .95rem Arial, sans-serif; }
.exit-card textarea:focus, .exit-card select:focus { border-color: var(--black); outline: 3px solid color-mix(in srgb, var(--focus) 25%, transparent); }
.exit-card textarea { min-height: 145px; resize: vertical; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #dededb 32px); line-height: 32px; }
.exit-submit { width: 100%; min-height: 54px; margin-top: 1rem; padding: .8rem 1rem; display: flex; align-items: center; justify-content: center; gap: .8rem; border: 2px solid var(--black); color: var(--white); background: var(--black); cursor: pointer; font-weight: 900; letter-spacing: .035em; box-shadow: 4px 4px 0 var(--stone-dark); }
.exit-submit:not(:disabled):hover { color: var(--black); background: var(--white); }
.exit-submit:disabled { color: #777; background: var(--stone); }
.system-note { min-height: 1.1em; margin: .7rem 1.5rem 1rem; color: var(--muted); font-size: .72rem; font-weight: 700; }
.exit-ticket-success { width: min(680px, 100%); margin: 1rem auto .35rem; animation: ticket-arrives .45s cubic-bezier(.2,.8,.2,1) both; }
.exit-ticket-success img { width: 100%; height: auto; display: block; }
@keyframes ticket-arrives { from { opacity: 0; transform: translateY(14px) rotate(-1deg) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes civic-background-drift { from { background-position: 0% 0%, 100% 100%, 0% 50%, center; } to { background-position: 100% 72%, 4% 18%, 100% 55%, center; } }
@media (max-width: 620px) { .exit-identity { grid-template-columns: 1fr; } .exit-prompt { grid-template-columns: 76px minmax(0, 1fr); border-radius: 12px; } .exit-page-number { display: none; } }
@media (prefers-reduced-motion: reduce) { .exit-ticket-success { animation: none; } }

.section-heading { margin-bottom: 1.4rem; display: flex; align-items: end; justify-content: space-between; gap: 1rem; }
.section-heading h2 { margin: 0; font-size: clamp(1.8rem, 3.5vw, 3rem); letter-spacing: -.04em; }
.section-heading > a { font-weight: 850; }
.semester-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; }
.semester-card { min-height: 235px; padding: 1.8rem; display: grid; grid-template-columns: auto 1fr; grid-template-rows: 1fr auto; gap: 1rem 1.2rem; border-radius: var(--radius); border: 1px solid var(--line); background: var(--white); }
.semester-card > strong { grid-column: 2; }
.semester-card p { margin: 0 0 .35rem; color: var(--muted); font-weight: 600; }
.semester-card h3 { margin: 0 0 .6rem; font-size: 1.5rem; }
.semester-icon { width: 58px; height: 58px; display: grid; place-items: center; border-radius: 2px; color: var(--white); background: var(--black); font-family: Georgia, serif; font-size: 1.25rem; font-weight: 900; }

.page-intro { padding: clamp(1.5rem, 3vw, 2.75rem) 0 1.5rem; max-width: 820px; }
.units-intro,
#foundations > .page-intro,
#words > .page-intro { padding: 1.25rem 0 1.5rem; }
.units-intro h1 { font-size: clamp(2rem, 4vw, 3.25rem); line-height: 1; letter-spacing: -.045em; }
.page-intro h1 { font-size: clamp(2.5rem, 6vw, 5rem); color: var(--black); }
.page-intro > p:last-child { max-width: 650px; color: var(--muted); font-size: 1.1rem; font-weight: 600; }
.agenda-layout { min-height: calc(100vh - 190px); display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(300px, .75fr); background: var(--white); border: 1px solid var(--line); box-shadow: var(--shadow); }
.agenda-board { min-width: 0; padding: clamp(2rem, 6vw, 5rem); }
.agenda-board h1 { margin: 0; padding-bottom: 1rem; border-bottom: 10px solid var(--black); font-size: clamp(3rem, 8vw, 7rem); line-height: .88; letter-spacing: -.06em; overflow-wrap: anywhere; }
.agenda-copy { max-width: 850px; padding-top: clamp(1.5rem, 4vw, 3rem); white-space: pre-wrap; color: var(--charcoal); font: 750 clamp(1.15rem, 2.2vw, 1.65rem)/1.6 Arial, Helvetica, sans-serif; }
.agenda-date-panel { min-width: 0; display: grid; grid-template-rows: 1fr auto; color: var(--white); background: var(--black); border-left: 10px solid var(--slate); }
.agenda-today { padding: clamp(2rem, 5vw, 4rem) clamp(1.5rem, 4vw, 3rem); display: flex; flex-direction: column; justify-content: center; }
.agenda-today p { margin: 0; color: var(--stone); font-size: clamp(1.35rem, 3vw, 2.5rem); font-weight: 950; letter-spacing: .08em; text-transform: uppercase; }
.agenda-today time { display: block; font-size: clamp(4rem, 8vw, 7.5rem); font-weight: 950; line-height: .82; letter-spacing: -.07em; text-transform: uppercase; }
.election-countdown { padding: clamp(1.5rem, 4vw, 3rem); color: var(--black); background: var(--stone); border-top: 10px solid var(--white); }
.election-countdown strong { display: block; font-size: clamp(5rem, 11vw, 10rem); line-height: .72; letter-spacing: -.08em; }
.election-countdown p { max-width: 330px; margin: 1.25rem 0; font-size: clamp(.9rem, 1.6vw, 1.15rem); font-weight: 950; line-height: 1.2; letter-spacing: .06em; }
.election-countdown > time { display: block; margin-top: .75rem; font-size: .78rem; font-weight: 900; letter-spacing: .08em; }
.election-progress { height: 12px; background: var(--white); border: 2px solid var(--black); overflow: hidden; }
.election-progress span { width: 0; height: 100%; display: block; background: var(--black); transition: width .4s ease; }
.unit-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
.unit-card { min-height: 250px; padding: 1.5rem; display: flex; flex-direction: column; border-radius: var(--radius); border: 1px solid var(--line); background: var(--white); position: relative; }
.unit-card.current { border-color: var(--black); box-shadow: inset 0 0 0 1px var(--black); }
.unit-card.locked { background: var(--locked); color: #56635f; }
.unit-top { display: flex; justify-content: space-between; gap: 1rem; }
.unit-index { color: var(--slate); font-size: .74rem; font-weight: 950; letter-spacing: .12em; text-transform: uppercase; }
.unit-state { padding: .28rem .65rem; border: 1px solid currentColor; border-radius: 999px; font-size: .72rem; font-weight: 900; }
.unit-card h2 { margin: 1rem 0 .55rem; font-size: 1.55rem; }
.unit-card p { margin: 0; color: var(--muted); font-weight: 600; }
.unit-card .standards { margin-top: auto; padding-top: 1.2rem; color: var(--black); font-size: .78rem; font-weight: 850; }
.unit-card button { min-height: 48px; margin-top: 1rem; border: 0; border-radius: 3px; background: var(--black); color: var(--white); cursor: pointer; font-weight: 900; }
.unit-card button:disabled { color: #697470; background: #d6d8d2; cursor: not-allowed; }

.back-button { display: inline-flex; align-items: center; gap: .4rem; min-height: 48px; margin: 2rem 0; padding: .7rem 1rem; border: 1px solid var(--line); color: var(--black); background: var(--white); border-radius: 999px; cursor: pointer; font-weight: 850; text-decoration: none; }
.unit-detail-header { padding: clamp(1.5rem, 4vw, 3rem); color: var(--black); background: var(--white); border: 1px solid var(--line); border-left: 8px solid var(--slate); border-radius: 4px; }
.unit-detail-header .eyebrow { color: var(--muted); }
.unit-detail-header h1 { margin: 0 0 .8rem; max-width: none; font-size: clamp(1.8rem, 3.45vw, 3.1rem); line-height: 1.05; letter-spacing: -.045em; }
.unit-detail-header > p { max-width: 700px; margin: 0; color: var(--muted); font-family: Arial, sans-serif; font-size: 1.2rem; font-weight: 600; }
.unit-path-heading { margin: 2rem 0 .8rem; }
.unit-path-heading h2 { margin: 0 0 .25rem; font-size: 1.2rem; letter-spacing: .03em; }
.unit-path-heading p { margin: 0; color: var(--muted); font-size: .9rem; }
.unit-resources { margin: 0 0 2rem; }
.unit-sources { margin: 0 0 2rem; padding: clamp(1rem, 3vw, 1.5rem); background: var(--stone); border: 1px solid var(--line); }
.unit-sources .section-heading { margin-bottom: 1rem; }
.unit-source-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; }
.unit-source { min-height: 92px; padding: 1rem; display: flex; flex-direction: column; justify-content: center; gap: .35rem; text-align: left; text-decoration: none; color: var(--black); background: var(--white); border: 1px solid var(--stone-dark); border-top: 5px solid var(--black); cursor: pointer; }
.unit-source:hover { background: var(--paper); }
.unit-quick-resources { margin: 1.5rem 0 2rem; }
.unit-quick-resources-heading { margin: 0 0 .8rem; }
.unit-glossary-link { max-width: none; min-height: 64px; margin: 0 0 .65rem; border: 1px solid var(--line); border-left: 4px solid var(--black); border-radius: 4px; }
.unit-glossary-link:hover { background: #f7f8f8; }
.unit-source.unit-glossary-link strong { display: flex; justify-content: space-between; align-items: center; font-family: var(--type-display); font-size: clamp(1rem, 1.8vw, 1.25rem); letter-spacing: .025em; }
.unit-source strong { font-size: .88rem; }
.unit-source span { color: var(--muted); font-size: .68rem; font-weight: 850; letter-spacing: .04em; }
.unit-resource-group { margin: 0 0 .65rem; border: 1px solid var(--line); border-radius: 4px; background: var(--white); scroll-margin-top: 1rem; }
.unit-resource-summary { min-height: 64px; padding: .9rem 1rem; display: flex; align-items: center; gap: .75rem; cursor: pointer; list-style: none; }
.unit-resource-summary::-webkit-details-marker { display: none; }
.unit-resource-summary::before { width: 1.15rem; flex: 0 0 1.15rem; color: #657483; content: "＋"; font-size: 1.15rem; font-weight: 700; text-align: center; }
.unit-resource-group[open] > .unit-resource-summary::before { content: "−"; }
.unit-resource-summary h2 { min-width: 0; margin: 0; font-size: 1rem; letter-spacing: .025em; }
.unit-resource-summary:hover { background: #f7f8f8; }
.unit-resource-summary:focus-visible { position: relative; z-index: 1; outline: 3px solid var(--focus); outline-offset: -3px; }
.unit-resource-count { margin-left: auto; color: var(--muted); font-size: .68rem; font-weight: 850; letter-spacing: .07em; white-space: nowrap; }
.unit-resource-group-assessments > .unit-resource-summary h2 { color: #8e2a37; }
.unit-resource-group-practice > .unit-resource-summary { border-left: 4px solid #bd941c; }
.unit-quick-resources > .unit-resource-summary { border-left: 4px solid var(--charcoal); }
.unit-resource-row { margin: 0; padding: .25rem 1rem 1rem; }
.unit-resource-row + .unit-resource-row { padding-top: 0; }
.unit-resource-row > h3 { margin: 0 0 .45rem; padding-bottom: .35rem; color: var(--muted); border-bottom: 1px solid var(--line); font-size: .68rem; font-weight: 900; letter-spacing: .09em; }
.unit-resource-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
.unit-resource { min-height: 68px; padding: .7rem .8rem; display: flex; flex-direction: column; justify-content: center; gap: .2rem; color: var(--black); background: #fff; border: 1px solid var(--line); border-radius: 3px; text-align: left; text-decoration: none; }
.unit-resource:hover { background: #f4f6f7; border-color: #9aa8b4; }
.unit-resource strong { font-size: .92rem; }
.unit-resource span { color: var(--muted); font-size: .68rem; font-weight: 800; letter-spacing: .035em; }
.unit-resource .unit-resource-kind { color: var(--muted); font-size: .6rem; letter-spacing: .09em; }
.unit-resource.placeholder { color: var(--black); background: #f2f2ef; border-style: dashed; }
.unit-resource.placeholder span { color: var(--muted); }
.unit-resource-concept-practice:not(.placeholder) { border-left: 4px solid #bd941c; }
.unit-resource-assessment:not(.placeholder) { border-left: 4px solid #a32638; }
.unit-resource-item { min-width: 0; display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: .65rem; align-items: center; }
.unit-resource-item .unit-resource { min-width: 0; }
.unit-completion-star { width: 44px; min-height: 44px; padding: 0; display: grid; place-items: center; color: #78848e; background: var(--white); border: 1px solid #cbd1d6; border-radius: 4px; cursor: pointer; font: 800 1.5rem/1 Arial, sans-serif; text-shadow: none; }
.unit-completion-star:hover { color: #304d65; border-color: #718494; }
.unit-completion-star[aria-pressed="true"] { color: #463700; background: #f1d982; border-color: #c5a32c; text-shadow: none; }
.unit-completion-star:focus-visible { outline: 4px solid var(--focus); outline-offset: 3px; }
.unit-completion-star:disabled { color: #65788b; border-color: #9aa9b7; opacity: .65; cursor: not-allowed; }
.president-tools { margin-bottom: 1rem; padding: 1rem; background: var(--stone); border-radius: var(--radius); }
.president-tools label { display: block; margin-bottom: .4rem; font-size: .75rem; font-weight: 950; letter-spacing: .08em; }
.president-tools input { width: 100%; min-height: 50px; padding: .75rem .9rem; border: 2px solid var(--black); background: var(--white); font: inherit; font-weight: 750; }
.president-tools p { margin: .6rem 0 0; color: var(--muted); font-size: .75rem; font-weight: 900; }
.president-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; align-items: start; }
.president-card { overflow: hidden; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); }
.president-card img { width: 100%; aspect-ratio: 4 / 5; display: block; object-fit: cover; object-position: top center; background: var(--stone); }
.president-card-heading { padding: 1rem; border-top: 6px solid var(--black); }
.president-card-heading h2 { margin: 0 0 .25rem; font-size: 1.3rem; }
.president-card-heading strong { color: var(--muted); }
.president-card details { border-top: 1px solid var(--line); }
.president-card summary { min-height: 48px; padding: .85rem 1rem; cursor: pointer; font-weight: 950; }
.president-facts { padding: 0 1rem 1rem; }
.president-facts p { margin: 0; padding: .7rem 0; border-bottom: 1px solid var(--line); }
.president-facts p b, .president-facts p span { display: block; }
.president-facts p b { margin-bottom: .2rem; font-size: .7rem; letter-spacing: .06em; }
.president-facts p span, .president-facts li { color: var(--muted); font-weight: 650; }
.president-facts h3 { margin: 1rem 0 .5rem; font-size: .85rem; }
.president-facts ul { margin: 0; padding-left: 1.2rem; }
.president-facts blockquote { margin: 0; padding: .8rem; background: var(--stone); font-weight: 750; }
.president-quotes { display: grid; gap: .55rem; }
.president-quote { padding-bottom: .35rem; border: 1px solid var(--line); background: var(--stone); }
.president-quote blockquote { border: 0; }
.president-quote a { margin: 0; padding: 0 .8rem .55rem; }
.president-connection { margin-top: 1rem; padding: .85rem; border-left: 6px solid var(--black); background: var(--stone); }
.president-connection h3 { margin-top: 0; }
.president-connection p { padding: 0; border: 0; color: var(--black); }
.president-connection a + a { margin-left: .75rem; }
.president-facts a { margin-top: .8rem; display: inline-block; color: var(--black); font-size: .72rem; font-weight: 900; }
.lesson-list { display: grid; gap: .75rem; }
.unit-lessons { margin: 2rem 0; }
.unit-lesson-list { padding: 0; list-style: none; }
.unit-lesson-group { margin-bottom: .65rem; }
.unit-lesson-group:last-child { margin-bottom: 0; }
.unit-lesson-group .unit-resource-summary h2 { font-family: var(--type-display); font-size: clamp(1rem, 1.8vw, 1.25rem); }
.unit-lesson-empty { margin: 0; padding: 0 1rem 1rem 3rem; color: var(--muted); font-size: .9rem; }
.lesson-card {
  min-height: 132px;
  padding: 1.25rem;
  display: grid;
  grid-template-columns: 54px minmax(0, 1fr) auto;
  gap: 1rem;
  align-items: start;
  background: var(--white);
  border: 1px solid var(--line);
  border-left: 7px solid var(--slate);
  border-radius: var(--radius);
}
.lesson-number {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  color: var(--white);
  background: var(--black);
  font-weight: 950;
}
.lesson-card h3 { margin: 0 0 .3rem; font-size: 1.05rem; }
.lesson-card strong { display: block; color: var(--charcoal); font-family: Arial, Helvetica, sans-serif; }
.lesson-card p { margin: .45rem 0; color: var(--muted); }
.lesson-card small { color: var(--slate); font-weight: 900; text-transform: uppercase; }
.lesson-standard {
  padding: .35rem .55rem;
  color: var(--black);
  background: var(--stone);
  font-size: .7rem;
  font-weight: 900;
  white-space: nowrap;
}
.lesson { padding: 1rem 1.1rem; display: grid; grid-template-columns: 50px 1fr auto; gap: 1rem; align-items: start; background: var(--white); border: 1px solid var(--line); border-radius: 16px; }
.lesson-num { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 2px; color: var(--white); background: var(--black); font-weight: 950; }
.lesson h3 { margin: 0 0 .25rem; }
.lesson p { margin: 0; color: var(--muted); }
.lesson details { grid-column: 2 / -1; }
.lesson summary { width: max-content; padding: .25rem 0; color: var(--black); cursor: pointer; font-weight: 850; }
.lesson details p { max-width: 760px; padding-top: .5rem; }
.standard-tag { padding: .3rem .55rem; color: var(--black); background: var(--stone); border-radius: 2px; font-size: .72rem; font-weight: 900; }

.word-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.glossary-tools { margin-bottom: 1.25rem; padding: 1rem; border: 1px solid var(--line); background: var(--stone); border-radius: var(--radius); }
.glossary-tools label { display: block; margin-bottom: .45rem; font-size: .75rem; font-weight: 950; letter-spacing: .06em; }
.glossary-tools input { width: 100%; min-height: 50px; padding: .75rem .9rem; border: 2px solid var(--black); background: var(--white); color: var(--black); font: inherit; font-weight: 750; }
.glossary-filters { margin-top: .75rem; display: flex; gap: .5rem; flex-wrap: wrap; }
.glossary-filters button { min-height: 44px; padding: .6rem .85rem; border: 1px solid var(--black); background: var(--white); cursor: pointer; font-size: .75rem; font-weight: 950; }
.glossary-filters button[aria-pressed="true"] { color: var(--white); background: var(--black); }
.glossary-branch-filters { margin-top: .8rem; display: flex; align-items: center; gap: .45rem; flex-wrap: wrap; }
.glossary-branch-filters[hidden] { display: none; }
.glossary-branch-filters > span { margin-right: .25rem; color: var(--muted); font-family: var(--type-label); font-size: var(--type-size-label); letter-spacing: .04em; }
.glossary-branch-filters button { min-height: 44px; padding: .55rem .75rem; border: 1px solid var(--stone-dark); color: var(--black); background: var(--white); cursor: pointer; font-size: .7rem; font-weight: 850; }
.glossary-branch-filters button[aria-pressed="true"] { color: var(--white); background: var(--slate); border-color: var(--slate); }
.glossary-status { min-height: 1.2rem; margin: .65rem 0 0; color: var(--muted); font-size: .75rem; font-weight: 900; }
.word-card { min-height: 175px; padding: 1.3rem; text-align: left; border: 1px solid var(--line); background: var(--white); border-radius: 18px; cursor: pointer; }
.word-card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
.word-card h2 { margin: 0 0 .45rem; font-size: 1.25rem; }
.word-card p { margin: 0; color: var(--muted); font-weight: 600; }
.word-dialog { position: fixed; z-index: 500; inset: 0; padding: 1.5rem; display: grid; place-items: center; background: rgba(12, 30, 28, .72); }
.dialog-card { width: min(520px, 100%); padding: 2rem; background: var(--white); border-radius: var(--radius); position: relative; box-shadow: var(--shadow); }
.dialog-card h2 { margin: 0 0 .7rem; font-size: 2rem; }
.dialog-close { position: absolute; top: .7rem; right: .7rem; width: 46px; height: 46px; border: 0; background: transparent; border-radius: 50%; cursor: pointer; font-size: 1.8rem; }
.example-box { margin-top: 1.2rem; padding: 1rem; background: var(--stone); border-radius: 4px; }
.example-box p { margin: .35rem 0 0; }
footer { max-width: 1240px; margin: 0 auto; padding: 1.5rem 24px 3rem; display: flex; justify-content: space-between; gap: 1rem; color: var(--muted); border-top: 1px solid var(--line); font-size: .85rem; }

.foundations-intro { max-width: 920px; }
.foundation-tabs { position: sticky; top: 0; z-index: 20; margin-bottom: 1.5rem; padding: .5rem; display: flex; gap: .4rem; overflow-x: auto; background: var(--black); border: 1px solid var(--charcoal); }
.foundation-tabs button { min-height: 48px; padding: .7rem 1rem; flex: 1; border: 1px solid #555; color: #cfcfcd; background: transparent; cursor: pointer; font-size: .76rem; font-weight: 950; white-space: nowrap; }
.foundation-tabs button[aria-selected="true"] { color: var(--black); background: var(--white); border-color: var(--white); }
.foundation-panel { padding: clamp(1rem, 3vw, 2rem); background: #dededb; border: 1px solid var(--line); }
.tool-heading { margin-bottom: 1.4rem; padding-bottom: 1rem; display: flex; align-items: end; justify-content: space-between; gap: 1rem; border-bottom: 3px solid var(--black); }
.tool-heading h2 { margin: 0; font-size: clamp(1.65rem, 4vw, 2.8rem); }
.tool-heading > p { max-width: 300px; margin: 0; color: var(--muted); text-align: right; font-size: .74rem; font-weight: 850; letter-spacing: .06em; }
