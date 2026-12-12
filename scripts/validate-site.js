#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { isDirectlyPolitical } = require('./calendar-relevance');
const { curatedEvents } = require('./calendar-curated-events');

const root = path.resolve(__dirname, '..');
const files = [];
const errors = [];

function walk(directory) {
  fs.readdirSync(directory, { withFileTypes: true }).forEach(function (entry) {
    if (['.git', 'node_modules', 'overhaul'].includes(entry.name)) return;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else files.push(file);
  });
}

function relative(file) {
  return path.relative(root, file);
}

function validateJavaScript() {
  files.filter(function (file) { return file.endsWith('.js'); }).forEach(function (file) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (error) {
      errors.push('Invalid JavaScript: ' + relative(file) + '\n' + error.stderr.toString());
    }
  });
}

function validateJson() {
  files.filter(function (file) { return file.endsWith('.json'); }).forEach(function (file) {
    try {
      JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      errors.push('Invalid JSON: ' + relative(file) + ' — ' + error.message);
    }
  });
}

function validatePresidentialTerms() {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'presidents', 'president-facts.json'), 'utf8'));
  const byName = Object.fromEntries(data.presidents.map(function (president) { return [president.name, president]; }));
  const expected = {
    'Grover Cleveland': [['22', '1885–1889'], ['24', '1893–1897']],
    'Donald Trump': [['45', '2017–2021'], ['47', '2025–present']]
  };
  Object.entries(expected).forEach(function ([name, terms]) {
    const actual = (byName[name] && byName[name].presidencies || []).map(function (term) {
      return [term.order, term.yearsInOffice];
    });
    if (JSON.stringify(actual) !== JSON.stringify(terms)) {
      errors.push(name + ' must render one correctly numbered card for each nonconsecutive term.');
    }
  });
  const renderedCardCount = data.presidents.reduce(function (count, president) {
    return count + (president.presidencies ? president.presidencies.length : 1);
  }, 0);
  if (renderedCardCount !== 47) errors.push('Presidential Library must render all 47 numbered presidencies.');
}

function validatePresidentialYearbookAssignments() {
  const dataFile = path.join(root, 'presidential-yearbook-assignments.js');
  const revealFile = path.join(root, 'presidential-yearbook-reveal.js');
  const pageFile = path.join(root, 'presidential-yearbook.html');
  if (!fs.existsSync(dataFile) || !fs.existsSync(revealFile)) {
    errors.push('Presidential Yearbook reveal data or display logic is missing.');
    return;
  }
  const dataCode = fs.readFileSync(dataFile, 'utf8');
  const revealCode = fs.readFileSync(revealFile, 'utf8');
  const page = fs.readFileSync(pageFile, 'utf8');
  if (/Math\.random\s*\(/.test(dataCode + revealCode + page)) {
    errors.push('Presidential Yearbook assignments must never be randomized in the browser.');
  }
  if (!page.includes('PRESIDENTIAL REVEAL') || !page.includes('REVEAL MY PRESIDENT') ||
      !page.includes('presidential-yearbook-assignments.js') || !page.includes('presidential-yearbook-reveal.js')) {
    errors.push('Presidential Yearbook reveal interface is incomplete.');
  }
  if (page.includes('<strong>ASSIGNED PRESIDENTS</strong>') || page.includes('<span>COMING SOON</span>')) {
    errors.push('Presidential Yearbook placeholder is still present.');
  }
  const vm = require('vm');
  const sandbox = { window: {} };
  vm.runInNewContext(dataCode, sandbox);
  const assignments = sandbox.window.PRESIDENTIAL_YEARBOOK_ASSIGNMENTS;
  if (!Array.isArray(assignments) || assignments.length !== 79) {
    errors.push('Presidential Yearbook must contain exactly 79 finalized AP assignments.');
    return;
  }
  const requiredFields = ['period', 'student', 'presidentNumber', 'president', 'term', 'libraryUrl', 'status'];
  assignments.forEach(function (assignment, index) {
    requiredFields.forEach(function (field) {
      if (assignment[field] === undefined || assignment[field] === null || assignment[field] === '') {
        errors.push('Incomplete Presidential Yearbook assignment at record ' + (index + 1) + ': ' + field);
      }
    });
    if (!['1A', '2B'].includes(assignment.period)) {
      errors.push('Non-AP class period in Presidential Yearbook assignments: ' + assignment.period);
    }
    if (!/^\S+ [\p{L}]\.$/u.test(assignment.student)) errors.push('Yearbook student label must use a last initial.');
    if (assignment.libraryUrl !== 'https://wpr-creator.github.io/APG/presidential-library.html') {
      errors.push('Non-AP Presidential Library link for ' + assignment.student);
    }
  });
  const keys = assignments.map(function (assignment) { return assignment.period + '|' + assignment.student; });
  if (new Set(keys).size !== assignments.length) errors.push('Duplicate AP student assignment record detected.');
  const counts = assignments.reduce(function (totals, assignment) {
    totals[assignment.period] = (totals[assignment.period] || 0) + 1;
    return totals;
  }, {});
  if (counts['1A'] !== 39 || counts['2B'] !== 40) errors.push('AP assignment class counts do not match the finalized workbook.');
  ['1A', '2B'].forEach(function (period) {
    const numbers = assignments.filter(function (assignment) { return assignment.period === period; })
      .map(function (assignment) { return assignment.presidentNumber; });
    if (new Set(numbers).size !== numbers.length) errors.push('Duplicate president number within AP period ' + period);
    [22, 24, 45, 47].forEach(function (number) {
      if (!numbers.includes(number)) errors.push('AP period ' + period + ' is missing separate presidency #' + number);
    });
  });
}

function validateLocalReferences() {
  const attributePattern = /(?:href|src)=["']([^"']+)["']/gi;
  files.filter(function (file) { return file.endsWith('.html'); }).forEach(function (file) {
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(attributePattern)) {
      let url = match[1];
      if (/^(https?:|mailto:|tel:|data:|javascript:|#)/.test(url)) continue;
      url = url.split(/[?#]/)[0];
      const target = url.startsWith('/APG/')
        ? path.join(root, url.slice('/APG/'.length))
        : path.resolve(path.dirname(file), url);
      if (!fs.existsSync(target)) {
        errors.push('Broken local reference: ' + relative(file) + ' → ' + match[1]);
      }
    }
  });
}

function validateSocialMetadata() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const required = [
    'name="description"',
    'rel="canonical"',
    'property="og:title"',
    'property="og:description"',
    'property="og:url"',
    'property="og:image"',
    'name="twitter:card"',
    'name="twitter:image"'
  ];
  required.forEach(function (fragment) {
    if (!html.includes(fragment)) errors.push('Missing social metadata: ' + fragment);
  });
  const socialImage = path.join(root, 'images', 'ap-government-social-card-2026.png');
  if (!fs.existsSync(socialImage) || fs.statSync(socialImage).size === 0) {
    errors.push('Missing social-sharing image: images/ap-government-social-card-2026.png');
  }
}

function validateAccessibilityAndHygiene() {
  files.filter(function (file) { return file.endsWith('.html'); }).forEach(function (file) {
    const html = fs.readFileSync(file, 'utf8');
    const name = relative(file);
    const isRedirect = /http-equiv=["']refresh/i.test(html);
    const isSlidesExport = name.startsWith('slides/unit-0/') || name.startsWith('slides/unit-1/');

    if (!isSlidesExport && !/<html[^>]*\slang=["'][^"']+["']/i.test(html)) {
      errors.push('HTML page is missing a language declaration: ' + name);
    }
    if (!/<title>[^<]+<\/title>/i.test(html)) {
      errors.push('HTML page is missing a title: ' + name);
    }
    if (!isRedirect && !/<meta[^>]*name=["']viewport["']/i.test(html)) {
      errors.push('HTML page is missing responsive viewport metadata: ' + name);
    }

    const imagesWithoutAlt = Array.from(html.matchAll(/<img\b[^>]*>/gi))
      .map(function (match) { return match[0]; })
      .filter(function (tag) { return !/\salt=["'][^"']*["']/i.test(tag); });
    if (!isSlidesExport && imagesWithoutAlt.length) {
      errors.push('HTML page contains images without alt attributes: ' + name);
    }

    const ids = Array.from(html.matchAll(/\sid=["']([^"']+)["']/gi))
      .map(function (match) { return match[1]; });
    const duplicateIds = Array.from(new Set(ids.filter(function (id, index) {
      return ids.indexOf(id) !== index;
    })));
    if (!isSlidesExport && duplicateIds.length) {
      errors.push('HTML page contains duplicate IDs: ' + name + ' — ' + duplicateIds.join(', '));
    }
  });

  files.forEach(function (file) {
    if (path.basename(file) === '.DS_Store') {
      errors.push('Stray macOS metadata file: ' + relative(file));
    }
  });

  const assetBudgets = {
    'images/ap-government-social-card-2026.png': 1000000,
    'assets/assignments/presidential-yearbook-color-example.png': 1900000,
    'assets/assignments/presidential-yearbook-word-example.png': 1650000
  };
  Object.entries(assetBudgets).forEach(function ([name, maximum]) {
    const file = path.join(root, name);
    if (fs.existsSync(file) && fs.statSync(file).size > maximum) {
      errors.push('Image exceeds its performance budget: ' + name + ' — ' + fs.statSync(file).size + ' bytes');
    }
  });
}

function validateSharedCourseExperience() {
  const requiredFiles = [
    'glossary-data.js',
    'styles-gov-theme.css',
    'unit0.html',
    'agenda.html',
    'agenda.js',
    'presidential-library.html',
    'presidential-library.js',
    'presidential-yearbook.html',
    'civic-selfie.html',
    'extensions.html',
    'assets/presidents/president-facts.json',
    'assets/assignments/civic-selfie-example.png',
    'assets/assignments/presidential-yearbook-color-example.png',
    'assets/assignments/presidential-yearbook-word-example.png'
  ];
  requiredFiles.forEach(function (file) {
    if (!fs.existsSync(path.join(root, file))) errors.push('Missing shared GOV/APG experience: ' + file);
  });

  const unitZero = fs.readFileSync(path.join(root, 'unit0.html'), 'utf8');
  [
    'content="0; url=./#gov-0"',
    'href="https://wpr-creator.github.io/APG/#gov-0"',
    'window.location.replace("./#gov-0");'
  ].forEach(function (content) {
    if (!unitZero.includes(content)) errors.push('Legacy Unit 0 redirect changed or missing: ' + content);
  });

  const rootPages = files.filter(function (file) {
    return file.endsWith('.html') && path.dirname(file) === root;
  });
  rootPages.forEach(function (file) {
    const html = fs.readFileSync(file, 'utf8');
    if (/http-equiv=["']refresh/i.test(html)) return;
    if (relative(file) === 'room-for-discretion.html' && html.includes('games/room-for-discretion/game.css') && html.includes('href="lesson-2-4.html"')) return;
    if (relative(file) === 'bill-to-regulation.html' && html.includes('href="lesson-2-4.html"') && html.includes('room-for-discretion.html')) return;
    const isEditorialPage = ['index.html','review.html','foundational-documents.html','landmark-cases.html','harrison-briefing.html','units.html','unit1.html','unit2.html','powers-in-motion.html','iron-triangles.html','lesson-1-1.html','lesson-1-2.html','lesson-1-3.html','lesson-1-4.html','lesson-1-5.html','lesson-1-6.html','lesson-2-1.html','lesson-2-2.html','election-results-2026.html','unit2-districting-frq-scoring.html','unit2-frq-self-score.html','teacher-diagrams.html','presidential-tools.html','presidential-roles.html','executive-branch-diagram.html','docs/federalist-70.html','lesson-2-3.html','lesson-2-4.html','lesson-2-5.html','lesson-2-6.html','unit2-executive-concept-practice.html'].includes(relative(file)) && html.includes('editorial-base.css');
    const isNewShell = ['index.html', 'course-tools.html'].includes(relative(file)) && html.includes('href="styles.css');
    const isUnitZeroRedirect = relative(file) === 'unit0.html' && html.includes('url=./#gov-0');
    const isAgendaRedirect = relative(file) === 'agenda.html' && html.includes('url=./#home');
    const isDemocracyFiltered = relative(file) === 'democracy-filtered.html' && html.includes('democracy-filtered.css');
    const isHeardExplorer = relative(file) === 'who-is-trying-to-be-heard.html' && html.includes('who-is-trying-to-be-heard.css');
    const isArticleVActivity = relative(file) === 'changing-the-constitution.html' && html.includes('changing-the-constitution.css');
    const isHistoryHub = relative(file) === 'history-lesson.html' && html.includes('history-hub.css');
    const isHistoryReader = relative(file) === 'history-reader.html' && html.includes('history-reader-theme.css');
    const isHistoryPresenter = relative(file) === 'history-presenter.html' && html.includes('history-presenter.css');
    const immersivePages = ['reflecting-pool.html', 'rotunda.html', 'harrison-briefing.html', 'beat-the-bench.html'];
    const isPoolGame = immersivePages.includes(relative(file)) && html.includes('course-fonts.css') && html.includes(relative(file).replace('.html', '.css'));
    if (!isPoolGame && !isEditorialPage && !isNewShell && !isUnitZeroRedirect && !isAgendaRedirect && !isDemocracyFiltered && !isHeardExplorer && !isArticleVActivity && !isHistoryHub && !isHistoryReader && !isHistoryPresenter && !html.includes('styles-gov-theme.css')) {
      errors.push('Root page is missing the shared visual theme: ' + relative(file));
    }
  });

  const homepage = fs.readFileSync(path.join(root, 'course-tools.html'), 'utf8');
  const homepageApp = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const typographyPages = files.filter(function (file) {
    return file.endsWith('.html') && !relative(file).startsWith('slides/');
  });
  typographyPages.forEach(function (file) {
    const html = fs.readFileSync(file, 'utf8');
    if (relative(file) === 'room-for-discretion.html' && html.includes('games/room-for-discretion/game.css') && html.includes('href="lesson-2-4.html"')) return;
    if (relative(file) === 'bill-to-regulation.html' && html.includes('href="lesson-2-4.html"') && html.includes('room-for-discretion.html')) return;
    if (relative(file) === 'games/bill-to-regulation/index.html' && /href="board\.css(?:\?[^"]*)?"/.test(html) && html.includes('href="../../lesson-2-4.html"')) return;
    if (relative(file) === 'games/bill-to-regulation/bureaucratic-simulator.html' && /href="desk\.css(?:\?[^"]*)?"/.test(html) && html.includes('href="../../room-for-discretion.html"')) return;
    if (['reflecting-pool.html', 'rotunda.html', 'harrison-briefing.html', 'beat-the-bench.html'].includes(relative(file)) && html.includes('course-fonts.css') && html.includes(relative(file).replace('.html', '.css'))) return;
    if (/http-equiv=["']refresh/i.test(html) || (['index.html','review.html','foundational-documents.html','landmark-cases.html','harrison-briefing.html','units.html','unit1.html','unit2.html','powers-in-motion.html','lesson-1-1.html','lesson-1-2.html','lesson-1-3.html','lesson-1-4.html','lesson-1-5.html','lesson-1-6.html','lesson-2-1.html','lesson-2-2.html','election-results-2026.html','unit2-districting-frq-scoring.html','unit2-frq-self-score.html','teacher-diagrams.html','presidential-tools.html','presidential-roles.html','executive-branch-diagram.html','docs/federalist-70.html','lesson-2-3.html','lesson-2-4.html','lesson-2-5.html','lesson-2-6.html','unit2-executive-concept-practice.html'].includes(relative(file)) && html.includes('editorial-base.css'))) return;
    const stylesheet = path.relative(path.dirname(file), path.join(root, 'styles-design-system.css')).split(path.sep).join('/');
    if (!html.includes('href="' + stylesheet + '?v=') && !html.includes('href="' + stylesheet + '"')) {
      errors.push('Page is missing the shared typography system: ' + relative(file));
    }
  });
  [
    'styles.css?v=20261102-lesson-navigation',
    'course-shell.css?v=20260926-editorial-typography',
    'styles-design-system.css',
    'voter-guide.css?v=20261103-ballot-moved',
    'course-data.js?v=20261128-practice-titles',
    'glossary-data.js?v=20261119-executive-terms',
    'foundations-data.js?v=20260909-madison-brutus',
    'data-required.js?v=20261007-case-summary-audit',
    'election-2026-data.js?v=20261015-plain-propositions',
    'app.js?v=conditional-ticket',
    'data-view-link="home"',
    'data-view-link="units"',
    'data-view-link="foundations"',
    'data-view-link="words"',
    'data-view-link="exit-ticket"',
    'id="home-exit-ticket"',
    'data-view="exit-ticket"',
    'https://classroom.google.com/',
    '<h2>GOOGLE CLASSROOM</h2>',
    'href="https://myap.collegeboard.org/"',
    '<h2>AP CLASSROOM</h2>',
    '<h2>TEST CORRECTIONS</h2>',
    'class="course-links-card"'
  ].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('New APG shell is missing: ' + content);
  });
  if (!homepage.includes('class="hero home-hero"') ||
      !homepage.includes('<h1 id="home-hero-title"><span>AP Government</span><span>&amp; Politics</span></h1>') ||
      homepage.includes('class="hero-intro"') ||
      !homepage.includes('class="hero-current now-panel"') ||
      !homepage.includes('<span><strong>MR. ROGERS</strong><small>THE O’FARRELL HIGH SCHOOL</small></span>') ||
      homepage.includes('AP UNITED STATES GOVERNMENT</strong>') ||
      !homepageApp.includes('document.getElementById("current-unit-number").textContent = current.number;') ||
      homepage.includes('AP UNITED STATES GOVERNMENT &amp; POLITICS · THE O’FARRELL HIGH SCHOOL') ||
      !homepage.includes('class="featured-documents"') ||
      !homepage.includes('id="featured-documents-title"') ||
      !homepage.includes('class="featured-document" href="docs/declaration-of-independence.html"') ||
      !homepage.includes('class="featured-document" href="docs/constitution.html"') ||
      !homepage.includes('class="featured-document" href="docs/letter-birmingham-jail.html"') ||
      !homepage.includes('href="#foundations">ALL 14') ||
      !homepage.includes('id="current-question"') ||
      !homepage.includes('class="home-dynamic-background"')) {
    errors.push('The homepage must use the civic-magazine hero with its current-unit question and featured primary-source documents.');
  }
  if (homepage.includes('featured-document-previous') || homepage.includes('featured-document-next') ||
      homepage.includes('featured-document-toggle') || homepageApp.includes('function initFoundingDocumentCarousel()')) {
    errors.push('The homepage should use static featured document links, not the old rotating document carousel.');
  }
  ['id="exit-ticket-success" hidden', 'assets/exit-ticket-submitted.png', 'alt="Ticket submitted"'].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('Exit-ticket confirmation art is missing: ' + content);
  });
  const confirmedSaveIndex = homepageApp.indexOf('if (!accepted) throw new Error("Submission was not accepted for delivery")');
  const showTicketIndex = homepageApp.indexOf('document.getElementById("exit-ticket-success").hidden = false');
  if (confirmedSaveIndex < 0 || showTicketIndex < confirmedSaveIndex) {
    errors.push('The submitted-ticket image must appear only after the browser accepts the exit response for delivery.');
  }
  if (homepage.includes('data-view-link="agenda"') || homepage.includes('href="#agenda"')) {
    errors.push('Agenda must remain disabled in the primary student navigation.');
  }
  if (homepage.includes('href="#help"') || homepage.includes('data-view="help"')) {
    errors.push('Retired assignment-help content must not return to the student site.');
  }
  if (homepage.includes('history-connection') || fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('plainHistoryConnection')) {
    errors.push('This Day in Politics must not render the retired connection tags.');
  }
  if (homepage.includes('id="history-source"') || fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('history-source')) {
    errors.push('This Day in Politics must not render the removed research/source link.');
  }
  ['MIDTERM ELECTION TRACKER', 'href="#election-2026"', 'id="election-count"'].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('Home election tracker is missing: ' + content);
  });
  const electionCode = fs.readFileSync(path.join(root, 'election-2026-data.js'), 'utf8');
  const electionSandbox = { window: {} };
  require('vm').runInNewContext(electionCode, electionSandbox);
  const electionData = electionSandbox.window.ELECTION_2026_DATA;
  if (electionData.location?.schoolZip !== '92114' || electionData.location?.schoolName !== 'The O’Farrell High School' || electionData.location?.district !== 'CALIFORNIA DISTRICT 52' ||
      electionData.location?.lookupSource !== 'https://www.sdvote.com/content/rov/en/sample-ballot-info-lookup.html') {
    errors.push('Election tracker must default to The O’Farrell High School ZIP and link to the official San Diego County ballot lookup.');
  }
  if (!Array.isArray(electionData.races) || electionData.races.length !== 7 || electionData.races.some(function (race) { return race.candidates?.length !== 2; })) {
    errors.push('Election tracker candidate races are incomplete.');
  }
  const regionalHouseRaces = electionData.races.filter(function (race) { return race.regionalOnly; });
  const expectedSanDiegoHouseRaces = {
    'U.S. HOUSE · DISTRICT 48': ['MARNI VON WILPERT', 'JIM DESMOND'],
    'U.S. HOUSE · DISTRICT 49': ['MIKE LEVIN', 'ARMEN KURDIAN'],
    'U.S. HOUSE · DISTRICT 50': ['SCOTT PETERS', 'STEVE COHEN'],
    'U.S. HOUSE · DISTRICT 51': ['SARA JACOBS', 'RICARDO CABRERA']
  };
  if (regionalHouseRaces.length !== 4 || Object.keys(expectedSanDiegoHouseRaces).some(function (office) {
    const race = regionalHouseRaces.find(function (item) { return item.office === office; });
    return !race?.candidates?.every(function (candidate, index) {
      return candidate.name === expectedSanDiegoHouseRaces[office][index] && candidate.website;
    }) || !race?.sources?.some(function (source) { return source.url.includes('cert-list-candidates.pdf'); });
  })) {
    errors.push('Regional San Diego congressional examples must include sourced candidate pairs for Districts 48–51.');
  }
  if (!homepageApp.includes('.filter(race => !race.regionalOnly)') ||
      homepageApp.includes('regionalHouseCards') || homepageApp.includes('REGIONAL EXAMPLES FOR ZIP CODE') ||
      homepageApp.includes('election-zip-form') || homepageApp.includes('CHANGE TO MY ZIP')) {
    errors.push('Other congressional districts must remain hidden and the student ballot must stay fixed to the school ZIP.');
  }
  const district52 = electionData.races.find(function (race) { return race.category === 'CONGRESS'; });
  const cityDistrict4 = electionData.races.find(function (race) { return race.category === 'LOCAL'; });
  if (!district52?.candidates?.every(function (candidate) { return candidate.priorities?.length === 3 && candidate.website; }) ||
      !cityDistrict4?.local || !cityDistrict4?.issues?.length || !cityDistrict4.sources?.some(function (source) { return source.url.includes('sandiego.gov'); })) {
    errors.push('District 52 profiles and sourced San Diego City Council District 4 comparison are incomplete.');
  }
  if (!Array.isArray(electionData.propositions) || electionData.propositions.length !== 14) {
    errors.push('Election tracker must include all 14 statewide propositions.');
  } else {
    electionData.propositions.forEach(function (proposition) {
      ['number', 'title', 'short', 'explanation', 'yes', 'no', 'source'].forEach(function (field) {
        if (!proposition[field]) errors.push('Proposition ' + proposition.number + ' is missing ' + field + '.');
      });
      if (Object.hasOwn(proposition, 'money')) errors.push('Proposition ' + proposition.number + ' still includes the removed cost/savings section data.');
      if (!/^https:\/\/voterguide\.sos\.ca\.gov\/propositions\//.test(proposition.source || '')) {
        errors.push('Proposition ' + proposition.number + ' must link to its official California voter-guide page.');
      }
    });
  }
  [
    'https://www.isidewith.com/2026-election-quiz',
    'https://calmatters.org/california-voter-guide-2026/propositions/quizzes/',
    'assets/isidewith-logo.svg', 'assets/calmatters-logo.jpg',
    'Prepare for the election', 'See where your views fall',
    'Meet the candidates', 'Step 2 · Candidate races',
    'Explore California propositions', 'guide-action-button',
    'race-category', 'What the candidates say',
    'const raceOrder = ["CONGRESS", "STATE", "LOCAL"]',
    'container.append(quizLinks, races, propositionQuizLinks, sources)',
    'guide-sources'
  ].forEach(function (content) {
    if (!homepageApp.includes(content)) errors.push('Updated election tracker is missing: ' + content);
  });
  const prepareStepIndex = homepageApp.indexOf('makeQuizSection(1, "Prepare for the election"');
  const candidateStepIndex = homepageApp.indexOf('Step 2 · Candidate races');
  const propositionStepIndex = homepageApp.indexOf('makeQuizSection(3, "Explore California propositions"');
  if (prepareStepIndex < 0 || candidateStepIndex < 0 || propositionStepIndex < 0 ||
      !(prepareStepIndex < candidateStepIndex && candidateStepIndex < propositionStepIndex)) {
    errors.push('Election guide sections must appear in order: prepare, meet the candidates, propositions.');
  }
  if (homepageApp.includes('COST OR SAVINGS') || homepageApp.includes('proposition-money')) {
    errors.push('Removed proposition cost/savings content remains in the election renderer.');
  }
  ['annotateElectionTerms', 'ballot-concept', 'WHAT THIS MEASURE DOES', 'ALL 14 PROPOSITIONS'].forEach(function (content) {
    if (homepageApp.includes(content) || fs.readFileSync(path.join(root, 'voter-guide.css'), 'utf8').includes(content)) {
      errors.push('Removed election-guide highlighting or proposition content remains: ' + content);
    }
  });
  ['ballot-location', 'BALLOT FOR ZIP CODE', 'FIND MY EXACT BALLOT'].forEach(function (content) {
    if (homepageApp.includes(content)) errors.push('Election tracker must not render the removed ZIP-code callout: ' + content);
  });
  ['class="voter-guide"', 'class="voter-guide-masthead"', '<h1>Student Voter Guide</h1>', '2026 Midterm Election · November 3, 2026'].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('Open student voter guide is missing: ' + content);
  });
  ['DISTRICT 52 EXAMPLE', '92114 LOCAL EXAMPLE', 'ballot-paper', 'ballot-stock-line'].forEach(function (content) {
    if (homepage.includes(content) || homepageApp.includes(content) || electionCode.includes(content) || fs.readFileSync(path.join(root, 'styles.css'), 'utf8').includes(content)) {
      errors.push('Retired ballot-specific label or styling remains: ' + content);
    }
  });
  [
    'These short backgrounds describe public experience. They do not tell you whom to support.',
    'Open a card. Read the question, then compare Yes and No.',
    'MORE PROPOSITIONS',
    'These are more technical. Here is the shortest version.'
  ].forEach(function (content) {
    if (homepageApp.includes(content)) errors.push('Retired election tracker instruction is still present: ' + content);
  });
  const agendaRedirect = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');
  ['content="0; url=./#home"', 'window.location.replace("./#home");'].forEach(function (content) {
    if (!agendaRedirect.includes(content)) errors.push('Disabled Agenda redirect changed or missing: ' + content);
  });
  const sharedNav = fs.readFileSync(path.join(root, 'nav-render.js'), 'utf8');
  if (sharedNav.includes('{ label: "Agenda"')) errors.push('Agenda must remain disabled in shared navigation.');
  const courseShell = fs.readFileSync(path.join(root, 'course-shell.js'), 'utf8');
  if (!courseShell.includes('<strong>MR. ROGERS</strong><small>THE O’FARRELL HIGH SCHOOL</small>') ||
      courseShell.includes('AP UNITED STATES GOVERNMENT</strong>') || courseShell.includes('apg-return-link')) {
    errors.push('Inner pages must match the homepage brand and must not add a duplicate return button.');
  }
  if (!homepage.includes('<h1>The course <em>glossary.</em></h1>')) {
    errors.push('APG glossary heading is missing.');
  }
  ['all', 'gov-0', 'gov-1', 'gov-2', 'gov-3', 'gov-4', 'gov-5'].forEach(function (filter) {
    if (!homepage.includes('data-glossary-filter="' + filter + '"')) errors.push('Glossary is missing its ' + filter + ' filter.');
  });
  if (homepage.includes('data-glossary-filter="current"') ||
      !homepageApp.includes('word[4].includes(glossaryFilter)') ||
      !homepageApp.includes('const references = group')) {
    errors.push('Glossary unit filters must show explicitly selected unit terms and current group labels, independent of the current-unit setting.');
  }
  if (homepageApp.includes('word-symbol') || homepageApp.includes('button.querySelector(".word-symbol")')) {
    errors.push('Glossary cards must not display the redundant letter marker above each term.');
  }
  ['congress', 'presidency', 'bureaucracy', 'courts', 'interbranch'].forEach(function (branch) {
    if (!homepage.includes('data-glossary-branch-filter="' + branch + '"')) errors.push('Unit 2 glossary is missing its ' + branch + ' subfilter.');
  });
  if (!homepageApp.includes('const unit2BranchGroups = {') ||
      !homepageApp.includes('word[0].toLowerCase() === "bicameralism"') ||
      !homepageApp.includes('branchFilters.hidden = glossaryFilter !== "gov-2"')) {
    errors.push('Unit 2 glossary branch filters must cover all branch-specific groups and remain scoped to Unit 2.');
  }
  [
    'data-foundation-tab="cases"',
    'id="foundation-cases"',
    'id="foundation-case-grid"'
  ].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('Foundations case library is missing: ' + content);
  });
  if (homepage.includes('AP GOVERNMENT WORDS, PLAIN LANGUAGE') || homepage.includes('Short definitions. One clear example.')) {
    errors.push('APG glossary contains retired promotional phrasing.');
  }
  const amendmentMatchStart = homepageApp.indexOf('  function amendmentMatches(amendment) {');
  const amendmentRenderStart = homepageApp.indexOf('  function renderAmendments() {', amendmentMatchStart);
  const amendmentOrdinalStart = homepageApp.indexOf('  function ordinal(number) {', amendmentRenderStart);
  const amendmentFilterCode = homepageApp.slice(amendmentMatchStart, amendmentOrdinalStart);
  const documentRenderStart = homepageApp.indexOf('  function renderDocuments() {');
  const caseRenderStart = homepageApp.indexOf('  function renderRequiredCases() {', documentRenderStart);
  const documentRenderCode = homepageApp.slice(documentRenderStart, caseRenderStart);
  const caseRenderEnd = homepageApp.indexOf('  function openDocument(', caseRenderStart);
  const caseRenderCode = homepageApp.slice(caseRenderStart, caseRenderEnd);
  if (!homepageApp.includes('let amendmentFilter = "all";') ||
      amendmentFilterCode.includes('currentUnitId') || amendmentFilterCode.includes('"current"') ||
      !amendmentFilterCode.includes('["all", "ALL 27"]') ||
      documentRenderCode.includes('foundations.documents.filter') ||
      !documentRenderCode.includes('], foundations.documents, "document");') ||
      caseRenderCode.includes('REQUIRED_CASES || []).filter') ||
      !caseRenderCode.includes('], window.REQUIRED_CASES || [], "case");')) {
    errors.push('Foundations must show all documents, required cases, and all amendments by default—not only the current unit.');
  }
  const studentInterface = [
    'index.html',
    'app.js',
    'presidential-library.html',
    'extensions.html',
    'unit1.html',
    'unit2.html',
    'unit3.html',
    'unit4.html',
    'unit5.html'
  ].map(function (file) { return fs.readFileSync(path.join(root, file), 'utf8'); }).join('\n');
  [
    'SHORT EXCERPTS · PLAIN LANGUAGE · ONE QUESTION',
    'START WITH THIS UNIT OR VIEW ALL 27.',
    'FORTY-FIVE PEOPLE. ONE OFFICE. THEIR CHOICES STILL ECHO.',
    'START HERE. TRY IT. USE IT.',
    'USE ANYTIME',
    'GO FURTHER',
    'THREE BRANCHES. ONE CONSTITUTION. CONSTANT TENSION.'
  ].forEach(function (phrase) {
    if (studentInterface.toUpperCase().includes(phrase)) {
      errors.push('Student interface contains retired promotional phrasing: ' + phrase);
    }
  });

  const courseData = fs.readFileSync(path.join(root, 'course-data.js'), 'utf8');
  [
    'title: "Foundations of American Democracy"',
    'title: "Interactions Among Branches of Government"',
    'title: "Civil Liberties and Civil Rights"',
    'title: "American Political Ideologies and Beliefs"',
    'title: "Political Participation"',
    'question: "How did the Constitution shape democracy—and what did it leave unresolved?"',
    'question: "How do the branches shape and carry out policy?"',
    'question: "How should government balance freedom and order?"',
    'question: "How do political beliefs shape public policy?"',
    'question: "How can people influence government decisions?"'
  ].forEach(function (courseTerm) {
    if (!courseData.includes(courseTerm)) errors.push('Course outline is missing an official AP unit title or concise essential question: ' + courseTerm);
  });
  const glossaryData = fs.readFileSync(path.join(root, 'glossary-data.js'), 'utf8');
  const glossaryUnits = JSON.parse(glossaryData.slice(glossaryData.indexOf('['), glossaryData.lastIndexOf(']') + 1));
  const glossaryEntryCount = glossaryUnits.reduce(function (total, unit) {
    return total + Object.values(unit.groups).reduce(function (unitTotal, terms) {
      return unitTotal + terms.length;
    }, 0);
  }, 0);
  if (glossaryEntryCount < 400) errors.push('APG glossary must retain the full AP vocabulary library.');
  const glossaryAllEntries = glossaryUnits.flatMap(function (unit) { return Object.values(unit.groups).flat(); });
  const unit2Entries = Object.values(glossaryUnits[1].groups).flat();
  const unit2Terms = new Map(unit2Entries.map(function (entry) { return [entry[0], entry[1]]; }));
  [
    'Committee Chair', 'Markup', 'Committee of the Whole', 'Revenue Bill', 'Partisan Voting',
    'Polarization', 'Commander in Chief', 'Bargaining and Persuasion', 'Senate Confirmation',
    'Congressional Agenda', 'Government Corporation', 'Delegated Discretionary Authority',
    'Compliance Monitoring', 'Judicial Independence', 'Life Tenure', 'Court-Curbing', 'Power of the Purse'
  ].forEach(function (term) {
    if (!unit2Terms.has(term)) errors.push('Unit 2 glossary is missing current framework vocabulary: ' + term);
  });
  if (!unit2Terms.get('Line-Item Veto')?.includes('struck down the federal line-item veto in 1998') ||
      !unit2Terms.get('War Powers Resolution')?.includes('within 48 hours') ||
      !/Congress cannot override (?:it|this veto)/i.test(unit2Terms.get('Pocket Veto') || '')) {
    errors.push('Unit 2 glossary needs accurate explanations of line-item, pocket, and war-powers rules.');
  }
  const unitTerms = glossaryUnits.map(function (unit) {
    return new Map(Object.values(unit.groups).flat().map(function (entry) { return [entry[0], entry[1]]; }));
  });
  [0, 2, 3, 4].forEach(function (index) {
    const entries = Object.values(glossaryUnits[index].groups).flat();
    const names = entries.map(function (entry) { return entry[0].toLowerCase(); });
    if (new Set(names).size !== names.length) errors.push('Unit ' + (index + 1) + ' glossary contains duplicate term cards.');
  });
  [
    ['Article V', 0], ['Federalist No. 10', 0], ['Brutus No. 1', 0],
    ['First Amendment', 2], ['Second Amendment', 2], ['Fourth Amendment', 2],
    ['Fifth Amendment', 2], ['Sixth Amendment', 2], ['Eighth Amendment', 2],
    ['Letter from Birmingham Jail', 2], ['Political Values', 3],
    ['Voter Registration', 4], ['Selective Benefits', 4]
  ].forEach(function ([term, index]) {
    if (!unitTerms[index].has(term)) errors.push('Unit ' + (index + 1) + ' glossary is missing framework vocabulary: ' + term);
  });
  if (!unitTerms[0].get('Writ of Habeas Corpus')?.includes('bring a detained person before a judge') ||
      !unitTerms[0].get('Three-Fifths Compromise')?.includes('enslaved population') ||
      !unitTerms[2].get('Clear and Present Danger Test')?.includes('not the current standard') ||
      !unitTerms[3].get('Scientific Poll')?.includes('sound sampling method') ||
      !unitTerms[4].get('Citizens United')?.includes('did not remove limits on direct contributions')) {
    errors.push('Units 1, 3, 4, and 5 glossary definitions need framework-aligned accuracy updates.');
  }
  const wealthEntry = glossaryAllEntries.find(function (entry) { return entry[0] === 'The Wealth of Nations'; });
  if (!wealthEntry || wealthEntry[1] !== 'Adam Smith argues that self-interest and competition can organize economic activity through free markets, with limited government interference.') {
    errors.push('The Wealth of Nations glossary entry must use its document title and a concise student-facing definition.');
  }
  if (glossaryAllEntries.some(function (entry) { return entry[0] === 'Adam Smith / The Wealth of Nations'; })) {
    errors.push('The glossary must not file the Wealth of Nations under the author as a slashed compound label.');
  }
  const articlesEntries = glossaryAllEntries.filter(function (entry) { return /^articles of confederation(?: and perpetual union)?$/i.test(entry[0]); });
  if (articlesEntries.length !== 1 || articlesEntries[0][0] !== 'Articles of Confederation' || !articlesEntries[0][1].includes('Articles of Confederation and Perpetual Union') || !articlesEntries[0][2].includes('1.2') || !articlesEntries[0][2].includes('1.3')) {
    errors.push('The Articles of Confederation glossary entry must combine its formal title and preserve both topic references.');
  }
  const amicusEntries = glossaryAllEntries.filter(function (entry) { return /^amicus curiae(?: brief)?$/i.test(entry[0]); });
  if (amicusEntries.length !== 1 || amicusEntries[0][0] !== 'Amicus Curiae Brief' || !amicusEntries[0][1].includes('friend of the court') || !amicusEntries[0][2].includes('2.5') || !amicusEntries[0][2].includes('5.3')) {
    errors.push('Amicus Curiae must appear as one glossary entry with both topic references.');
  }
  const federalSystemEntries = glossaryAllEntries.filter(function (entry) { return /^federal(?:ism| system)$/i.test(entry[0]); });
  if (federalSystemEntries.length !== 1 || federalSystemEntries[0][0] !== 'Federalism' || !federalSystemEntries[0][1].includes('federal system') || !federalSystemEntries[0][2].includes('1.2') || !federalSystemEntries[0][2].includes('1.7')) {
    errors.push('Federalism and Federal System must share one glossary entry with both topic references.');
  }
  const suffrageEntries = glossaryAllEntries.filter(function (entry) { return /^(?:franchise \(or suffrage\)|suffrage)$/i.test(entry[0]); });
  if (suffrageEntries.length !== 1 || suffrageEntries[0][0] !== 'Suffrage' || !suffrageEntries[0][1].includes('franchise')) {
    errors.push('Franchise and Suffrage must share one glossary entry.');
  }
  if (glossaryAllEntries.some(function (entry) { return entry[0] === 'Confedral System'; }) || !glossaryAllEntries.some(function (entry) { return entry[0] === 'Confederal System'; })) {
    errors.push('The glossary must spell Confederal System correctly.');
  }
  if (glossaryAllEntries.some(function (entry) { return /\b(?:EK|LO)\s+\d/i.test(entry[1]); })) {
    errors.push('Student glossary definitions must not expose AP framework or learning-objective codes.');
  }
  const dataCoreSource = fs.readFileSync(path.join(root, 'data-core.js'), 'utf8');
  const legacyGlossaryStart = dataCoreSource.indexOf('const GLOSSARY_UNITS = window.APG_GLOSSARY_UNITS || [');
  const legacyGlossaryEnd = dataCoreSource.indexOf('\n];', legacyGlossaryStart);
  let legacyGlossary = '';
  if (legacyGlossaryStart < 0 || legacyGlossaryEnd < 0) {
    errors.push('The AP study-tools glossary data could not be located for audit.');
  } else {
    legacyGlossary = dataCoreSource.slice(legacyGlossaryStart, legacyGlossaryEnd);
    if (/\b(?:EK|LO)\s+\d/i.test(legacyGlossary)) errors.push('AP study-tools glossary definitions must not expose framework codes.');
    if (legacyGlossary.includes('Adam Smith / The Wealth of Nations')) errors.push('AP study-tools glossary must use the document title for The Wealth of Nations.');
  }
  const apTools = fs.readFileSync(path.join(root, 'ap-tools.html'), 'utf8');
  const glossaryScript = apTools.indexOf('src="glossary-data.js');
  const dataCoreScript = apTools.indexOf('src="data-core.js');
  if (glossaryScript < 0 || dataCoreScript < 0 || glossaryScript > dataCoreScript ||
      !dataCoreSource.includes('const GLOSSARY_UNITS = window.APG_GLOSSARY_UNITS || [')) {
    errors.push('AP study tools must load the canonical course glossary before their application data.');
  }
  if ((legacyGlossary.match(/\['Articles of Confederation(?: and Perpetual Union)?'/g) || []).length !== 1 || (legacyGlossary.match(/\['Amicus Curiae(?: Brief)?'/g) || []).length !== 1) {
    errors.push('AP study-tools glossary must use the combined Articles and Amicus Curiae entries.');
  }
  if ((legacyGlossary.match(/\['Federalism'/g) || []).length !== 1 || legacyGlossary.includes("['Federal System'") || legacyGlossary.includes("['Confedral System'") || (legacyGlossary.match(/\['Suffrage'/g) || []).length !== 1 || legacyGlossary.includes("['Franchise (or Suffrage)'") || !legacyGlossary.includes("['Confederal System'")) {
    errors.push('AP study-tools glossary must consolidate federal-system and suffrage synonyms and correct Confederal System.');
  }
  if (!courseData.includes('["Political Action Committee (PAC)", "PAC"') || courseData.includes('["Political action committee", "PAC"')) {
    errors.push('The site glossary must combine the political action committee title and acronym.');
  }
  if (!courseData.includes('["Civil Liberties", "L"') || courseData.includes('["Civil liberty", "L"') || !courseData.includes('["Civil Rights", "="') || courseData.includes('["Civil right", "="')) {
    errors.push('Civil liberty and civil right starter terms must use the same canonical labels as the full glossary.');
  }
  if (!courseData.includes('["Agenda setting", "A",')) errors.push('Agenda setting must use its initial, not a numeric topic marker, as its glossary card symbol.');
  if (!homepageApp.includes('replace(/^(?:a|an|the)\\s+/i, "")')) errors.push('Glossary terms beginning with an article must sort by the next word.');
  const federalismTerms = Object.fromEntries(glossaryUnits[0].groups.Federalism.map(function (entry) { return [entry[0], entry[1]]; }));
  const expectedFederalismTerms = {
    'Federalism': "A federal system divides governing authority between national and state governments, each with some independent powers and other powers they share.",
    'National Government': "The government of the entire United States.",
    'State Government': "The government of an individual state.",
    'Enumerated Powers': "Powers written into the Constitution, such as Congress’s powers to tax, borrow money, regulate interstate commerce, and raise armed forces.",
    'Reserved Powers': "Powers the Constitution neither delegates to the national government nor prohibits to the states. The Tenth Amendment reserves them to the states or the people.",
    'Concurrent Powers': "Powers shared by national and state governments, such as taxing, borrowing, creating courts, and making and enforcing laws.",
    'Tenth Amendment': "The amendment reserving powers not delegated to the United States and not prohibited to the states to the states or the people. It does not cancel powers actually granted to the national government.",
    'Supremacy Clause': "The Constitution, valid federal laws, and treaties take precedence over conflicting state law. Federal action must rest on constitutional authority to be supreme.",
    'Necessary and Proper Clause': "The clause allowing Congress to choose reasonable means to carry out its enumerated powers. It supports implied powers, not a general power to legislate on any subject.",
    'Implied Powers': "Powers not listed word for word in the Constitution but reasonably connected to carrying out an enumerated power. The Necessary and Proper Clause supports these powers.",
    'Commerce Clause': "The clause giving Congress authority to regulate interstate commerce. Courts interpret how closely an activity must connect to commerce across state lines.",
    'Commerce': "Buying, selling, and exchanging goods and services.",
    'Judicial Review': "The power of courts to determine whether government actions violate the Constitution.",
    'Grants-in-Aid': "Federal money given to state or local governments for public programs.",
    'Categorical Grants': "Federal funding for a specific purpose with detailed conditions, giving the national government more control over how states use the money.",
    'Block Grants': "Federal funding for a broad policy area with fewer restrictions, giving states more discretion over how to meet local needs.",
    'Discretion': "Freedom to decide how something will be done or how money will be used.",
    'Federal Mandate': "A federal requirement that states take specified actions. Unlike a grant, which encourages action through funding, a mandate requires action through law.",
    'Unfunded Mandate': "A federal requirement without enough federal money to cover its cost.",
    'Full Faith and Credit Clause': "The Article IV clause requiring states to recognize one another’s public acts, records, and court decisions. It does not require states to adopt identical laws.",
    'Privileges and Immunities Clause': "The Article IV clause generally preventing a state from denying citizens of other states basic rights or important economic opportunities simply because they come from elsewhere. Some resident–nonresident distinctions remain allowed.",
    'Extradition': "Returning a person charged with a crime to the state with authority to handle the case after a proper demand. Crossing a state line does not erase the charge.",
    'Stakeholder': "A person or group affected by or interested in a policy.",
    'Access Point': "A place where a person or group can try to influence a government decision. Access creates an opportunity to be heard, not a guaranteed result.",
    'Multiple Access Points': "The different institutions and levels of government through which people and groups can try to influence policy. They create opportunities for participation as well as places where proposals can be delayed or stopped.",
    'Policy Variation': 'Differences in state policies that allow responses to local conditions and experimentation but can also produce unequal rules, benefits, or protections across state lines.'
  };
  Object.entries(expectedFederalismTerms).forEach(function ([term, definition]) {
    if (federalismTerms[term] !== definition) errors.push('Unit 1 federalism glossary entry missing or changed: ' + term);
  });
  ['McCulloch v. Maryland', 'United States v. Lopez'].forEach(function (caseName) {
    if (federalismTerms[caseName]) errors.push('Required case should remain a case resource, not a federalism vocabulary entry: ' + caseName);
  });
  [
    '["Natural rights", "N", "Rights every person has simply because they are human, including life and liberty."',
    '["Social contract", "S", "People agree to give government authority in exchange for order and protection of their rights."',
    '["Popular sovereignty", "P", "The people are the source of government power."',
    '["Limited government", "L", "Government power is restricted by law and cannot be absolute."',
    '["Consent of the governed", "✓", "Government may rule only because the people authorize it."',
    '["Republicanism", "R", "People govern through elected representatives. Representation means those officials speak and act for people who cannot all make national policy directly."',
    '["Equality", "=", "People have equal political rights. No person is naturally entitled to rule others."',
    '["Participatory democracy", "P", "A model emphasizing broad and direct citizen involvement in political decisions."',
    '["Pluralist democracy", "P", "A model in which organized groups compete to influence public policy."',
    '["Elite democracy", "E", "A model in which elected leaders and influential minorities exercise substantial policy influence."',
    '["Representative democracy", "R", "A system in which citizens elect officials to make public decisions."',
    '["Political participation", "P", "Actions citizens take to influence government."',
    '["Faction", "F", "A group united by a shared interest that may conflict with the rights or interests of others."',
    '["Institutional filter", "I", "A constitutional structure that separates public preferences from immediate policy decisions."'
  ].forEach(function (entry) {
    if (!courseData.includes(entry)) errors.push('Core AP ideal changed or missing from the student glossary: ' + entry);
  });
  const apUnits = courseData.match(/id: "gov-[0-5]"/g) || [];
  if (apUnits.length !== 6) errors.push('APG shell must contain Unit 0 and AP Units 1–5.');
  [
    '0.1 — Class Is in Session',
    '0.2 — Read the Fine Print',
    '0.3 — Pack Your Field Guides',
    '0.4 — Government Takes the Stage',
    '0.5 — Portrait Day',
    '0.6 — The Court Is in Session',
    'Join Google Classroom, bookmark the course website, and join AP Classroom',
    'Complete the signed syllabus, Self-Guided Tour, and Civic Selfie',
    'Complete The Presidential Yearbook',
    'AP APPENDUM STUDY GUIDE',
    'AP ADDENDUM TEST',
    'CIVICS FIELD GUIDE TEST',
    'PROVE YOUR CASE',
    'MR. SMITH GOES TO WASHINGTON EXTENSION'
  ].forEach(function (content) {
    if (!courseData.includes(content)) errors.push('Primary Unit 0 content changed or missing: ' + content);
  });
  [
    'title: "JOIN GOOGLE CLASSROOM", note: "JOIN CODE: wxe36xms", url: "https://classroom.google.com/"',
    'title: "BOOKMARK COURSE WEBSITE"',
    'title: "SELF-GUIDED TOUR", url: "https://docs.google.com/document/d/1tPuBKdMDAK3NZwmKKrHXx-ALRhSJ53r2d0G-RaPkDFc/edit?tab=t.0"',
    'title: "AP CLASSROOM CHECK-IN", note: "1A: VYJN37 · 2B: 9RN33E", url: "https://myap.collegeboard.org/"'
  ].forEach(function (content) {
    if (!courseData.includes(content)) errors.push('Primary Unit 0 launch link changed or missing: ' + content);
  });
  const siteContent = fs.readFileSync(path.join(root, 'site-content.json'), 'utf8');
  if (!siteContent.includes('"self-guided-tour": "https://docs.google.com/document/d/1tPuBKdMDAK3NZwmKKrHXx-ALRhSJ53r2d0G-RaPkDFc/edit?tab=t.0"')) {
    errors.push('Published Self-Guided Tour URL changed or missing.');
  }
  if (!siteContent.includes('"civics-field-guide": "https://docs.google.com/document/d/1-xEhsGyKlaDogaCCvOtJV70IyeqFgpSwPo2H_wqkoOI/edit?tab=t.0"')) {
    errors.push('Published Civics Field Guide URL changed or missing.');
  }
  if (!courseData.includes('title: "AP APPENDUM STUDY GUIDE", url: "https://docs.google.com/document/d/12htrxeXMnU5NHfBzkLOXgG6jipT6KQMlK_TrbM6Z7gg/edit?tab=t.0"') ||
      !siteContent.includes('"ap-addendum": "https://docs.google.com/document/d/12htrxeXMnU5NHfBzkLOXgG6jipT6KQMlK_TrbM6Z7gg/edit?tab=t.0"') ||
      !siteContent.includes('"ap-addendum": true')) {
    errors.push('Published AP Addendum must be open with its assigned Google Doc URL.');
  }
  const parsedSiteContent = JSON.parse(siteContent);
  const expectedExitQuestionDraft = 'CASE CLOSED? ⚖\n• What case did your team investigate?\n• What did the Supreme Court decide?\n• Did the Court rule with you—or did you dissent?\n• Final call: Did the Court get it right? Why or why not? Use one fact from the case.';
  if (typeof parsedSiteContent.exitQuestion !== 'string' || parsedSiteContent.exitQuestionDraft !== expectedExitQuestionDraft) {
    errors.push('The exit ticket must have a question string (empty when closed) and preserve its Prove Your Case draft.');
  }
  const expectedUpcoming = [
    { title: '1.1 GUIDED NOTES', date: 'UNIT 1 · 1.1' },
    { title: 'DECLARATION ANNOTATION', date: 'UNIT 1 · 1.1' },
    { title: 'GETTYSBURG REDUX', date: 'UNIT 1 · 1.1' }
  ];
  if (JSON.stringify(parsedSiteContent.upcoming) !== JSON.stringify(expectedUpcoming)) {
    errors.push('Upcoming Assignments must reflect the three Unit 1.1 assignments.');
  }
  const expectedUnitUnlocks = { 'gov-0': false, 'gov-1': true, 'gov-2': true, 'gov-3': false, 'gov-4': false, 'gov-5': false };
  if (JSON.stringify(parsedSiteContent.unitUnlocks) !== JSON.stringify(expectedUnitUnlocks)) {
    errors.push('Unit 0 must be closed, Unit 1 must remain open, Unit 2 current, and later units locked.');
  }
  if (!fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('const displayUnits = [...data.units].sort((a, b) => (a.id === "gov-0") - (b.id === "gov-0"));') ||
      !fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('isClosedUnit ? "UNIT CLOSED"')) {
    errors.push('The Units page must place closed Unit 0 last and label it closed.');
  }
  [
    'ap-u2-overview', 'ap-u2-documents', 'ap-u2-cases', 'bill-journey', 'presidential-power', 'presidential-library-u2',
    'ap-u3-overview', 'ap-u3-documents', 'ap-u3-cases', 'rights-referee',
    'ap-u4-overview', 'ap-u4-documents', 'ap-polling',
    'ap-u5-overview', 'ap-u5-cases'
  ].forEach(function (resourceId) {
    if (parsedSiteContent.assignmentUnlocks[resourceId] !== false) errors.push('Later-course resource must remain locked: ' + resourceId);
  });
  if (parsedSiteContent.currentUnit !== 'gov-2') {
    errors.push('Unit 2 must be the current homepage unit.');
  }
  const unit2Landing = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const unit2DetailRenderer = unit2Landing.slice(
    unit2Landing.indexOf('if (id === "gov-2")'),
    unit2Landing.indexOf('const unitSources = document.createElement("section")')
  );
  const unit2ConceptPractice = fs.readFileSync(path.join(root, 'unit2-concept-practice.js'), 'utf8');
  const unit2ConceptPracticeHtml = fs.readFileSync(path.join(root, 'unit2-concept-practice.html'), 'utf8');
  const unit2Topic23Practice = fs.readFileSync(path.join(root, 'unit2-topic-23-concept-practice.js'), 'utf8');
  const unit2Topic23PracticeHtml = fs.readFileSync(path.join(root, 'unit2-topic-23-concept-practice.html'), 'utf8');
  const requiredTestCoverage = [
    'Federalist No. 57', 'Republicanism', 'Incumbency',
    'discretionary spending', 'mandatory spending', 'A comparison of the two chambers',
    'Adapted summary of James Madison, Federalist No. 57', 'question-stimulus'
  ];
  if ((unit2ConceptPractice.match(/prompt: "/g) || []).length !== 43 ||
      requiredTestCoverage.some(function (phrase) { return !unit2ConceptPractice.includes(phrase); }) ||
      !unit2ConceptPracticeHtml.includes('QUESTION 1 OF 43') ||
      !unit2ConceptPracticeHtml.includes('aria-valuemax="43"') ||
      !unit2ConceptPracticeHtml.includes('unit2-concept-practice.css?v=20261029-source-comparison-practice') ||
      !unit2ConceptPracticeHtml.includes('unit2-concept-practice.js?v=20261029-source-comparison-practice')) {
    errors.push('Topics 2.1–2.2 practice must cover the upcoming test topics with source and comparison practice, without image-dependent items, and report its 43-question progress accurately.');
  }
  const topic23Coverage = ['delegate', 'trustee', 'politico', 'Baker v. Carr', 'Shaw v. Reno', 'Federalist No. 10', 'reapportionment', 'redistricting', 'gerrymandering', 'party leader', 'gridlock'];
  if ((unit2Topic23Practice.match(/prompt: "/g) || []).length !== 25 ||
      topic23Coverage.some(function (phrase) { return !unit2Topic23Practice.toLowerCase().includes(phrase.toLowerCase()); }) ||
      !unit2Topic23PracticeHtml.includes('QUESTION 1 OF 25') ||
      !unit2Topic23PracticeHtml.includes('aria-valuemax="25"') ||
      !unit2Topic23PracticeHtml.includes('unit2-topic-23-concept-practice.js?v=20261112-shared-engine')) {
    errors.push('Topic 2.3 practice must cover representation models, districting concepts, required cases, and political behavior with accurate progress.');
  }
  const unitDetailMarkup = homepage.slice(homepage.indexOf('<section class="view" id="unit-detail"'), homepage.indexOf('<section class="view" id="foundations"'));
  if (unitDetailMarkup.includes('back-to-units') || unit2Landing.includes('getElementById("back-to-units")')) {
    errors.push('Unit detail pages must rely on the persistent Units navigation instead of a duplicate All Units button.');
  }
  if (!unit2Landing.includes('if (id === "gov-2")') ||
      !unit2Landing.includes('index.html?unit=2#words') ||
      !unit2Landing.includes('https://slides.com/westonrogers/decks/apg-u2') ||
      !unit2Landing.includes('unitResources.append(resourceSummary, resourceRow)') ||
      !unit2Landing.includes('container.append(header, pathHeading, lessonList, unitResources)') ||
      !unit2Landing.includes('resourceCount.textContent = "2 RESOURCES"') ||
      unit2Landing.includes('practiceTitle.textContent = "UNIT 2 CONCEPT PRACTICE"') ||
      !unit2Landing.includes('group.open = id === "gov-2" && number === "2.2"') ||
      !unit2Landing.includes('group.id = number === "2.1" ? "unit2-concept-practice" : `lesson-${number}`') ||
      !unit2Landing.includes('const isConceptPractice = resource.id === "u2-21-22-concept-practice" || resource.category === "concept-practice"') ||
      unit2Landing.includes('resourceItem.append(createCompletionStar(resource, unlocked), card)') ||
      !courseData.includes('id: "u2-21-22-concept-practice", title: "2.1 Two Houses, One Congress Concept Practice"') ||
      !courseData.includes('group: "Practice"') ||
      !courseData.includes('"2.2": [') ||
      !courseData.includes('id: "u2-202-guided-notes", title: "2.2 GUIDED NOTES · WHOSE CONGRESS?"') ||
      !courseData.includes('https://docs.google.com/document/d/1rDlqEEdjtR8hnBb6KR_jGlxya4Sgt4TjqVs-m95Pef4/edit?pli=1&tab=t.0#heading=h.pbzv3ae5cdsv') ||
      !courseData.includes('https://slides.com/westonrogers/apg-22-whose-congress') ||
      !courseData.includes('id: "u2-202-gerrymander-game", title: "GERRYMANDER", note: "A Voting District Puzzle Game"') ||
      !courseData.includes('https://gametheorytest.com/gerry/game/') ||
      !courseData.includes('url: "unit2-topic-23-concept-practice.html"') ||
      !unit2Landing.includes('className = "unit-lessons lesson-list unit-lesson-list"') ||
      !unit2Landing.includes('glossaryFilter = `gov-${requestedGlossaryUnit}`')) {
    errors.push('Unit 2 must keep quick resources separate, place lesson practice in the correct lesson groups, and open Lesson 2.2 by default.');
  }
  [
    ["2.1", "Two Houses, One Congress"],
    ["2.2", "Whose Congress?"],
    ["2.3", "The Energetic Executive"],
    ["2.4", "The Fourth Branch"],
    ["2.5", "The Least Dangerous?"]
  ].forEach(function ([number, title]) {
    if (!courseData.includes(`["${number}", "${title}"]`)) errors.push('Unit 2 lesson title is missing or out of sync: ' + number + ' — ' + title);
  });
  if (!courseData.includes('id: "u2-201-congress-key", title: "CONGRESS IN FOUR FRAMES"') ||
      !courseData.includes('url: "unit2-congress-in-four-frames.html", category: "guided-notes"') ||
      !courseData.includes('id: "u2-201-guided-notes", title: "2.1 GUIDED NOTES"') ||
      !courseData.includes('https://docs.google.com/document/d/1aldBSNJylpZtq3e2y8C4PKA5YEew7t3VARyFD80CkVU/edit?tab=t.0#heading=h.ysjymt4wwmxa') ||
      !courseData.includes('id: "u2-201-lesson-slides", title: "2.1 LESSON SLIDES"') ||
      !courseData.includes('https://slides.com/westonrogers/apg-21-two-houses-one-congress') ||
      !courseData.includes('id: "u2-201-bill-to-law-notes", title: "FROM BILL TO LAW"') ||
      !courseData.includes('url: "assets/handouts/unit2/from-bill-to-law.pdf", category: "guided-notes"') ||
      !fs.existsSync(path.join(root, 'assets/handouts/unit2/from-bill-to-law.pdf')) ||
      !courseData.includes('id: "u2-201-follow-the-money-notes", title: "FOLLOW THE MONEY"') ||
      !courseData.includes('url: "assets/handouts/unit2/follow-the-money.pdf", category: "guided-notes"') ||
      !fs.existsSync(path.join(root, 'assets/handouts/unit2/follow-the-money.pdf')) ||
      !courseData.includes('"2.1": [') ||
      !unit2Landing.includes('const lessonResources = unit.lessonResources?.[number] || []') ||
      !unit2Landing.includes('const groupTitle = resource.group || "Guided Notes & Practice"') ||
      !unit2Landing.includes('rowTitle.textContent = groupTitle.toUpperCase()') ||
      !courseData.includes('group: "Guided Notes & Handouts"') ||
      !courseData.includes('group: "Lesson Slides"') ||
      !courseData.includes('group: "Focused Lessons"') ||
      !courseData.includes('note: "FOCUSED LESSON · PDF"') ||
      !courseData.includes('group: "Practice"') ||
      courseData.includes('group: "Review & Answer Key"') ||
      !courseData.includes('note: "GUIDED NOTES · ANSWER KEY · 4 DIAGRAMS", group: "Guided Notes & Handouts"') ||
      unit2DetailRenderer.includes('unit-resource-concept-practice') ||
      !unit2Landing.includes('count.textContent = `${lessonResources.length} ${lessonResources.length === 1 ? "RESOURCE" : "RESOURCES"}`')) {
    errors.push('The Unit 2.1 notes, slides, PDFs, and Congress in Four Frames answer key must appear as counted lesson resources.');
  }
  if (!courseData.includes('question: "How did the Constitution shape democracy—and what did it leave unresolved?"')) {
    errors.push('Unit 1 essential question is missing or incorrect.');
  }
  ['ap-u1-overview', 'ap-u1-documents', 'founding-power', 'federalism-map', 'constitution-explorer', 'madison-vs-brutus'].forEach(function (resourceId) {
    if (courseData.includes(`id: "${resourceId}"`) ||
        Object.hasOwn(parsedSiteContent.assignmentUnlocks, resourceId) ||
        Object.hasOwn(parsedSiteContent.assignmentUrls, resourceId)) {
      errors.push('Retired broad Unit 1 card must remain removed: ' + resourceId);
    }
  });
  const unit101Resources = {
    'u1-101-declaration': 'docs/declaration-of-independence.html',
    'u1-101-preamble': 'docs/constitution-preamble.html',
    'u1-101-gettysburg': 'docs/gettysburg-address.html',
    'u1-101-declaration-annotation': 'https://docs.google.com/document/d/1mo5aAq_GjYzHbtitMIpRZPDsaUxx3Fvbg-jzP_i5JEU/edit?tab=t.0',
    'u1-101-guided-notes': 'https://docs.google.com/document/d/1miD29ZfEz4ag8IvzqMLRSo9DRrfT2ItyPBD5pFr3AR0/edit?usp=sharing',
    'u1-101-democratic-ideals-review': 'https://wpr-creator.github.io/GOV/founding-ideals-review.html'
  };
  Object.entries(unit101Resources).forEach(function ([resourceId, url]) {
    if (parsedSiteContent.assignmentUnlocks[resourceId] !== true || parsedSiteContent.assignmentUrls[resourceId] !== url) {
      errors.push('Unit 1.1 resource must be open with its assigned URL: ' + resourceId);
    }
  });
  if (!courseData.includes('id: "u1-101-democratic-ideals-review", lesson: "1.1 — THE FOUNDING PROMISE", title: "DEMOCRATIC IDEALS REVIEW", note: "INTERACTIVE REVIEW", url: "https://wpr-creator.github.io/GOV/founding-ideals-review.html"')) {
    errors.push('The Democratic Ideals Review card is missing from Unit 1.1.');
  }
  const unit102Resources = {
    'u1-102-democracy-filtered': 'democracy-filtered.html',
    'u1-102-guided-notes': 'https://docs.google.com/document/d/1Aq_lAJypODHhX0IUcOTzjL4Olp8jVyIF95c-evf_6vs/edit?usp=sharing',
    'u1-102-federalist-10': 'docs/federalist-10.html',
    'u1-102-brutus-1': 'docs/brutus-1.html'
  };
  Object.entries(unit102Resources).forEach(function ([resourceId, url]) {
    if (parsedSiteContent.assignmentUnlocks[resourceId] !== true || parsedSiteContent.assignmentUrls[resourceId] !== url) {
      errors.push('Unit 1.2 resource must remain open with its assigned URL: ' + resourceId);
    }
  });
  if (!courseData.includes('id: "u1-102-guided-notes", lesson: "1.2 — DEMOCRACY, FILTERED", title: "1.2 GUIDED NOTES", note: "GUIDED NOTES", url: "' + unit102Resources['u1-102-guided-notes'] + '"')) {
    errors.push('Unit 1.2 Guided Notes card is missing or has the wrong URL.');
  }
  for (const [id, practice] of [
    ['u1-101-concept-practice', 'unit1-founding-promise-concept-practice'],
    ['u1-102-concept-practice', 'unit1-democracy-filtered-concept-practice']
  ]) {
    const url = 'reflecting-pool.html?practice=' + practice;
    if (!courseData.includes('id: "' + id + '"') ||
        parsedSiteContent.assignmentUnlocks[id] !== true ||
        parsedSiteContent.assignmentUrls[id] !== url) {
      errors.push('Missing open lesson Concept Practice: ' + id);
    }
  }
  const unit103Resources = {
    'u1-103-history-lesson': 'history-lesson.html',
    'u1-103-guided-notes': 'https://docs.google.com/document/d/1zQTQgg852JUmoB1uvhUK9JC4G8Z-wM90IRSutxl4QUs/edit?tab=t.0#heading=h.5rj5ikozzn3j',
    'u1-103-articles': 'docs/articles-of-confederation.html',
    'u1-103-constitution': 'docs/constitution.html'
  };
  Object.entries(unit103Resources).forEach(function ([resourceId, url]) {
    if (parsedSiteContent.assignmentUnlocks[resourceId] !== true || parsedSiteContent.assignmentUrls[resourceId] !== url) {
      errors.push('Unit 1.3 resource must be open with its assigned URL: ' + resourceId);
    }
  });
  [
    'id: "u1-103-history-lesson", lesson: "1.3 — THE HISTORY LESSON"',
    'id: "u1-103-guided-notes", lesson: "1.3 — THE HISTORY LESSON", title: "1.3 GUIDED NOTES"',
    'id: "u1-103-articles", lesson: "1.3 — THE HISTORY LESSON"',
    'id: "u1-103-constitution", lesson: "1.3 — THE HISTORY LESSON"',
    'id: "u1-102-federalist-10", lesson: "1.2 — DEMOCRACY, FILTERED"',
    'id: "u1-102-brutus-1", lesson: "1.2 — DEMOCRACY, FILTERED"'
  ].forEach(function (requiredCard) {
    if (!courseData.includes(requiredCard)) errors.push('Unit 1 lesson card is missing: ' + requiredCard);
  });
  if (courseData.includes('id: "u1-103-madison-brutus"') ||
      Object.prototype.hasOwnProperty.call(parsedSiteContent.assignmentUnlocks, 'u1-103-madison-brutus') ||
      Object.prototype.hasOwnProperty.call(parsedSiteContent.assignmentUrls, 'u1-103-madison-brutus')) {
    errors.push('The Madison vs. Brutus activity card must remain removed from Unit 1.');
  }
  if (!courseData.includes('id: "u1-104-changing-constitution", lesson: "1.4 — AMBITION CHECKS AMBITION", title: "ARTICLE V EXPLAINED", note: "INTERACTIVE ACTIVITY", category: "guided-notes", url: "changing-the-constitution.html"') ||
      parsedSiteContent.assignmentUnlocks['u1-104-changing-constitution'] !== true ||
      parsedSiteContent.assignmentUrls['u1-104-changing-constitution'] !== 'changing-the-constitution.html' ||
      !courseData.includes('id: "u1-104-guided-notes", lesson: "1.4 — AMBITION CHECKS AMBITION", title: "1.4 GUIDED NOTES", note: "GUIDED NOTES", category: "guided-notes", url: "https://docs.google.com/document/d/1CVG72iOlvr0ruEF0qR5exUA79S7AkepZXXi6xkloRpI/edit?tab=t.0#heading=h.9ydiq983ft3c"') ||
      parsedSiteContent.assignmentUnlocks['u1-104-guided-notes'] !== true ||
      parsedSiteContent.assignmentUrls['u1-104-guided-notes'] !== 'https://docs.google.com/document/d/1CVG72iOlvr0ruEF0qR5exUA79S7AkepZXXi6xkloRpI/edit?tab=t.0#heading=h.9ydiq983ft3c' ||
      !courseData.includes('id: "u1-104-federalist-51", lesson: "1.4 — AMBITION CHECKS AMBITION", title: "FEDERALIST NO. 51", note: "READ THE TEXT", category: "reading", visualType: "foundational-text", url: "docs/federalist-51.html"') ||
      parsedSiteContent.assignmentUnlocks['u1-104-federalist-51'] !== true ||
      parsedSiteContent.assignmentUrls['u1-104-federalist-51'] !== 'docs/federalist-51.html' ||
      courseData.includes('id: "u1-103-changing-constitution"')) {
    errors.push('Lesson 1.4 must contain Article V Explained, locked Guided Notes, and Federalist No. 51.');
  }
  if (!courseData.includes('id: "u1-103-history-lesson"') ||
      courseData.includes('homepageAction: true, url: "history-lesson.html"') ||
      !fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('lessonAction.hidden = true')) {
    errors.push('The homepage must show only the current Unit 1 button, not a History Lesson shortcut.');
  }
  const articleVHtml = fs.readFileSync(path.join(root, 'changing-the-constitution.html'), 'utf8');
  const articleVCss = fs.readFileSync(path.join(root, 'changing-the-constitution.css'), 'utf8');
  if (!articleVHtml.includes('<strong>AN AMENDMENT</strong> is an official change or addition to the Constitution.') ||
      !articleVHtml.includes('Only <strong>27 AMENDMENTS</strong> have been ratified')) {
    errors.push('Change the Unchangeable must define amendment and explain that only 27 have been ratified.');
  }
  [
    'ARTICLE V', 'TWO-THIRDS', 'THREE-FOURTHS', 'ARTICLES OF CONFEDERATION',
    'TWO-THIRDS PROPOSED', 'THREE-FOURTHS RATIFIED',
    'data-proposal="congress"', 'data-proposal="states"',
    'data-ratification="legislatures"', 'data-ratification="conventions"'
  ].forEach(function (requiredText) {
    if (!articleVHtml.includes(requiredText)) errors.push('Change the Unchangeable is missing: ' + requiredText);
  });
  ['id="threshold-wall"', 'data-wall="house"', 'data-wall="senate"', 'data-wall="states"', 'id="reveal-process"', 'class="comic-panel opening gated-info"'].forEach(function (requiredText) {
    if (!articleVHtml.includes(requiredText)) errors.push('Article V threshold challenge is missing: ' + requiredText);
  });
  const articleVScript = fs.readFileSync(path.join(root, 'changing-the-constitution.js'), 'utf8');
  if (!articleVScript.includes('wallAnswers = { house: 290, senate: 67, states: 38 }') ||
      !articleVScript.includes('clearedWalls.size !== 3') ||
      !articleVScript.includes('revealProcess')) {
    errors.push('Article V must make students clear the House, Senate, and state threshold challenge before revealing the process.');
  }
  if (!articleVCss.includes('prefers-reduced-motion')) {
    errors.push('Change the Unchangeable must support reduced motion.');
  }
  [
    'Two-thirds means at least 290',
    'means 34 states must',
    'three-fourths means <strong>38 states</strong>'
  ].forEach(function (prematureAnswer) {
    if (articleVHtml.includes(prematureAnswer) || fs.readFileSync(path.join(root, 'changing-the-constitution.js'), 'utf8').includes(prematureAnswer)) {
      errors.push('Article V setup reveals an answer before the student chooses: ' + prematureAnswer);
    }
  });
  if (articleVHtml.includes('articles-test') || articleVHtml.includes('data-articles=')) {
    errors.push('The redundant Articles of Confederation test must remain removed.');
  }
  ['Article V', 'Ratification', 'Supermajority', 'Unanimity'].forEach(function (term) {
    if (!glossaryData.includes('"' + term + '"')) errors.push('Unit 1 glossary is missing ' + term + '.');
  });
  const historyLesson = fs.readFileSync(path.join(root, 'history-lesson.html'), 'utf8');
  ['SEVEN PARTS OF THE STORY', 'A STRONGER GOVERNMENT WITH LIMITS', 'ONE PROBLEM LED TO THE NEXT',
    'history-reader.html?topic=independence', 'history-reader.html?topic=articles', 'history-reader.html?topic=crisis',
    'history-reader.html?topic=convention', 'history-reader.html?topic=compromises', 'history-reader.html?topic=debate',
    'history-reader.html?topic=rights', 'DIVIDED POWER'].forEach(function (requiredText) {
    if (!historyLesson.includes(requiredText)) errors.push('The History Lesson hub is missing: ' + requiredText);
  });
  if ((historyLesson.match(/class="section-card"/g) || []).length !== 7) {
    errors.push('The History Lesson hub must contain exactly seven section cards.');
  }
  ['PRESENTER VIEW', 'TEACH THE WHOLE STORY', '10 SLIDES · OPENING + BIG IDEAS + KEY POINTS', 'history-presenter.html?slide=1'].forEach(function (requiredText) {
    if (!historyLesson.includes(requiredText)) errors.push('The History Lesson presenter launch is missing: ' + requiredText);
  });
  const historyPresenter = fs.readFileSync(path.join(root, 'history-presenter.html'), 'utf8');
  const historyPresenterScript = fs.readFileSync(path.join(root, 'history-presenter.js'), 'utf8');
  ['history-reader-data.js?v=20260910-compromises', 'history-presenter.css?v=20260910-opening-slides', 'history-presenter.js?v=20260910-opening-slides', 'slide-title', 'slide-big-idea', 'slide-key-points', 'fullscreen-button', 'slide-dots',
    'LESSON 1.3', 'HOW MANY OF YOU HAVE STRICT PARENTS?', 'Now imagine moving away to <strong>SDSU</strong>.', 'total freedom feels amazing.',
    'Would you move back home and accept your parents’ rules—or what would you do?', 'THINK · PAIR · SHARE', 'assets/history-lesson/statue-liberty-hook.png',
    'FROM ONE EXTREME TO ANOTHER', 'Total freedom sounded perfect—until having almost no rules created new problems.',
    'ARTICLES OF CONFEDERATION', 'CONSTITUTION AND RATIFICATION'].forEach(function (requiredText) {
    if (!historyPresenter.includes(requiredText)) errors.push('The AP History presenter is missing: ' + requiredText);
  });
  if (!fs.existsSync(path.join(root, 'assets/history-lesson/statue-liberty-hook.png'))) {
    errors.push('The History Lesson hook is missing its Statue of Liberty artwork.');
  }
  ['ArrowRight', 'ArrowLeft', 'PageDown', 'Home', 'End', 'requestFullscreen', 'slide.type === "section"', 'section.title', 'section.bigIdea', 'section.presenterPoints', 'openingSlides'].forEach(function (requiredText) {
    if (!historyPresenterScript.includes(requiredText)) errors.push('The AP History presenter behavior is missing: ' + requiredText);
  });
  const historyReader = fs.readFileSync(path.join(root, 'history-reader.html'), 'utf8');
  const historyReaderData = fs.readFileSync(path.join(root, 'history-reader-data.js'), 'utf8');
  const historyReaderScript = fs.readFileSync(path.join(root, 'history-reader.js'), 'utf8');
  ['THE STORY IN FOUR PARTS', 'ACADEMIC VOCABULARY', 'glossary-data.js', 'section-documents'].forEach(function (requiredText) {
    if (!historyReader.includes(requiredText)) errors.push('The History Lesson reader is missing: ' + requiredText);
  });
  ['independence:', 'articles:', 'crisis:', 'convention:', 'compromises:', 'debate:', 'rights:', 'bigIdea:', 'vocabulary:', 'notes:', 'teach:'].forEach(function (field) {
    if (!historyReaderData.includes(field)) errors.push('History reader data is missing: ' + field);
  });
  ['THE GREAT COMPROMISE', 'COMPROMISES OVER SLAVERY', 'THE ELECTORAL COLLEGE', 'THE AMENDMENT PROCESS',
    'presenterPoints: ["THE GREAT COMPROMISE", "COMPROMISES PROTECTED SLAVERY", "THE ELECTORAL COLLEGE"'].forEach(function (requiredText) {
    if (!historyReaderData.includes(requiredText)) errors.push('The constitutional compromises sequence is missing: ' + requiredText);
  });
  ['window.APG_GLOSSARY_UNITS', 'docs/declaration-of-independence.html', 'docs/articles-of-confederation.html',
    'docs/constitution.html', 'docs/federalist-10.html', 'docs/brutus-1.html', 'docs/bill-of-rights.html',
    'TEACHING POINT ${index + 1} OF 4', 'ON YOUR GUIDED NOTES', 'CAN YOU EXPLAIN IT?'].forEach(function (requiredText) {
    if (!historyReaderScript.includes(requiredText)) errors.push('The AP History reader integration is missing: ' + requiredText);
  });
  ['history-research.html', 'history-research.js', 'history-research-data.js'].forEach(function (retiredFile) {
    if (fs.existsSync(path.join(root, retiredFile))) errors.push('Retired History Lesson investigation file is still present: ' + retiredFile);
  });
  const historySectionPages = ['articles', 'challenges', 'convention', 'compromises', 'debate', 'ratification'];
  historySectionPages.forEach(function (section) {
    const file = `history-${section}.html`;
    const page = fs.readFileSync(path.join(root, file), 'utf8');
    if (!page.includes(`data-section="${section}"`) || !page.includes('TEACH THIS SECTION') ||
        !page.includes('history-section-data.js') || !page.includes('glossary-data.js')) {
      errors.push('History Lesson teaching page is incomplete: ' + file);
    }
  });
  const historySectionData = fs.readFileSync(path.join(root, 'history-section-data.js'), 'utf8');
  const historySectionScript = fs.readFileSync(path.join(root, 'history-section.js'), 'utf8');
  ['claim:', 'background:', 'facts:', 'chain:', 'evidence:', 'vocabulary:', 'documents:', 'teach:', 'question:'].forEach(function (field) {
    if (!historySectionData.includes(field)) errors.push('History teaching-page data is missing field: ' + field);
  });
  if (!historySectionScript.includes('window.APG_GLOSSARY_UNITS') || !historySectionScript.includes('className = "glossary-term"')) {
    errors.push('History teaching pages must use the canonical course glossary.');
  }
  const unitResourceAppCode = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const unitResourceStyles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  ['NOTES & HANDOUTS', 'LESSON SLIDES', 'ACTIVITIES & PROJECTS', 'READINGS & CASES', 'PRACTICE', 'ASSESSMENTS'].forEach(function (rowLabel) {
    if (!unitResourceAppCode.includes(`label: "${rowLabel}"`)) errors.push('Lesson resource row is missing: ' + rowLabel);
  });
  if (!unitResourceAppCode.includes('if (!categoryResources.length) return;') ||
      !unitResourceAppCode.includes('if (category.key === "guided-notes")') ||
      !unitResourceAppCode.includes('Number(bIsNotes) - Number(aIsNotes)') ||
      !unitResourceAppCode.includes('const group = document.createElement("details")') ||
      !unitResourceAppCode.includes('const groupSummary = document.createElement("summary")') ||
      !unitResourceAppCode.includes('lesson === "CONCEPT PRACTICE" ? `${unit.number.toUpperCase()} CONCEPT PRACTICE` : lesson') ||
      !unitResourceAppCode.includes('lessonA.localeCompare(lessonB, undefined, { numeric: true })') ||
      !unitResourceAppCode.includes('target.open = true') ||
      !unitResourceAppCode.includes('resourceType.includes("INTERACTIVE")') ||
      !unitResourceAppCode.includes('resourceType.includes("PRACTICE")') ||
      !unitResourceAppCode.includes('resourceType.includes("REVIEW")') ||
      !unitResourceStyles.includes('.unit-resource-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));') ||
      !unitResourceStyles.includes('.unit-resource { min-height: 68px;') ||
      !unitResourceStyles.includes('text-align: left;') ||
      unitResourceAppCode.includes('unit-resource-item-centered') ||
      unitResourceAppCode.includes('JUMP TO A LESSON') ||
      unitResourceAppCode.includes('className = "lesson-jump"')) {
    errors.push('Lesson rows must hide empty categories, put Guided Notes first, use two columns, and omit the lesson-jump menu.');
  }
  const unit1ConceptPractice = fs.readFileSync(path.join(root, 'unit1-concept-practice.html'), 'utf8');
  const unit1ConceptScript = fs.readFileSync(path.join(root, 'unit1-concept-practice.js'), 'utf8');
  ['1.1–1.2<br><span>CONCEPT PRACTICE</span>', 'Choose the idea that best fits each example.', 'QUESTION 1', 'NEXT QUESTION →'].forEach(function (requiredText) {
    if (!unit1ConceptPractice.includes(requiredText)) errors.push('Unit 1 Concept Practice is missing: ' + requiredText);
  });
  if ((unit1ConceptScript.match(/lesson: "/g) || []).length !== 42 ||
      !unit1ConceptScript.includes('NATURAL RIGHTS') ||
      !unit1ConceptScript.includes('EQUALITY') ||
      !unit1ConceptScript.includes('Sovereignty is the source; consent is authorization.') ||
      !unit1ConceptScript.includes('Rights → government → consent → limits → representation') ||
      !unit1ConceptScript.includes('PARTICIPATORY DEMOCRACY') ||
      !unit1ConceptScript.includes('FEDERALIST NO. 10') ||
      !unit1ConceptScript.includes('CLUSTER 4 · BUILD AN ARGUMENT') ||
      !unit1ConceptScript.includes('REFERENDUM') ||
      !unit1ConceptScript.includes('resources can shape access') ||
      !unit1ConceptScript.includes('crypto.getRandomValues') ||
      !unit1ConceptScript.includes('sessionQuestions = buildSessionQuestions()') ||
      unit1ConceptScript.includes('Math.random')) {
    errors.push('Unit 1 Concept Practice must keep all 42 assessment-aligned questions spanning Topics 1.1 and 1.2.');
  }
  const historyConceptPractice = fs.readFileSync(path.join(root, 'unit1-history-concept-practice.html'), 'utf8');
  const historyConceptScript = fs.readFileSync(path.join(root, 'unit1-history-concept-practice.js'), 'utf8');
  if (!historyConceptPractice.includes('TOPICS 1.3–1.5') ||
      !historyConceptPractice.includes('1.3–1.5<br><span>CONCEPT PRACTICE</span>') ||
      !historyConceptPractice.includes('unit1-history-concept-practice.js?v=20260910') ||
      (historyConceptScript.match(/lesson:/g) || []).length !== 33 ||
      !historyConceptScript.includes('SHAYS’ REBELLION') ||
      !historyConceptScript.includes('GREAT COMPROMISE') ||
      !historyConceptScript.includes('Three-Fifths Compromise') ||
      !historyConceptScript.includes('ELECTORAL COLLEGE') ||
      !historyConceptScript.includes('ARTICLE V') ||
      !historyConceptScript.includes('crypto.getRandomValues') ||
      historyConceptScript.includes('Math.random')) {
    errors.push('Topics 1.3–1.5 Concept Practice must keep all 33 assessment-aligned, randomized questions.');
  }
  if (!courseData.includes('id: "u1-103-105-concept-practice", lesson: "CONCEPT PRACTICE", title: "1.3 The History Lesson Concept Practice", note: "PRACTICE · IMMEDIATE FEEDBACK"') ||
      parsedSiteContent.assignmentUnlocks['u1-103-105-concept-practice'] !== true ||
      parsedSiteContent.assignmentUrls['u1-103-105-concept-practice'] !== 'unit1-history-concept-practice.html') {
    errors.push('Topics 1.3–1.5 Concept Practice must be open in the Unit 1 Concept Practice row.');
  }
  const topic16Practice = fs.readFileSync(path.join(root, 'unit1-topic-16-concept-practice.html'), 'utf8');
  const topic16Script = fs.readFileSync(path.join(root, 'unit1-topic-16-concept-practice.js'), 'utf8');
  if (!topic16Practice.includes('1.6<br><span>CONCEPT PRACTICE</span>') ||
      !topic16Practice.includes('unit1-topic-16-concept-practice.js?v=20260913') ||
      (topic16Script.match(/lesson:/g) || []).length !== 28 ||
      !topic16Script.includes('SEPARATION OF POWERS') ||
      !topic16Script.includes('CHECKS AND BALANCES') ||
      !topic16Script.includes('POWER OF THE PURSE') ||
      !topic16Script.includes('BICAMERALISM') ||
      !topic16Script.includes('FEDERALIST NO. 51') ||
      !topic16Script.includes('crypto.getRandomValues') || topic16Script.includes('Math.random') ||
      !courseData.includes('id: "u1-16-concept-practice", lesson: "CONCEPT PRACTICE", title: "1.4 Ambition Checks Ambition Concept Practice"') ||
      parsedSiteContent.assignmentUnlocks['u1-16-concept-practice'] !== true ||
      parsedSiteContent.assignmentUrls['u1-16-concept-practice'] !== 'unit1-topic-16-concept-practice.html') {
    errors.push('Topic 1.6 Concept Practice must keep all 28 assessment-aligned, randomized questions and remain open.');
  }
  const topic1719Practice = fs.readFileSync(path.join(root, 'unit1-topic-17-19-concept-practice.html'), 'utf8');
  const topic1719Script = fs.readFileSync(path.join(root, 'unit1-topic-17-19-concept-practice.js'), 'utf8');
  if (!topic1719Practice.includes('1.7–1.9<br><span>CONCEPT PRACTICE</span>') ||
      !topic1719Practice.includes('unit1-topic-17-19-concept-practice.js?v=20260918') ||
      (topic1719Script.match(/lesson:/g) || []).length !== 37 ||
      !topic1719Script.includes('MCCULLOCH v. MARYLAND') ||
      !topic1719Script.includes('UNITED STATES v. LOPEZ') ||
      !topic1719Script.includes('BLOCK GRANTS') ||
      !topic1719Script.includes('UNFUNDED MANDATES') ||
      !topic1719Script.includes('crypto.getRandomValues') || topic1719Script.includes('Math.random') ||
      !courseData.includes('id: "u1-17-19-concept-practice", lesson: "CONCEPT PRACTICE", title: "1.5 …but a composition of both. Concept Practice"') ||
      parsedSiteContent.assignmentUnlocks['u1-17-19-concept-practice'] !== true ||
      parsedSiteContent.assignmentUrls['u1-17-19-concept-practice'] !== 'unit1-topic-17-19-concept-practice.html') {
    errors.push('Topics 1.7–1.9 Concept Practice must keep all 37 assessment-aligned, randomized questions and remain open.');
  }
  const unit105GuidedNotesUrl = 'https://docs.google.com/document/d/1IY5uFpgcX44exOioGEW4v9htJZGOkj87WntMy735lwY/edit?usp=sharing';
  if (!courseData.includes('id: "u1-105-guided-notes", lesson: "1.5 — ...BUT A COMPOSITION OF BOTH.", title: "1.5 GUIDED NOTES", note: "GUIDED NOTES", category: "guided-notes", url: "' + unit105GuidedNotesUrl + '"') ||
      parsedSiteContent.assignmentUnlocks['u1-105-guided-notes'] !== true ||
      parsedSiteContent.assignmentUrls['u1-105-guided-notes'] !== unit105GuidedNotesUrl) {
    errors.push('Topic 1.5 Guided Notes must remain open with its assigned Google Doc URL.');
  }
  const unit1ResourceStart = courseData.indexOf('resources: [', courseData.indexOf('id: "gov-1"'));
  const firstUnit1Resource = courseData.indexOf('id: "u1-101-concept-practice"', unit1ResourceStart);
  const firstLessonResource = courseData.indexOf('id: "u1-104-changing-constitution"', unit1ResourceStart);
  const unit1PracticeIds = ['u1-101-concept-practice', 'u1-102-concept-practice', 'u1-103-105-concept-practice', 'u1-16-concept-practice', 'u1-17-19-concept-practice'];
  const frqPracticeScript = fs.readFileSync(path.join(root, 'unit1-practice-frqs.js'), 'utf8');
  const frqPages = [
    ['u1-practice-frqs', 'unit1-practice-frqs.html', 'CONCEPT APPLICATION', 'The Twenty-Seventh Amendment'],
    ['u1-education-frq', 'unit1-education-frq.html', 'ARGUMENT ESSAY', "whether the federal government's role in education should be expanded"],
    ['u1-federalism-frq', 'unit1-federalism-frq.html', 'ARGUMENT ESSAY', "success of the framers' federalist design"]
  ];
  frqPages.forEach(function ([id, file, type, promptText], index) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    if (!courseData.includes('id: "' + id + '", lesson: "CONCEPT PRACTICE"') ||
        parsedSiteContent.assignmentUnlocks[id] !== true ||
        parsedSiteContent.assignmentUrls[id] !== file ||
        !html.includes('<h1>' + type + '</h1>') ||
        !html.includes(promptText) ||
        !html.includes('unit1-practice-frqs.js?v=20260923-pages') ||
        !html.includes('unit1-practice-frqs.css?v=20260923-pages') ||
        !html.includes('Your draft and self-scores save on this device; they are not sent to your teacher.') ||
        (html.match(/class="frq" data-frq=/g) || []).length !== 1 ||
        !html.includes('data-frq="' + (index + 1) + '"') ||
        (html.match(/<textarea /g) || []).length !== 1 ||
        /<span>FRQ [123]<\/span>/.test(html)) {
      errors.push('Unit 1 Practice FRQ page is missing or incorrectly labeled: ' + file);
    }
  });
  if (!frqPracticeScript.includes('localStorage.setItem') ||
      !frqPracticeScript.includes('records[index] = snapshot()') ||
      frqPracticeScript.includes('fetch(')) {
    errors.push('Unit 1 Practice FRQ local drafts are missing or may overwrite another page.');
  }
  const unit1PracticePositions = unit1PracticeIds.map(function (id) { return courseData.indexOf('id: "' + id + '"', unit1ResourceStart); });
  if (firstUnit1Resource < unit1ResourceStart || firstUnit1Resource > firstLessonResource ||
      unit1PracticePositions.some(function (position) { return position > firstLessonResource; }) ||
      unit1PracticePositions.some(function (position, index) { return index > 0 && position < unit1PracticePositions[index - 1]; })) {
    errors.push('Unit 1 Concept Practice cards must stay together and appear in ascending topic order.');
  }
  const democracyFiltered = fs.readFileSync(path.join(root, 'democracy-filtered.html'), 'utf8');
  [
    'How does representative democracy decide whose voices matter?',
    'REPUBLICANISM', 'PEOPLE\'S VOICES', 'REPRESENTATIVES', 'PUBLIC POLICY',
    'WHY THESE THREE?', 'BRUTUS · IDENTITY UNCERTAIN', 'JAMES MADISON', 'ALEXANDER HAMILTON',
    '<span>PARTICIPATORY</span>', '<span>PLURALIST</span>', '<span>ELITE</span>',
    'ELITE DEMOCRACY', 'WHAT THAT MEANS', 'WHOSE VOICE GETS HEARD?', 'WHOSE VOICE MAY BE MISSED?',
    '<strong>FACTION</strong>', '<strong>INTEREST GROUP</strong>', '<strong>LOBBYING</strong>',
    '<strong>COALITION</strong>', '<strong>INSTITUTIONAL FILTER</strong>',
    'BRUTUS', 'MADISON', 'HAMILTON', 'LESSON COMPLETE',
    'THREE DOCUMENTS, THREE CLUES', 'BRUTUS NO. 1', 'FEDERALIST NO. 10', 'U.S. CONSTITUTION',
    'WHO SHOULD GOVERNMENT LISTEN TO?',
    'docs/brutus-1.html', 'docs/federalist-10.html', 'docs/constitution.html',
    'For each model, write what it means, one strength, and one weakness.',
    'Use your own words. Write all nine sentences in the box.', 'id="model-summary-response"',
    'assets/democracy-filtered/brutus-advocate.jpg',
    'assets/democracy-filtered/madison-advocate.jpg',
    'assets/democracy-filtered/hamilton-advocate.jpg',
    'assets/democracy-filtered/social-media-congress.jpg'
  ].forEach(function (content) {
    if (!democracyFiltered.includes(content)) errors.push('Democracy, Filtered lesson is missing: ' + content);
  });
  if (!democracyFiltered.includes('THE SCENARIO + THE DECISION') ||
      democracyFiltered.includes('class="mission"') || democracyFiltered.includes('name="opening"')) {
    errors.push('Democracy, Filtered must combine the scenario and decision without an inactive opening poll.');
  }
  if ((democracyFiltered.match(/class="path-challenge"/g) || []).length !== 12 ||
      (democracyFiltered.match(/data-check="(brutus|madison|hamilton)-[1-4]"/g) || []).length !== 12 ||
      democracyFiltered.includes('<figcaption>PUBLIC VOICES') || democracyFiltered.includes('class="route"') ||
      democracyFiltered.includes('class="today"')) {
    errors.push('Each Democracy, Filtered model must have four checks and retired grey route/example boxes must remain removed.');
  }
  if (democracyFiltered.includes('“LET THE PEOPLE TAKE PART.”') || democracyFiltered.includes('“LET GROUPS COMPETE.”') ||
      democracyFiltered.includes('“LET LEADERS AND EXPERTS DECIDE.”')) {
    errors.push('Democracy, Filtered must not present lesson slogans as quotations.');
  }
  const democracyChecks = democracyFiltered.match(/<fieldset class="path-challenge"[\s\S]*?<\/fieldset>/g) || [];
  democracyChecks.forEach(function (check, index) {
    const answerLengths = Array.from(check.matchAll(/data-answer="(?:correct|wrong)">([^<]+)/g), function (match) {
      return match[1].trim().split(/\s+/).length;
    });
    if (answerLengths.length !== 3 || Math.max.apply(null, answerLengths) - Math.min.apply(null, answerLengths) > 2) {
      errors.push('Democracy, Filtered check ' + (index + 1) + ' must use three similarly sized answer choices.');
    }
  });
  const democracyScript = fs.readFileSync(path.join(root, 'democracy-filtered.js'), 'utf8');
  if (!democracyScript.includes('localStorage') ||
      !democracyScript.includes('fetch("content.json", { cache: "no-store" })') ||
      !democracyScript.includes('verifySubmission') || !democracyScript.includes('submissionId') ||
      !democracyScript.includes('model-summary-response') || !democracyScript.includes('type: "exit"') ||
      !democracyScript.includes('question: "Democracy, Filtered') || !democracyScript.includes('checks.length === 4')) {
    errors.push('Democracy, Filtered must use the final roster, save progress locally, and verify exit-ticket submission.');
  }
  ['termDefinitions', 'addTermDefinitions', 'PARTICIPATORY DEMOCRACY', 'PLURALIST DEMOCRACY', 'ELITE DEMOCRACY', 'INSTITUTIONAL FILTER'].forEach(function (content) {
    if (!democracyScript.includes(content)) errors.push('Democracy, Filtered key-term definitions are missing: ' + content);
  });
  ['id="submit-judgment"', 'id="decision-award"', 'id="award-student"', 'id="award-model"', '9 SENTENCES', 'TURN YOUR SCREEN AND SHOW MR. ROGERS'].forEach(function (content) {
    if (!democracyFiltered.includes(content)) errors.push('Democracy, Filtered submitted award is missing: ' + content);
  });
  if (democracyFiltered.includes('VOICE PASSPORT') || democracyFiltered.includes('PRINT / SAVE AS PDF')) {
    errors.push('Democracy, Filtered must not retain the retired printable Voice Passport.');
  }
  const democracyStyles = fs.readFileSync(path.join(root, 'democracy-filtered.css'), 'utf8');
  if (!democracyScript.includes('is-selected-answer') ||
      !democracyStyles.includes('.path-challenge button.is-selected-answer') ||
      !democracyStyles.includes('.classify button.is-selected-answer')) {
    errors.push('Democracy, Filtered selected answers must remain visibly filled and readable.');
  }
  if (!democracyStyles.includes('grid-template-columns:minmax(360px,42%) 1fr') ||
      !democracyStyles.includes('.advocate-copy{display:contents}') ||
      !democracyStyles.includes('.advocate-copy>.check-set{grid-column:1/-1}') ||
      !democracyStyles.includes('.hero{grid-template-columns:1fr}')) {
    errors.push('Democracy, Filtered must keep the large portrait-and-full-width activity layout.');
  }
  if (!democracyStyles.includes('[hidden]{display:none!important}')) {
    errors.push('Democracy, Filtered must display only the selected model panel.');
  }
  if (!democracyStyles.includes('aspect-ratio:4/5') || !democracyStyles.includes('aspect-ratio:1400/768')) {
    errors.push('Democracy, Filtered artwork must retain its intended image proportions.');
  }
  ['.award-participatory', '.award-pluralist', '.award-elite', '.decision-award'].forEach(function (content) {
    if (!democracyStyles.includes(content)) errors.push('Democracy, Filtered award palette is missing: ' + content);
  });
  const gettysburgReduxUrl = 'https://docs.google.com/document/d/124osPO5NyPwIFD2SI5m4Lf9iAJffpMUndl-8gOKrUug/edit?tab=t.0';
  if (parsedSiteContent.assignmentUnlocks['u1-101-gettysburg-redux'] !== true ||
      parsedSiteContent.assignmentUrls['u1-101-gettysburg-redux'] !== gettysburgReduxUrl ||
      !courseData.includes('id: "u1-101-gettysburg-redux", lesson: "1.1 — THE FOUNDING PROMISE", title: "GETTYSBURG REDUX", note: "PROJECT", url: "' + gettysburgReduxUrl + '"')) {
    errors.push('Gettysburg Redux must be open in Unit 1.1 with its assigned Google Doc URL.');
  }
  if (!fs.existsSync(path.join(root, 'docs/constitution-preamble.html')) ||
      !fs.readFileSync(path.join(root, 'docs/constitution-preamble.html'), 'utf8').includes('We the People')) {
    errors.push('The dedicated Constitution Preamble reading page is missing.');
  }
  if (parsedSiteContent.assignmentUnlocks['california-ballot-2026'] !== true) {
    errors.push('The 2026 California election tracker must remain open.');
  }
  [
    'id: "mr-smith-extension", lesson: "ASSESSMENTS"',
    'id: "civics-field-test", lesson: "ASSESSMENTS"',
    'id: "ap-addendum-test", lesson: "ASSESSMENTS"'
  ].forEach(function (content) {
    if (!courseData.includes(content)) errors.push('Unit 0 assessment grouping changed or missing: ' + content);
  });
  if (!courseData.includes('id: "evidence-in-action", lesson: "0.6 — THE COURT IS IN SESSION", title: "PROVE YOUR CASE"') ||
      courseData.includes('0.7 —')) {
    errors.push('Unit 0 must end with 0.6 — The Court Is in Session and include Prove Your Case there.');
  }
  const unitZeroSlideDecks = {
    'u0-01-slides': 'slides/unit-0/lesson-01/',
    'u0-02-slides': 'slides/unit-0/lesson-02/',
    'u0-03-slides': 'slides/unit-0/lesson-03/',
    'u0-04-slides': 'slides/unit-0/lesson-04/',
    'u0-05-slides': 'slides/unit-0/lesson-05/',
    'u0-06-slides': 'slides/unit-0/lesson-06/'
  };
  Object.entries(unitZeroSlideDecks).forEach(function ([resourceId, url]) {
    const lessonNumber = resourceId.slice(3, 5);
    const deckRoot = path.join(root, url);
    if (!courseData.includes(`id: "${resourceId}"`) ||
        parsedSiteContent.assignmentUnlocks[resourceId] !== true ||
        parsedSiteContent.assignmentUrls[resourceId] !== url) {
      errors.push('Unit 0 slide-review card is missing or closed: ' + resourceId);
    }
    ['index.html', 'lib/reveal.js', 'lib/offline.js'].forEach(function (requiredFile) {
      if (!fs.existsSync(path.join(deckRoot, requiredFile))) errors.push(`Unit 0 lesson ${lessonNumber} deck is missing ${requiredFile}.`);
    });
  });
  const unitOneSlideDecks = {
    'u1-101-slides': ['slides/unit-1/lesson-01/', '1.1 — THE FOUNDING PROMISE'],
    'u1-102-slides': ['slides/unit-1/lesson-02/', '1.2 — DEMOCRACY, FILTERED'],
    'u1-103-slides': ['slides/unit-1/lesson-03/', '1.3 — THE HISTORY LESSON'],
    'u1-104-slides': ['slides/unit-1/lesson-04/', '1.4 — AMBITION CHECKS AMBITION'],
    'u1-105-slides': ['slides/unit-1/lesson-05/', '1.5 — ...BUT A COMPOSITION OF BOTH.']
  };
  Object.entries(unitOneSlideDecks).forEach(function ([resourceId, [url, lesson]]) {
    const deckRoot = path.join(root, url);
    if (!courseData.includes('id: "' + resourceId + '", lesson: "' + lesson + '"') ||
        parsedSiteContent.assignmentUnlocks[resourceId] !== true ||
        parsedSiteContent.assignmentUrls[resourceId] !== url) {
      errors.push('Unit 1 slide card is missing, misplaced, or locked: ' + resourceId);
    }
    ['index.html', 'lib/reveal.js', 'lib/offline.js'].forEach(function (requiredFile) {
      if (!fs.existsSync(path.join(deckRoot, requiredFile))) errors.push('Unit 1 deck ' + resourceId + ' is missing ' + requiredFile + '.');
    });
  });
  if (courseData.includes('id: "u1-ap-classroom"') ||
      Object.prototype.hasOwnProperty.call(parsedSiteContent.assignmentUnlocks, 'u1-ap-classroom') ||
      Object.prototype.hasOwnProperty.call(parsedSiteContent.assignmentUrls, 'u1-ap-classroom')) {
    errors.push('The retired Unit 1 AP Classroom join card must remain removed.');
  }
  if (courseData.indexOf('id: "u1-101-democratic-ideals-review"') > courseData.indexOf('id: "u1-101-declaration"')) {
    errors.push('The centered Democratic Ideals Review must remain first in lesson 1.1.');
  }
  const proveCaseFiles = [
    'prove-your-case.html',
    'prove-your-case/case-data.js',
    'prove-your-case/case.css',
    'prove-your-case/case.js',
    'prove-your-case/miranda-v-arizona.html',
    'prove-your-case/riley-v-california.html',
    'prove-your-case/mahanoy-v-bl.html',
    'prove-your-case/carpenter-v-united-states.html',
    'prove-your-case/board-v-earls.html',
    'prove-your-case/miller-v-alabama.html'
  ];
  proveCaseFiles.forEach(function (relativePath) {
    if (!fs.existsSync(path.join(root, relativePath))) errors.push('Missing Prove Your Case file: ' + relativePath);
  });
  ['miranda', 'riley', 'mahanoy', 'carpenter', 'earls', 'miller'].forEach(function (caseId) {
    if (parsedSiteContent.proveCaseUnlocks?.[caseId] !== true) errors.push('Prove Your Case ruling must remain open: ' + caseId);
    if (!fs.existsSync(path.join(root, 'assets/prove-your-case', caseId + '.svg'))) errors.push('Missing Prove Your Case artwork: ' + caseId);
  });
  if (!courseData.includes('id: "evidence-in-action", lesson: "0.6 — THE COURT IS IN SESSION", title: "PROVE YOUR CASE", url: "prove-your-case.html"') ||
      parsedSiteContent.assignmentUrls['evidence-in-action'] !== 'prove-your-case.html' ||
      parsedSiteContent.assignmentUnlocks['evidence-in-action'] !== true) {
    errors.push('Prove Your Case must point to its APG activity and remain open.');
  }
  const proveCaseCode = proveCaseFiles.map(function (relativePath) {
    return fs.existsSync(path.join(root, relativePath)) ? fs.readFileSync(path.join(root, relativePath), 'utf8') : '';
  }).join('\n');
  if (proveCaseCode.includes('#unit-gov-0') || proveCaseCode.includes('pad-site-content-v2') || proveCaseCode.includes('/GOV/')) {
    errors.push('Prove Your Case contains a leftover GOV-site route or settings key.');
  }
  if (!proveCaseCode.includes('20260820-apg-port') ||
      !proveCaseCode.includes('YOUR FOUR STEPS') ||
      !proveCaseCode.includes('TWO ACTIONS. ONE RIGHTS QUESTION.') ||
      !proveCaseCode.includes('A person can do something wrong and still have constitutional rights.') ||
      !proveCaseCode.includes('WHAT HAPPENED NEXT?')) {
    errors.push('The simplified GOV Prove Your Case structure changed or is missing from APG.');
  }
  const proveCaseData = fs.readFileSync(path.join(root, 'prove-your-case/case-data.js'), 'utf8');
  const proveCaseApp = fs.readFileSync(path.join(root, 'prove-your-case/case.js'), 'utf8');
  if ((proveCaseData.match(/worksheet:\s*\{?actor:/g) || []).length !== 6 ||
      (proveCaseData.match(/personAction:/g) || []).length !== 6 ||
      (proveCaseData.match(/aftermath:/g) || []).length !== 6 ||
      !proveCaseApp.includes('WORKSHEET GUIDE: ') ||
      !proveCaseApp.includes('GOVERNMENT ACTOR') ||
      !proveCaseApp.includes('CHOOSE TWO LEGAL WORDS') ||
      !proveCaseApp.includes('BUILD YOUR OPINION')) {
    errors.push('Every Prove Your Case file must include explicit, worksheet-aligned guidance for Steps 1–4.');
  }
  ['mr-smith-extension', 'civics-field-test', 'ap-addendum-test'].forEach(function (resourceId) {
    if (parsedSiteContent.assignmentUrls[resourceId] !== '' ||
        parsedSiteContent.assignmentUnlocks[resourceId] !== false ||
        !courseData.includes(`id: "${resourceId}", lesson: "ASSESSMENTS"`) ||
        !courseData.includes(`id: "${resourceId}", lesson: "ASSESSMENTS", title:`) ||
        !courseData.match(new RegExp(`id: "${resourceId}"[^\\n]+status: "SEE MR\\. ROGERS"[^\\n]+url: ""`))) {
      errors.push('Unit 0 assessment must have no link and must direct students to see Mr. Rogers: ' + resourceId);
    }
  });
  const appCode = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  [
    'window.location.hash = "home";',
    'Press ${shortcut}${deviceNote} to bookmark this course website.',
    'const UNIT_ZERO_COMPLETION_KEY = "apg-unit0-completion-v1";',
    'const CONTENT_STORAGE_KEY = "apg-site-content-v1";',
    'assignmentIsUnlocked(resource.id)',
    'resource.visualType === "foundational-text" || resource.visualType === "scotus-case"',
    'createCompletionStar(resource, unlocked)',
    'group.classList.add("unit-resource-group-assessments")',
    'if (lessonA === "ASSESSMENTS") return -1;',
    'localStorage.setItem(UNIT_ZERO_COMPLETION_KEY'
  ].forEach(function (content) {
    if (!appCode.includes(content)) errors.push('Unit 0 interaction changed or missing: ' + content);
  });
  const primaryStyles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  ['.unit-resource-item', '.unit-resource-group', '.unit-resource-summary', '.unit-resource-count', '.unit-resource-kind', '.unit-resource-concept-practice', '.unit-completion-star', '.unit-completion-star[aria-pressed="true"]', '.unit-resource'].forEach(function (selector) {
    if (!primaryStyles.includes(selector)) errors.push('Resource card styling changed or missing: ' + selector);
  });
  if (!primaryStyles.includes('color: #78848e; background: var(--white); border: 1px solid #cbd1d6;') ||
      !primaryStyles.includes('.unit-completion-star[aria-pressed="true"] { color: #463700; background: #f1d982;')) {
    errors.push('Unit completion controls must remain visually quiet until marked complete.');
  }
  if (!primaryStyles.includes('.unit-resource { min-height: 68px;') ||
      !primaryStyles.includes('.unit-resource-group { margin: 0 0 .65rem;') ||
      !primaryStyles.includes('.unit-resource-group-practice > .unit-resource-summary { border-left: 4px solid #bd941c;') ||
      !primaryStyles.includes('.unit-quick-resources > .unit-resource-summary { border-left: 4px solid var(--charcoal);')) {
    errors.push('Unit lesson panels must use compact resources with distinct Unit Resources and Concept Practice accents.');
  }
  if (appCode.includes('THE ROAD AHEAD') || appCode.includes('lessons.append(lessonHeading, lessonList)')) {
    errors.push('Unit pages must not render the retired Road Ahead lessons section.');
  }
  if (appCode.includes('My checklist · Stars are saved on this browser.') || appCode.includes('checklist.className = "checklist-note"')) {
    errors.push('Unit pages must not display the checklist disclaimer beneath the unit header.');
  }
  if (!appCode.includes('!["gov-0", "gov-1"].includes(unit.id) && sourceGrid.children.length')) {
    errors.push('Unit 1 must hide the broad Unit Sources block and show lesson resources only.');
  }
  if (courseData.includes('lessonSupports:') || appCode.includes('createLessonSupport') || primaryStyles.includes('.lesson-support')) {
    errors.push('Unit pages must remain concise and must not render the retired lesson-support panels.');
  }
  const navCode = fs.readFileSync(path.join(root, 'nav-render.js'), 'utf8');
  [
    '["HOME", "#home"]',
    '["UNITS", "#units"]',
    '["LIBRARY", "#foundations"]',
    '["GLOSSARY", "#words"]',
    '["EXIT TICKET", "#exit-ticket"]'
  ].forEach(function (content) {
    if (!navCode.includes(content)) errors.push('Shared navigation does not match the primary site menu: ' + content);
  });
  if (navCode.includes('NAV_STATIC_TABS') || navCode.includes('nav-group-label')) {
    errors.push('Retired standalone navigation dropdowns must not return.');
  }
  const unversionedNavPages = files.filter(function (file) {
    return file.endsWith('.html') && /src="(?:\.\.\/)?nav-render\.js"/.test(fs.readFileSync(file, 'utf8'));
  });
  if (unversionedNavPages.length) {
    errors.push('Standalone pages must cache-bust shared navigation updates: ' + unversionedNavPages.map(relative).join(', '));
  }
  const foundationData = fs.readFileSync(path.join(root, 'foundations-data.js'), 'utf8');
  if (!foundationData.includes('Life, Liberty and the pursuit of Happiness') ||
      !foundationData.includes('Life, Liberty, and the pursuit of Happiness')) {
    errors.push('Declaration guide must name all three unalienable rights.');
  }
  const requiredData = fs.readFileSync(path.join(root, 'data-required.js'), 'utf8');
  if (!requiredData.includes('window.REQUIRED_CASES = REQUIRED_CASES;')) {
    errors.push('Required Supreme Court cases are not exposed to Foundations.');
  }
  if (!requiredData.includes('file: "docs/bill-of-rights.html"') ||
      !fs.existsSync(path.join(root, 'docs', 'bill-of-rights.html'))) {
    errors.push('The AP Addendum foundational-document list must include a dedicated Bill of Rights guide.');
  }
  const requiredCaseSource = requiredData.slice(requiredData.indexOf('const REQUIRED_CASES = ['));
  if ((requiredCaseSource.match(/^\s+id: /gm) || []).length !== 14 ||
      !requiredCaseSource.includes('New York Times Co. v. United States') ||
      !requiredCaseSource.includes('Citizens United v. Federal Election Commission') ||
      !requiredCaseSource.includes('Later decisions replaced that test') ||
      !requiredCaseSource.includes('not whether Tennessee\'s districts were unconstitutional')) {
    errors.push('Required case collection must contain all 14 current cases with accurate, non-redundant summaries.');
  }
  if (!requiredData.includes('Bill of Rights (part of the U.S. Constitution)') ||
      !requiredData.includes('CED counts it within the Constitution')) {
    errors.push('The separate Bill of Rights reader must be identified as part of the required Constitution document.');
  }
  if (navCode.includes('addAddendumSummary') || navCode.includes('AP ADDENDUM SUMMARY')) {
    errors.push('Retired AP Addendum Summary panels must not return to document and case pages.');
  }
  const REQUIRED_GUIDE_FILES = [
    ...fs.readdirSync(path.join(root, 'docs')).filter(function (file) { return file.endsWith('.html') && file !== 'ARCHITECTURE.html'; }).map(function (file) { return path.join(root, 'docs', file); }),
    ...fs.readdirSync(path.join(root, 'cases')).filter(function (file) { return file.endsWith('.html'); }).map(function (file) { return path.join(root, 'cases', file); })
  ];
  REQUIRED_GUIDE_FILES.forEach(function (file) {
    const page = fs.readFileSync(file, 'utf8');
    const usesEditorialReader = page.includes('executive-readers.css') && /course-header\.js(?:\?v=[^"\s]+)?/.test(page);
    if (!/<header class="preview-header" data-static-course-header>/.test(page) ||
        !page.includes('course-header.js') || page.includes('id="app-nav"')) {
      errors.push('Document or case is missing the static header or still has legacy navigation: ' + relative(file));
    }
    if (page.includes('data-required.js') || /AP ADDENDUM SUMMARY|addAddendumSummary\(|class="(?:doc|case|page)-hero-tags"|class="reading-path"|doc-margin-tag|doc-annotation-tags|doc-annotation-tag/.test(page)) {
      errors.push('Document or case contains retired summary panels, redundant tags, or reader instructions: ' + relative(file));
    }
    if (!usesEditorialReader && /\bEK\s+\d(?:\.\w+)+|AP Standard|AP Topics/.test(page)) {
      errors.push('Document or case exposes course framework codes that clutter student-facing copy: ' + relative(file));
    }
    const eyebrow = page.match(/<(?:div|p) class="(?:doc-hero-eyebrow|case-hero-eyebrow|page-hero-eyebrow|eyebrow)"[^>]*>([\s\S]*?)<\/(?:div|p)>/);
    const eyebrowText = eyebrow ? eyebrow[1].replace(/<[^>]*>/g, '').trim() : '';
    const accurateTopic23CaseLabel = ['cases/baker-v-carr.html', 'cases/shaw-v-reno.html'].includes(relative(file)) && eyebrowText === 'Unit 2 · AP Topic 2.3';
    if (eyebrow && !/^\s*Units?\s+[1-5](?:\s*&amp;?\s*[1-5])?\s*$/i.test(eyebrowText) && !accurateTopic23CaseLabel) {
      errors.push('Document or case eyebrow should show only its unit, not repeated topic or requirement tags: ' + relative(file));
    }
  });
  const readingProgressCSS = fs.readFileSync(path.join(root, 'reading-progress.css'), 'utf8');
  const readingProgressJS = fs.readFileSync(path.join(root, 'reading-progress.js'), 'utf8');
  if (!readingProgressCSS.includes('.reading-progress__fill') ||
      !readingProgressCSS.includes('prefers-reduced-motion') ||
      !readingProgressJS.includes('.case-page, .doc-page, .reader, .page-main') ||
      !readingProgressJS.includes('requestAnimationFrame')) {
    errors.push('The shared reading progress indicator is missing its page targeting, animation-frame update, or reduced-motion styling.');
  }
  REQUIRED_GUIDE_FILES.forEach(function (file) {
    const page = fs.readFileSync(file, 'utf8');
    if (!page.includes('reading-progress.css?v=20260929-slim-reading-line') ||
        !page.includes('reading-progress.js?v=20260929-slim-reading-line')) {
      errors.push('Required document or case is missing the reading progress indicator: ' + relative(file));
    }
  });
  const documentReaderStyles = fs.readFileSync(path.join(root, 'styles-document-reader.css'), 'utf8');
  fs.readdirSync(path.join(root, 'docs')).filter(function (file) {
    return file.endsWith('.html') && file !== 'ARCHITECTURE.html';
  }).forEach(function (file) {
    const page = fs.readFileSync(path.join(root, 'docs', file), 'utf8');
    const newReaderFiles = ['declaration-of-independence.html', 'constitution-preamble.html', 'gettysburg-address.html'];
    const readerLink = file === 'federalist-70.html' ? 'executive-readers.css?v=20261112-simplified' : newReaderFiles.includes(file)
      ? 'document-reader.css?v=20260929-reader-cleanup'
      : 'styles-document-reader.css?v=20261112-clear-reading';
    if (!page.includes(readerLink) || page.indexOf(readerLink) > page.indexOf('</head>')) {
      errors.push('Document does not load the student reader inside its head: docs/' + file);
    }
  });
  const newDocumentReaderStyles = fs.readFileSync(path.join(root, 'docs', 'document-reader.css'), 'utf8');
  ['.course-shell', '.document-hero', '.passage', '.original', '.support', '.highlight'].forEach(function (selector) {
    if (!newDocumentReaderStyles.includes(selector)) errors.push('New Unit 1 reader style changed or missing: ' + selector);
  });
  ['.reader-header', '.reading-path', '.addendum-summary'].forEach(function (selector) {
    if (newDocumentReaderStyles.includes(selector)) errors.push('Unneeded document-reader layout remains: ' + selector);
  });
  ['declaration-of-independence.html', 'constitution-preamble.html', 'gettysburg-address.html'].forEach(function (file) {
    const page = fs.readFileSync(path.join(root, 'docs', file), 'utf8');
    if (!page.includes('data-static-course-header') || !page.includes('aria-label="Breadcrumb"') ||
        !page.includes('document-end') || page.includes('reader-header') || page.includes('reading-path')) {
      errors.push('Unit 1 reader is missing its course shell or retains redundant reader furniture: docs/' + file);
    }
  });
  ['.doc-passage-text', '.doc-paragraph-text', '.doc-margin', '.doc-annotation', '.highlight-key', '.doc-nav', '.doc-rail'].forEach(function (selector) {
    if (!documentReaderStyles.includes(selector)) errors.push('Student document-reader style changed or missing: ' + selector);
  });
  const declarationReader = fs.readFileSync(path.join(root, 'docs/declaration-of-independence.html'), 'utf8');
  const grievanceTransition = 'The history of the present King of Great Britain is a history of repeated injuries and usurpations';
  if ((declarationReader.match(new RegExp(grievanceTransition, 'g')) || []).length !== 1 ||
      declarationReader.indexOf('3 · THE EVIDENCE AGAINST THE KING') > declarationReader.indexOf(grievanceTransition)) {
    errors.push('The Declaration grievance transition must begin Section 3.');
  }
  if (declarationReader.includes('class="highlight"') || declarationReader.includes('<u>') ||
      (declarationReader.match(/class="support"/g) || []).length < 8) {
    errors.push('The Declaration must use plain original text while retaining its side annotations.');
  }
  if (!appCode.includes('card.href = item.file') ||
      !appCode.includes('link.href = documentData.file') ||
      appCode.includes('button.addEventListener("click", () => openDocument(documentData, button))')) {
    errors.push('Foundational document cards must open the full reading page directly.');
  }
  const canonicalCases = fs.readdirSync(path.join(root, 'cases'))
    .filter(function (file) { return file.endsWith('.html'); });
  canonicalCases.forEach(function (file) {
    const redirectPath = path.join(root, file);
    if (!fs.existsSync(redirectPath)) {
      errors.push('Missing root compatibility redirect for case: ' + file);
      return;
    }
    const redirect = fs.readFileSync(redirectPath, 'utf8');
    const canonicalUrl = '/APG/cases/' + file;
    if (!redirect.includes('rel="canonical" href="' + canonicalUrl + '"') ||
        !redirect.includes('url=' + canonicalUrl)) {
      errors.push('Case compatibility route does not redirect to its canonical page: ' + file);
    }
  });

  const rosterSources = [
    fs.readFileSync(path.join(root, 'content.json'), 'utf8'),
    fs.readFileSync(path.join(root, 'data-core.js'), 'utf8'),
    fs.readFileSync(path.join(root, 'exit-ticket-script.gs'), 'utf8')
  ].join('\n');
  const exitCollector = fs.readFileSync(path.join(root, 'exit-ticket-script.gs'), 'utf8');
  ['Democracy Filtered', 'DEMOCRACY_HEADERS', "type === 'democracy-filtered'", 'democracySubmissionExists', 'writeDemocracyTab'].forEach(function (content) {
    if (!exitCollector.includes(content)) errors.push('Democracy, Filtered response collector is missing: ' + content);
  });
  [
    "const ROSTER_TAB = 'Rosters'", "const EXIT_HEADERS = ['Student', 'Response', 'Submitted']",
    'writeExitTicket', 'findOrCreateTicketLabel', "ss.insertSheet(tabName, 0)",
    "sheet.getRange('A1:C1').merge()", 'resolveRosterName_', 'LockService.getScriptLock()',
    'rememberSubmission(submissionId)'
  ].forEach(function (content) {
    if (!exitCollector.includes(content)) errors.push('Per-ticket exit collector is missing: ' + content);
  });
  if (/writeToTab\(ss, TABS\[|weeklyArchive|function testSubmission/.test(exitCollector)) {
    errors.push('Exit tickets must not write to permanent period tabs, auto-archive, or include a fake-submission helper.');
  }
  ['Period 1A', 'Period 2B'].forEach(function (period) {
    if (!rosterSources.includes(period)) errors.push('Course period changed or missing: ' + period);
  });
  if (/Period 2A/.test(rosterSources)) errors.push('Retired Period 2A remains in roster or exit-ticket configuration.');
  const publishedContent = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
  const rosterByPeriod = Object.fromEntries(publishedContent.periods.map(function (period) {
    return [period.id, period.students];
  }));
  if (rosterByPeriod['1A']?.length !== 40 || rosterByPeriod['2B']?.length !== 39) {
    errors.push('Final AP rosters must contain 40 students in 1A and 39 students in 2B.');
  }
  Object.entries(rosterByPeriod).forEach(function ([period, students]) {
    if (students.length !== new Set(students).size) errors.push('Duplicate student in Period ' + period + ' roster.');
    if (students.some(function (name) { return name !== name.trim() || !/^\S+ [\p{L}]\.$/u.test(name); })) {
      errors.push('Malformed student name in Period ' + period + ' roster.');
    }
  });
  const dataCore = fs.readFileSync(path.join(root, 'data-core.js'), 'utf8');
  const fallbackMatch = dataCore.match(/const DEFAULT_CONTENT = (\{[\s\S]*?\n\});/);
  if (!fallbackMatch) {
    errors.push('Could not read the fallback roster in data-core.js.');
  } else {
    const fallbackContent = JSON.parse(fallbackMatch[1]);
    if (JSON.stringify(fallbackContent.periods) !== JSON.stringify(publishedContent.periods)) {
      errors.push('Published and fallback AP rosters are out of sync.');
    }
  }
  [
    'id="exit-ticket-form"', 'id="exit-period"', 'id="exit-student"',
    'id="exit-response"', 'id="exit-status"'
  ].forEach(function (content) {
    if (!homepage.includes(content)) errors.push('Exit-ticket form control changed or missing: ' + content);
  });
  if (!(homepage.indexOf('id="home-exit-ticket"') > homepage.indexOf('class="now-panel"') &&
        homepage.indexOf('id="home-exit-ticket"') < homepage.indexOf('class="home-dashboard"') &&
        homepage.indexOf('class="view exit-ticket-view"') > homepage.indexOf('class="home-dashboard"'))) {
    errors.push('The homepage must use a conditional Exit Ticket bar linked to the dedicated Exit Ticket view.');
  }
  [
    'fetch("content.json", { cache: "no-store" })',
    'EXIT_TICKET_URL', 'populateExitStudents', 'submitExitTicket',
    'navigator.sendBeacon', 'new Blob([body], { type: "text/plain;charset=utf-8" })',
    'mode: "no-cors"', 'submissionId',
    'THE TICKET COULD NOT BE SENT. YOUR RESPONSE IS STILL HERE.'
  ].forEach(function (content) {
    if (!appCode.includes(content)) errors.push('Exit-ticket system changed or missing: ' + content);
  });
  if (appCode.includes('verifyExitSubmission') || appCode.includes('apgExitVerify_')) {
    errors.push('Exit-ticket submission must not poll a redirected cross-origin Apps Script response.');
  }
}

function validateUnit2WorksheetGlossary() {
  const glossaryPath = path.join(root, 'glossary-data.js');
  const appPath = path.join(root, 'app.js');
  const sandbox = { window: {} };
  require('vm').runInNewContext(fs.readFileSync(glossaryPath, 'utf8'), sandbox);
  const unit2 = (sandbox.window.APG_GLOSSARY_UNITS || []).find(function (unit) { return unit.key === 'unit2'; });
  if (!unit2) {
    errors.push('Unit 2 glossary data is missing.');
    return;
  }
  const entries = Object.values(unit2.groups || {}).flat();
  const expected = [
    ['Bicameral Legislature', "A legislature with two chambers. In Congress, the House represents people by population and the Senate represents states equally; both must pass identical text for a bill to advance to the president."],
    ['Constituency', "The people a member of Congress represents: residents of a House district or an entire state for a senator. Eligible voters in that area elect the member."],
    ['Filibuster', "Extended Senate debate, or its threat, used to delay or block action. A bill can have majority support yet struggle to reach a final vote."],
    ['Standing Committee', "A permanent legislative group focused on a policy area. It holds hearings, gathers information, and studies and revises bills before a chamber votes."],
    ['Executive Privilege', 'A right claimed by presidents to keep certain conversations, records, and transcripts confidential from outside scrutiny.'],
    ['Bureaucratic Discretion', 'The power to decide how a law is implemented.'],
    ['Enumerated Powers', "Powers written into the Constitution, such as Congress’s powers to tax, borrow money, regulate interstate commerce, and raise armed forces."],
    ['Implied Powers', "Powers not listed word for word in the Constitution but reasonably connected to carrying out an enumerated power. The Necessary and Proper Clause supports these powers."],
    ['Power of the Purse', "Congress's authority to provide, limit, or withhold funding, which it can use to influence executive agencies and programs."],
    ['Mandatory Spending', "Spending that follows existing law, including programs such as Social Security, Medicare, and Medicaid. Congress must change the law to alter those commitments; they are not a permanently fixed share of the budget."],
    ['Discretionary Spending', "Spending set through annual appropriations, including funding for defense, education, and infrastructure."],
    ['Cloture', "The Senate procedure that limits further debate and moves toward a final vote. On most legislation it requires 60 senators; invoking cloture does not itself pass the bill."],
    ['Markup', 'A committee meeting where members debate a bill and propose or vote on changes before it moves forward.'],
    ['Conference Committee', "Members from both chambers who may negotiate a compromise when the House and Senate pass different bill versions. Each chamber must then approve the same final text."],
    ['Appropriation', "A funding law that provides money for government agencies and programs. Budget targets alone do not fund agencies."],
    ['Logrolling', "A trade of support between lawmakers for one another’s proposals, helping build a coalition to pass policy."],
    ['Gridlock', "A lack of consensus that prevents Congress from acting on legislation. Polarization and divided government can contribute, but opposition does not always produce gridlock."],
    ['Executive Order', "Give executive officials written directions for carrying out government work. Must follow existing law. Courts can block orders that exceed presidential authority."],
    ['Bureaucratic Adjudication', 'When the federal bureaucracy settles disputes between parties that arise over the implementation of federal laws.'],
    ['Judicial Review', 'The authority of the Supreme Court to strike down a law or executive action if it conflicts with the Constitution; established in Marbury v. Madison.']
  ];
  expected.forEach(function ([term, definition]) {
    const entry = entries.find(function (candidate) { return candidate[0].toLowerCase() === term.toLowerCase(); });
    if (!entry) errors.push('Unit 2 glossary is missing worksheet term: ' + term);
    else if (entry[1] !== definition) errors.push('Unit 2 glossary definition does not match the worksheet for: ' + term);
  });
  const app = fs.readFileSync(appPath, 'utf8');
  if (!app.includes('existing.definitions.set(unitId, definition)') ||
      !app.includes('word[5]?.[glossaryFilter]') ||
      !app.includes('textContent = glossaryDefinition(word)')) {
    errors.push('The glossary must use the selected unit’s definition when a term appears in multiple units.');
  }
}

function validateCalendarData() {
  const file = path.join(root, 'us-politics-events.json');
  const database = JSON.parse(fs.readFileSync(file, 'utf8'));
  const homepage = fs.readFileSync(path.join(root, 'course-tools.html'), 'utf8');
  const appCode = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  ['history-prev', 'history-next', 'history-controls'].forEach(function (control) {
    if (homepage.includes(control) || appCode.includes(control)) {
      errors.push('This Day in Politics must show today only; remove calendar control: ' + control);
    }
  });
  const validKey = /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
  const expectedKeys = [];
  const cursor = new Date(2024, 0, 1);
  while (cursor.getFullYear() === 2024) {
    expectedKeys.push(String(cursor.getMonth() + 1).padStart(2, '0') + '-' + String(cursor.getDate()).padStart(2, '0'));
    cursor.setDate(cursor.getDate() + 1);
  }
  expectedKeys.forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(database, key)) errors.push('Missing calendar date: ' + key);
  });
  if (Object.keys(database).length !== 366) {
    errors.push('Calendar must contain exactly 366 date keys; found ' + Object.keys(database).length);
  }
  Object.entries(curatedEvents).forEach(function ([key, events]) {
    if (JSON.stringify(database[key]) !== JSON.stringify(events)) {
      errors.push('Curated calendar event is missing or changed: ' + key);
    }
  });
  Object.entries(database).forEach(function ([key, events]) {
    if (!validKey.test(key)) errors.push('Invalid calendar key: ' + key);
    const parts = key.split('-').map(Number);
    const date = new Date(2024, parts[0] - 1, parts[1]);
    if (date.getMonth() !== parts[0] - 1 || date.getDate() !== parts[1]) {
      errors.push('Impossible calendar date: ' + key);
    }
    if (!Array.isArray(events) || !events.length) {
      errors.push('Calendar date has no events: ' + key);
      return;
    }
    events.forEach(function (event, index) {
      if (!event.year || !event.text || !event.ap_connection ||
          !event.unit || !event.category || !event.source_label || !event.source_url) {
        errors.push('Incomplete calendar event: ' + key + '[' + index + ']');
      }
      if (![1, 2, 3, 4, 5].includes(event.unit)) errors.push('Invalid AP unit: ' + key + '[' + index + ']');
      if (event.kind !== 'event') errors.push('Calendar entries must be political events, not births or deaths: ' + key + '[' + index + ']');
      const isCurated = Boolean(curatedEvents[key] && JSON.stringify(curatedEvents[key][index]) === JSON.stringify(event));
      if (!isCurated && !isDirectlyPolitical(event)) errors.push('Weak calendar relevance: ' + key + '[' + index + ']');
    });
  });
  const entries = Object.values(database).flat();
  const duplicateTexts = entries.map(function (event) { return event.text; }).filter(function (text, index, all) {
    return all.indexOf(text) !== index;
  });
  if (duplicateTexts.length) errors.push('Calendar contains duplicate event text: ' + duplicateTexts[0]);
  console.log('Local politics calendar:', Object.keys(database).length + ' dates,', entries.length + ' entries');
}

function validateWhoIsTryingToBeHeard() {
  const pageFile = path.join(root, 'who-is-trying-to-be-heard.html');
  const dataFile = path.join(root, 'who-is-trying-to-be-heard-data.js');
  const logicFile = path.join(root, 'who-is-trying-to-be-heard.js');
  if (![pageFile, dataFile, logicFile].every(fs.existsSync)) {
    errors.push('Unit 5 organization explorer files are incomplete.');
    return;
  }
  const page = fs.readFileSync(pageFile, 'utf8');
  const dataCode = fs.readFileSync(dataFile, 'utf8');
  const logic = fs.readFileSync(logicFile, 'utf8');
  ['WHO IS TRYING', 'SURPRISE ME', 'COMPARE CARDS'].forEach(function (text) {
    if (!page.includes(text)) errors.push('Unit 5 organization explorer is missing: ' + text);
  });
  if (/Math\.random\s*\(/.test(page + dataCode + logic)) {
    errors.push('Unit 5 organization explorer must use secure random selection, not Math.random.');
  }
  const vm = require('vm');
  const sandbox = { window: {} };
  vm.runInNewContext(dataCode, sandbox);
  const data = sandbox.window.HEARD_EXPLORER_DATA;
  if (!data || !Array.isArray(data.topics) || data.topics.length !== 12) {
    errors.push('Unit 5 organization explorer must include all 12 original topics.');
    return;
  }
  if (!Array.isArray(data.organizations) || data.organizations.length !== 60) {
    errors.push('Unit 5 organization explorer must include all 60 original-list organization slots.');
    return;
  }
  const topicIds = new Set(data.topics.map(function (topic) { return topic.id; }));
  const organizationIds = new Set();
  data.organizations.forEach(function (organization) {
    ['id', 'topic', 'name', 'summary', 'who', 'represents', 'wants', 'methods', 'competes', 'url'].forEach(function (field) {
      if (!organization[field]) errors.push('Incomplete organization record: ' + (organization.name || organization.id || 'unknown') + ' — ' + field);
    });
    if (organizationIds.has(organization.id)) errors.push('Duplicate organization id: ' + organization.id);
    organizationIds.add(organization.id);
    if (!topicIds.has(organization.topic)) errors.push('Unknown topic for organization: ' + organization.name);
    if (!/^https:\/\//.test(organization.url)) errors.push('Organization must use an official HTTPS link: ' + organization.name);
    const logoExtension = organization.id === 'yimby' ? '.svg' : '.png';
    const logo = path.join(root, 'assets', 'organization-logos', organization.id + logoExtension);
    if (!fs.existsSync(logo) || fs.statSync(logo).size < 100) errors.push('Missing organization identifying mark: ' + organization.name);
  });
  data.topics.forEach(function (topic) {
    const total = data.organizations.filter(function (organization) { return organization.topic === topic.id; }).length;
    if (total !== 5) errors.push('Topic must include exactly five organization perspectives: ' + topic.label);
  });
}

function validateCongressFourFrames() {
  const pagePath = path.join(root, 'unit2-congress-in-four-frames.html');
  const stylePath = path.join(root, 'unit2-congress-in-four-frames.css');
  const scriptPath = path.join(root, 'unit2-congress-in-four-frames.js');
  if (![pagePath, stylePath, scriptPath].every(fs.existsSync)) {
    errors.push('Unit 2 Congress in Four Frames resources are incomplete.');
    return;
  }
  const page = fs.readFileSync(pagePath, 'utf8');
  const styles = fs.readFileSync(stylePath, 'utf8');
  const script = fs.readFileSync(scriptPath, 'utf8');
  const unit = fs.readFileSync(path.join(root, 'unit2-reference.html'), 'utf8');
  if ((page.match(/class="diagram-sheet /g) || []).length !== 4 ||
      (page.match(/class="answer-slot" data-answer=/g) || []).length !== 44) {
    errors.push('Congress in Four Frames must keep all four answer-key diagrams and 44 matching response entries.');
  }
  [
    'Congress in Four Frames',
    'CONGRESS: STRUCTURE &amp; POWERS',
    'CONGRESSIONAL LEADERSHIP &amp; COMMITTEES',
    'HOW A BILL BECOMES A LAW',
    'FEDERAL BUDGET PROCESS',
    'A legislature with two houses, such as the U.S. Congress.',
    'By population; represents the people.',
    'The leader of the House of Representatives, chosen by an election of its members; presides over the House and guides its legislative work.',
    'If the House and Senate pass different versions, a conference committee reconciles the differences.',
    'Federal agencies spend funds as enacted laws direct.',
    'Spending required by existing laws that is locked in the budget.',
    'Spending for programs and policies at the discretion of Congress and the president.',
    'ANSWER KEY · 01 / 04',
    'unit2-congress-in-four-frames.css',
    'unit2-congress-in-four-frames.js'
  ].forEach(function (text) {
    if (!page.includes(text)) errors.push('Congress in Four Frames is missing supplied content or a control: ' + text);
  });
  if (!unit.includes('href="unit2-congress-in-four-frames.html"') ||
      !unit.includes('href="index.html?unit=2#words"') ||
      !unit.includes("'congress-notes'")) {
    errors.push('Unit 2 must link the Congress diagrams and its branch-organized glossary.');
  }
  if (!styles.includes('background: transparent; box-shadow: none;') ||
      !script.includes('answerText.textContent = answer.replace') ||
      /<textarea|answer-toggle|print-frames|\.answer-slot textarea|@media print/i.test(page + script + styles)) {
    errors.push('Congress in Four Frames must be an answer-key-only interactive reference with no worksheet controls.');
  }
  if (/Four diagrams on Congress|UNIT 2 GLOSSARY <span|Answer key · supplied wording shown/.test(page) ||
      /worksheet and answer key|guided-note diagrams|Open worksheet|Four guided-note diagrams/i.test(unit)) {
    errors.push('Congress in Four Frames should not include redundant introductory copy or Unit 2 navigation links.');
  }
}

walk(root);
validateJavaScript();
validateJson();
validatePresidentialTerms();
validatePresidentialYearbookAssignments();
validateLocalReferences();
validateSocialMetadata();
validateAccessibilityAndHygiene();
validateSharedCourseExperience();
validateUnit2WorksheetGlossary();
validateCalendarData();
validateWhoIsTryingToBeHeard();
validateCongressFourFrames();

if (errors.length) {
  console.error('\n' + errors.join('\n'));
  process.exit(1);
}

console.log('Site validation passed.');
