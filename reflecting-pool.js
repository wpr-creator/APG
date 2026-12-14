import {milestone} from './achievement-events.js';
import {firstFinish} from './activity-finishes.js';
import {gameProgress} from './game-progress.js?v=shared-progress';
import {fetchCourseRoster} from './course-roster.js?v=roster-initials';
import {getStudentSession, openStudentCheckIn, scoreEndpoint as endpoint, studentCheckInAvailable} from './student-check-in.js?v=activity';
const $ = selector => document.querySelector(selector);

const panelToggle = $('#panel-toggle');
panelToggle.addEventListener('click', () => {
  const panel = $('#practice-panel');
  panel.hidden = !panel.hidden;
  const label = panel.hidden ? 'Show practice panel' : 'Hide practice panel';
  panelToggle.setAttribute('aria-expanded', String(!panel.hidden));
  panelToggle.setAttribute('aria-label', label);
  panelToggle.title = label;
});
// Natural park ambience defaults on; an explicit mute is remembered.
const fieldAudio = new Audio();
fieldAudio.loop = true;
fieldAudio.preload = 'none';
fieldAudio.volume = .45;
let ambienceStarted = false;
let soundEnabled=true;try{soundEnabled=localStorage.getItem('apg-pool-sound')!=='false';}catch{}
function soundState(){const button=$('#ambient-sound');button.setAttribute('aria-pressed',String(soundEnabled));button.setAttribute('aria-label',soundEnabled?'Mute ambience':'Turn ambience on');button.title=soundEnabled?'Turn sound off':'Turn sound on';}
async function updateSound(){fieldAudio.volume=soundEnabled?.45:0;if(!soundEnabled||document.hidden){fieldAudio.pause();return;}if(!ambienceStarted)return;try{await fieldAudio.play();document.removeEventListener('pointerdown',unlockAmbience);document.removeEventListener('keydown',unlockAmbience);}catch{/* Autoplay may wait for the next trusted gesture; keep the selected preference. */}}
function startAmbience() {
  if (!soundEnabled) return;
  if (!ambienceStarted) {
    fieldAudio.src = 'assets/reflecting-pool/park-ambience.m4a';
    ambienceStarted = true;
  }
  updateSound();
}
function unlockAmbience(event){if(!event.target.closest?.('#ambient-sound'))startAmbience();}
document.addEventListener('pointerdown',unlockAmbience);document.addEventListener('keydown',unlockAmbience);
$('#ambient-sound').addEventListener('click',()=>{soundEnabled=!soundEnabled;try{localStorage.setItem('apg-pool-sound',String(soundEnabled));}catch{}soundState();if(soundEnabled)startAmbience();else updateSound();});document.addEventListener('visibilitychange',updateSound);soundState();

function renderStimulus(q){const el=$('#stimulus');el.replaceChildren();el.hidden=!(q.source||q.table);if(q.source){const p=document.createElement('p');p.textContent=typeof q.source==='string'?q.source:q.source.text||'';el.append(p);}if(q.table){const wrap=document.createElement('div');wrap.className='table-scroll';const table=document.createElement('table'),caption=document.createElement('caption');caption.textContent=q.table.caption||'Comparison';table.append(caption);const head=document.createElement('thead'),hr=document.createElement('tr');for(const h of q.table.headers){const th=document.createElement('th');th.scope='col';th.textContent=h;hr.append(th);}head.append(hr);table.append(head);const body=document.createElement('tbody');for(const row of q.table.rows){const tr=document.createElement('tr');for(const c of row){const td=document.createElement('td');td.textContent=c;tr.append(td);}body.append(tr);}table.append(body);wrap.append(table);el.append(wrap);}}

const query = new URLSearchParams(location.search);
const synthesisUnit = query.get('practice') === 'unit1-synthesis-concept-practice' ? 1 : 2;
const synthesisPractice = 'unit' + synthesisUnit + '-synthesis-concept-practice';
const isSynthesis = query.get('practice') === synthesisPractice;
async function recordingHealth() {
  const response = await fetch(endpoint + '?type=pool-health', {
    cache: 'no-store', signal: AbortSignal.timeout(8000)
  });
  return response.ok ? await response.json() : null;
}
function canRecord(health, lesson) {
  return Boolean(health?.poolScores) && (!['2.4', '2.5'].includes(lesson) || health.poolLessons?.includes(lesson));
}
let recording;
let attemptProgress, finishAccount;
const savedPracticeStores = new Map();
let useSharedCheckIn = Boolean(getStudentSession());
$('#guest-practice').checked = !getStudentSession();
let roster = [];
let starting = false;
let questionsReady = false;
const reviewLength = 20;
const recallLength = 10;
const unitTitles = ['Foundations', 'Branches'];
let bank = [], practices, extended, recall = {}, lessons, synthesisQuestions, linkedPractice, scene, session, sessionKey, selection, student, saving = false, reviewingRecall = false;

function populateStudents() {
  const period = roster.find(entry => entry.id === $('#period').value);
  const names = period?.students ?? [];
  const studentSelect = $('#student');
  studentSelect.replaceChildren(new Option(period ? 'Choose your name' : 'Choose a period first', ''));
  for (const name of names) studentSelect.add(new Option(name, name));
  studentSelect.disabled = !names.length;
}

async function loadRoster() {
  roster = await fetchCourseRoster();
  const select = $('#period');
  select.replaceChildren(new Option('Select period', ''));
  for (const period of roster) select.add(new Option(period.label || period.id, period.id));
  select.disabled = false;
  populateStudents();
  if (questionsReady) updateAvailability();
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function checkbox(labelText, name, value) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = name;
  input.value = value;
  label.append(input, document.createTextNode(labelText));
  return label;
}

function renderLessonDirectory() {
  for (const [index, title] of unitTitles.entries()) {
    const unit = index + 1;
    const column = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = `Unit ${unit} · ${title}`;
    const list = document.createElement('ul');
    for (const lesson of lessons.filter(item => item.unit === unit && item.practice)) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '?' + new URLSearchParams({practice: lesson.practice});
      link.textContent = `${lesson.id} · ${lesson.title}`;
      item.append(link);
      list.append(item);
    }
    column.append(heading, list);
    $('#assigned-lessons').append(column);
  }
  const mixed = $('#mixed-review');
  mixed.append($('#settings'));
  mixed.hidden = false;
  $('#lesson-directory').hidden = false;
}

function renderOptions() {
  unitTitles.forEach((title, index) => {
    const unit = index + 1;
    const section = document.createElement('div');
    section.className = 'practice-unit';
    section.append(checkbox(`Unit ${unit} · ${title}`, 'unit', unit));
    const entries = lessons.filter(lesson => lesson.unit === unit);
    if (entries.length) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = 'Individual lessons';
      const list = document.createElement('div');
      list.className = 'lesson-choices';
      for (const lesson of entries) {
        list.append(checkbox(`${lesson.id} · ${lesson.title}`, 'lesson', lesson.id));
      }
      details.append(summary, list);
      section.append(details);
    }
    $('#lesson-options').append(section);
  });
}

function selectedPractice() {
  if (isSynthesis) {
    return {key: synthesisPractice, activityId: 'synthesis:' + synthesisUnit, questions: synthesisQuestions, lesson: null,
      mode: 'unit-review', limit: synthesisQuestions.length};
  }
  const units = [...document.querySelectorAll('[name=unit]:checked')].map(input => Number(input.value));
  const selected = lessons.filter(lesson => document.querySelector(`[name=lesson][value="${lesson.id}"]`)?.checked);
  const single = linkedPractice
    ? lessons.filter(lesson => (lesson.practice ?? lesson.id) === linkedPractice)
    : !units.length && selected.length === 1 ? selected : [];
  const assigned = single.length === 1 ? single[0] : null;
  const extras = assigned ? extended[assigned.practice] : null;
  const recallQuestions = assigned && (query.has('recall') || query.get('mode') === 'recall') ? recall[assigned.id] : null;
  $('#practice-mode').hidden = !assigned?.practice && !recallQuestions?.length;
  $('#recall-option').hidden = !recallQuestions?.length;
  $('#extended-mode').closest('label').hidden = !extras?.length;
  $('#core-mode').closest('label').hidden = !!assigned && !assigned.practice;
  if (assigned?.practice) $('#core-count').textContent = `· ${practices[assigned.practice].length} questions · submitted when signed in`;
  if (recallQuestions?.length) {
    $('#recall-count').textContent = `· ${Math.min(recallLength, recallQuestions.length)} questions · ungraded`;
    if (!assigned.practice || $('#recall-mode').checked) return {
      key: assigned.id + ':recall', activityId: 'quick-recall:' + assigned.id, questions: recallQuestions, limit: recallLength, lesson: null, mode: 'recall'
    };
  }
  if (extras?.length) {
    $('#extended-count').textContent = `· ${extras.length} questions · ungraded`;
    if ($('#extended-mode').checked) return {
      key: assigned.practice + ':extended', activityId: 'extended:' + assigned.id, questions: extras, lesson: null, mode: 'extended'
    };
  }
  if (assigned || linkedPractice) {
    const key = assigned?.practice ?? linkedPractice;
    return {key, questions: practices[key], lesson: assigned?.id ?? null};
  }
  const practiceIds = [...new Set(selected.filter(lesson => lesson.practice && !units.includes(lesson.unit)).map(lesson => lesson.practice))];
  return {
    key: [...units, ...selected.map(lesson => lesson.id)].join(','),
    activityId: units.length === 1 && !selected.length ? 'review:' + units[0] : 'review:mixed',
    limit: reviewLength,
    questions: [...bank.filter(question => units.includes(question.unit)), ...practiceIds.flatMap(id => [...practices[id], ...(extended[id] ?? [])])],
    lesson: null
  };
}

async function attemptKey(period, name, practice) {
  const fingerprint = JSON.stringify([period, name.trim().replace(/\s+/g, ' ').toLowerCase(), practice.key, practice.lesson,
    practice.questions.map(question => [question.prompt, question.correct, question.choices])]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fingerprint));
  return 'apg-pool-practice:2026-11-28:' + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function loadAttempt(key, practice, count) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!Array.isArray(saved?.order) || saved.order.length !== count || new Set(saved.order).size !== count ||
        !Number.isInteger(saved.position) || saved.position < 0 || saved.position > count ||
        !saved.answers || !saved.choices ||
        !saved.order.every(id => Number.isInteger(id) && practice.questions[id] &&
          Array.isArray(saved.choices[id]) && saved.choices[id].includes(practice.questions[id].correct))) return null;
    return saved;
  } catch {
    return null;
  }
}

let progressRequest = 0;
let unitProgress = [];

function completionKey(period, name, lesson) {
  return attemptKey(period, name, {key: 'completed', lesson, questions: []});
}

async function renderProgress(period, name) {
  const request = ++progressRequest;
  const panel = $('#my-progress');
  panel.hidden = true;
  if (!period || !name || $('#guest-practice').checked) return;
  try {
    const rows = await Promise.all(unitProgress.map(async lesson => {
      const questions = practices[lesson.practice];
      if (!questions?.length) return [lesson, 'Not open yet'];
      const receipt = await completionKey(period, name, lesson.id);
      const key = await attemptKey(period, name, {key: lesson.practice, lesson: lesson.id, questions});
      const attempt = loadAttempt(key, {questions}, questions.length);
      if (attempt?.saved) localStorage.setItem(receipt, '1');
      const status = localStorage.getItem(receipt) === '1' ? 'Completed' :
        attempt?.position === questions.length ? 'Save pending' :
        attempt ? 'Resume here' : 'No local receipt';
      return [lesson, status];
    }));
    if (request !== progressRequest) return;
    $('#progress-tally').textContent = rows.filter(([, status]) => status === 'Completed').length + ' saved here';
    $('#progress-lessons').replaceChildren(...rows.map(([lesson, status]) => {
      const item = document.createElement('li');
      const title = document.createElement(status === 'Not open yet' ? 'span' : 'a');
      if (title.tagName === 'A') {
        title.href = '?practice=' + encodeURIComponent(lesson.practice);
      }
      title.textContent = lesson.id + ' · ' + lesson.title;
      const state = document.createElement('span');
      state.textContent = status;
      if (status === 'Completed') state.className = 'progress-complete';
      item.append(title, state);
      return item;
    }));
    panel.hidden = false;
  } catch {
    if (request !== progressRequest) return;
    $('#progress-tally').textContent = 'Unavailable in this browser';
    $('#progress-lessons').replaceChildren();
    panel.hidden = false;
  }
}

let availabilityRequest = 0;
async function updateAvailability() {
  const request = ++availabilityRequest;
  const practice = selectedPractice();
  const count = Math.min(practice.limit ?? Infinity, practice.questions.length);
  const quick = practice.mode === 'recall';
  const guest = $('#guest-practice').checked;
  $('#guest-practice').closest('label').hidden = quick || isSynthesis;
  const identity = useSharedCheckIn ? getStudentSession() : null;
  $('#student-fields').hidden = guest || Boolean(identity);
  $('#period').required = !guest && !identity;
  $('#student').required = !guest && !identity;
  $('#pool-check-in').hidden = guest || !useSharedCheckIn;
  $('#pool-sign-in').hidden = Boolean(identity);
  $('#pool-identity').textContent = identity ? identity.display + ' · ' + identity.period : '';
  const period = guest ? 'guest' : identity?.period || $('#period').value;
  const name = guest ? 'guest' : identity?.display || $('#student').value;
  const availability = $('#availability');
  const button = $('#begin');
  void renderProgress(guest ? '' : period, guest ? '' : name);
  const status = $('#recording-status');
  status.hidden = !guest && !practice.lesson && practice.mode !== 'extended';
  status.textContent = quick || isSynthesis ? (guest ? 'Ungraded. Your progress stays in this browser.' : 'Ungraded. Only completion is recorded.') : guest ? 'Guest scores stay on this device.' : practice.mode === 'extended' ? 'Optional practice. Your score stays on this device.' : recording !== undefined && !canRecord(recording, practice.lesson)
    ? 'Score saving for this lesson is unavailable. Your work stays in this browser until you can retry saving.'
    : 'Your highest score for this lesson is kept for your teacher.';
  availability.textContent = !period ? useSharedCheckIn ? 'Sign in or choose guest practice.' : 'Choose your period to get started.'
    : !name ? 'Choose your name.' : !count ? 'Choose at least one unit or lesson.' : `${count} questions`;
  button.firstChild.nodeValue = 'Start practice ';
  button.disabled = true;
  if (starting || !count || !period || !name) return;
  availability.textContent = 'Checking for saved progress…';
  let saved;
  try { saved = loadAttempt(await attemptKey(period, !guest && practice.activityId && identity ? identity.token.split('.')[0] : name, practice), practice, count); } catch {}
  if (request !== availabilityRequest || starting) return;
  button.disabled = false;
  if (saved?.position === count) {
    button.firstChild.nodeValue = 'View results ';
    availability.textContent = saved.saved ? 'Saved for your teacher' : practice.lesson && !guest ? 'Finished on this device · score still needs to be saved' : 'Finished on this device';
  } else if (saved) {
    button.firstChild.nodeValue = 'Resume practice ';
    availability.textContent = `Saved on this device · question ${saved.position + 1} of ${count}`;
  } else {
    availability.textContent = `${count} questions`;
  }
}

function persist() {
  if (reviewingRecall) return;
  try {
    localStorage.setItem(sessionKey, JSON.stringify(session));
    attemptProgress?.save({attemptKey: sessionKey, session}, session.position === session.order.length);
  } catch {
    $('#error').textContent = 'This browser could not save your progress for later.';
    $('#error').hidden = false;
  }
}

function choicesFor(question) {
  if (question.choices) return shuffle([...new Set(question.choices)]);
  const peers = bank.filter(peer => peer.category === question.category && peer.correct !== question.correct);
  const local = shuffle(peers.filter(peer => peer.unit === question.unit && peer.group === question.group));
  const sameUnit = shuffle(peers.filter(peer => peer.unit === question.unit));
  const distractors = [...new Set([...local, ...sameUnit, ...shuffle(peers)].map(peer => peer.correct))];
  return shuffle([question.correct, ...distractors.slice(0, 3)]);
}

function show(view) {
  for (const id of ['setup', 'practice', 'summary']) $(`#${id}`).hidden = id !== view;
  document.body.dataset.view = view === 'setup' ? 'memorial' : 'pool';
  document.body.dataset.playing = String(view !== 'setup');
  scene?.setView(document.body.dataset.view);
  $('#answer-review').hidden = true;
}

function renderQuestion() {
  show('practice');
  const id = session.order[session.position];
  const question = selection.questions[id];
  const response = session.answers[id];
  $('#topic').textContent = question.lesson || `Unit ${question.unit} · ${question.category}`;
  $('#question').textContent = question.prompt;
  $('#progress').textContent = `Question ${session.position + 1} of ${session.order.length}`;
  renderStimulus(question);
  $('#choices').replaceChildren();
  for (const choice of session.choices[id]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice;
    if (response !== undefined) {
      button.disabled = true;
      if (choice === question.correct) button.classList.add('correct');
      else if (choice === response) button.classList.add('missed');
    }
    button.addEventListener('click', () => {
      session.answers[id] = choice;
      persist();
      renderQuestion();
      $('#next').focus();
    });
    $('#choices').append(button);
  }
  $('#feedback').hidden = $('#next').hidden = response === undefined;
  $('#result').textContent = response === question.correct ? 'That’s right.' : `The answer is ${question.correct}.`;
  $('#explanation').textContent = question.why;
  $('#explanation').hidden = !question.why;
  $('#reading').hidden = !question.href;
  if (question.href) $('#reading').href = question.href;
  $('#next').firstChild.nodeValue = session.position === session.order.length - 1 ? 'See results ' : 'Next question ';
  $('#question').focus();
}

function newAttempt(missed = null) {
  reviewingRecall = Boolean(missed);
  const indices = selection.questions.map((_, index) => index);
  const order = shuffle(missed ?? indices).slice(0, selection.limit);
  session = {id: crypto.randomUUID(), order, position: 0, answers: {}, choices: {}};
  for (const id of order) session.choices[id] = choicesFor(selection.questions[id]);
  persist();
  renderQuestion();
}

async function submitScore() {
  if (saving || !student || !selection.lesson || session.saved) return;
  const answers = selection.questions.map((_, index) => session.answers[index]);
  const points = answers.filter((answer, index) => answer === selection.questions[index].correct).length;
  saving = true;
  $('#retry-score').hidden = true;
  $('#retake').disabled = true;
  $('#summary-change').disabled = true;
  $('#score-status').textContent = 'Saving your score…';
  try {
    const pendingKey = sessionKey + ':pending';
    let pending = {points, answers};
    try {
      const earlier = JSON.parse(localStorage.getItem(pendingKey));
      if (earlier?.points > points) pending = earlier;
      localStorage.setItem(pendingKey, JSON.stringify(pending));
    } catch { /* The current attempt can still be sent. */ }
    recording = await recordingHealth();
    if (!canRecord(recording, selection.lesson)) throw Error('Score saving for this lesson is unavailable. Your work is saved in this browser.');
    const identity = student.sessionKey ? getStudentSession() : null;
    if (student.sessionKey && identity?.token.split('.')[0] !== student.sessionKey) {
      openStudentCheckIn();
      throw Error('Sign in again as the student who started this practice, then retry saving.');
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      body: JSON.stringify({type: 'pool-score',
        ...(identity ? {sessionToken: identity.token} : {name: student.name, period: student.period}), lesson: selection.lesson,
        answers: pending.answers}),
      signal: AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (!response.ok || result.result !== 'success') throw Error(result.message || 'Your score could not be saved.');
    session.saved = true;
    try {
      const receipt = await completionKey(student.period, student.name, selection.lesson);
      localStorage.setItem(receipt, '1');
      localStorage.removeItem(pendingKey);
    } catch {}
    persist();
    $('#score-status').textContent = 'Saved for your teacher. Your highest score for this lesson is kept.';
  } catch (error) {
    $('#score-status').textContent = error.message === 'Failed to fetch'
      ? 'Could not reach the score sheet. Your result is still on this device.'
      : error.message;
    $('#retry-score').hidden = false;
  } finally {
    saving = false;
    $('#retake').disabled = false;
    $('#summary-change').disabled = false;
  }
}

function finish() {
  if (selection.activityId && finishAccount && !reviewingRecall) {
    const total = Math.min(selection.limit ?? Infinity, selection.questions.length);
    const answered = session.order.filter(id => session.answers[id] !== undefined).length;
    firstFinish(finishAccount, selection.activityId, answered, total);
  }
  show('summary');
  const correct = session.order.filter(id => selection.questions[id].correct === session.answers[id]).length;
  if (reviewingRecall && session.order.length && correct===session.order.length) milestone(finishAccount,'retry:cleared');
  $('#score-title').textContent = `${correct} of ${session.order.length} correct · ${Math.round(100 * correct / session.order.length)}%`;
  $('#score-title').focus();
  $('#retry-score').hidden = true;
  $('#retake').disabled = false;
  $('#retry-missed').hidden = selection.mode !== 'recall' || correct === session.order.length;
  $('#score-status').textContent = isSynthesis ? 'Ungraded. Your score stays on this device.' : selection.mode === 'recall' ? 'Quick Recall is ungraded.' : !student ? 'Guest practice · score stays on this device.' : selection.lesson
    ? session.saved ? 'Saved for your teacher. Your highest score for this lesson is kept.' : ''
    : 'Ungraded. Only completion is recorded.';
  submitScore();
}

async function chooseAgain() {
  show('setup');
  await updateAvailability();
  if (!$('#setup').hidden && !$('#begin').disabled) $('#begin').focus();
}

$('#settings').addEventListener('change', event => {
  if (['unit', 'lesson'].includes(event.target.name)) $('#core-mode').checked = true;
  if (event.target.id === 'period') populateStudents();
  if (event.target.checked && ['unit', 'lesson'].includes(event.target.name)) {
    const selectedLesson = lessons.find(lesson => event.target.name === 'lesson' && lesson.id === event.target.value);
    for (const input of document.querySelectorAll('[name=unit]:checked, [name=lesson]:checked')) {
      if (input === event.target) continue;
      if ((selectedLesson && !selectedLesson.practice) ||
          (input.name === 'lesson' && lessons.some(lesson => lesson.id === input.value && !lesson.practice))) {
        input.checked = false;
      }
    }
    const opposite = event.target.name === 'unit' ? 'lesson' : 'unit';
    for (const input of event.target.closest('.practice-unit').querySelectorAll(`[name=${opposite}]`)) input.checked = false;
  }
  if (questionsReady) updateAvailability();
});

$('#settings').addEventListener('submit', async event => {
  event.preventDefault();
  if (starting || !questionsReady) return;
  const identity = useSharedCheckIn ? getStudentSession() : null;
  const period = identity?.period || $('#period').value;
  const name = identity?.display || $('#student').value;
  selection = selectedPractice();
  const guest = $('#guest-practice').checked;
  finishAccount = guest ? null : identity?.token.split('.')[0];
  if (!guest && !identity && !roster.find(entry => entry.id === period)?.students.includes(name)) {
    $('#student').focus();
    return;
  }
  reviewingRecall = false;
  if (!selection.questions.length) return;
  starting = true;
  $('#begin').disabled = true;
  ++availabilityRequest;
  $('#begin').firstChild.nodeValue = 'Opening practice… ';
  $('#error').hidden = true;
  student = guest ? null : {name, period, sessionKey: identity?.token.split('.')[0]};
  try {
    sessionKey = await attemptKey(guest ? 'guest' : period, guest ? 'guest' : selection.activityId && finishAccount ? finishAccount : name, selection);
    attemptProgress = null;
    if (!guest && identity && selection.lesson) {
      const id = 'pool-' + selection.lesson + ':' + student.sessionKey;
      if (!savedPracticeStores.has(id)) savedPracticeStores.set(id, gameProgress('pool-' + selection.lesson));
      attemptProgress = savedPracticeStores.get(id);
    }
    const count = Math.min(selection.limit ?? Infinity, selection.questions.length);
    session = loadAttempt(sessionKey, selection, count);
    const stored = session ? null : await attemptProgress?.ready;
    if (!session && stored?.attemptKey === sessionKey) {
      localStorage.setItem(sessionKey, JSON.stringify(stored.session));
      session = loadAttempt(sessionKey, selection, count);
    }
    if (!session) newAttempt();
    else if (session.position >= session.order.length) finish();
    else renderQuestion();
  } catch {
    $('#error').textContent = 'Practice could not start. Refresh this page and try again.';
    $('#error').hidden = false;
  } finally {
    starting = false;
    updateAvailability();
  }
});

$('#next').addEventListener('click', () => {
  if (session.answers[session.order[session.position]] === undefined) return;
  session.position++;
  persist();
  if (session.position === session.order.length) finish();
  else renderQuestion();
});
$('#change').addEventListener('click', chooseAgain);
$('#summary-change').addEventListener('click', chooseAgain);
$('#retake').addEventListener('click', () => newAttempt());
$('#retry-missed').addEventListener('click', () => {
  const missed = session.order.filter(id => session.answers[id] !== selection.questions[id].correct);
  if (missed.length) newAttempt(missed);
});
$('#retry-score').addEventListener('click', submitScore);
$('#review').addEventListener('click', () => {
  $('#review-list').replaceChildren();
  const answered = session.order.filter(id => session.answers[id] !== undefined);
  if (!answered.length) $('#review-list').textContent = 'Your explanations will appear here after you answer.';
  for (const id of answered.slice(-15).reverse()) {
    const question = selection.questions[id];
    const entry = document.createElement('p');
    const title = document.createElement('strong');
    title.textContent = question.correct;
    entry.append(title);
    if (question.why) entry.append(document.createElement('br'), document.createTextNode(question.why));
    $('#review-list').append(entry);
  }
  $('#answer-review').hidden = false;
  $('#close-review').focus();
});
$('#close-review').addEventListener('click', () => {
  $('#answer-review').hidden = true;
  $('#review').focus();
});

async function loadBank(file) {
  const version = file === 'pool-synthesis.json' ? 'unit2-ap-synthesis' : 'unit2-synthesis';
  const response = await fetch(file + '?v=' + version, {cache: 'no-cache'});
  if (!response.ok) throw Error('Question bank unavailable');
  return response.json();
}

const showQuestionError = () => {
  $('#error').textContent = 'The questions could not load. Please refresh to try again.';
  $('#error').hidden = false;
};

async function loadMixedReview() {
  [bank, practices, extended] = await Promise.all([
    loadBank('pool-questions.json'), loadBank('pool-practices.json'), loadBank('pool-extended.json')
  ]);
  lessons = lessons.filter(lesson => practices[lesson.practice]?.length);
  renderOptions();
  questionsReady = true;
  updateAvailability();
}

function showLessonDirectory() {
  renderLessonDirectory();
  const mixed = $('#mixed-review');
  let loading = false;
  mixed.addEventListener('toggle', async () => {
    if (!mixed.open || loading || questionsReady) return;
    loading = true;
    prepareCheckIn();
    $('#error').hidden = true;
    try {
      await loadMixedReview();
    } catch {
      showQuestionError();
    } finally {
      loading = false;
    }
  });
}

async function loadQuestions() {
  $('#core-mode').checked = true;
  if (isSynthesis) {
    synthesisQuestions = await loadBank(synthesisUnit === 1 ? 'pool-unit1-synthesis.json' : 'pool-synthesis.json');
    $('#practice-options').hidden = true;
    $('#linked-practice').hidden = false;
    $('#linked-practice').textContent = 'Unit ' + synthesisUnit + ' Synthesis · Concept Practice · Ungraded';
    questionsReady = true;
    updateAvailability();
    return;
  }
  const practiceQuery = query.get('practice');
  const wantsRecall = query.has('recall') || query.get('mode') === 'recall';
  if (!practiceQuery && !wantsRecall) {
    lessons = await loadBank('pool-lessons.json');
    unitProgress = lessons.filter(lesson => lesson.unit === 2);
    showLessonDirectory();
    return;
  }
  prepareCheckIn();
  [lessons, practices, extended, recall] = await Promise.all([
    loadBank('pool-lessons.json'), loadBank('pool-practices.json'), loadBank('pool-extended.json'),
    wantsRecall ? loadBank('pool-quick-recall.json') : {}
  ]);
  unitProgress = lessons.filter(lesson => lesson.unit === 2);
  lessons = lessons.flatMap(lesson => {
    if (practices[lesson.practice]?.length) return [lesson];
    if (lesson.id === query.get('recall')) return [{...lesson, practice: null}];
    return [];
  });
  const directRecall = lessons.find(lesson => lesson.id === query.get('recall') && recall[lesson.id]?.length);
  linkedPractice = Object.hasOwn(practices, query.get('practice')) ? query.get('practice') : null;
  if (directRecall) {
    linkedPractice = directRecall.practice ?? directRecall.id;
    $('#recall-mode').checked = true;
  }
  if (linkedPractice) {
    $('#practice-options').hidden = true;
    $('#linked-practice').hidden = false;
    const matching = lessons.filter(lesson => (lesson.practice ?? lesson.id) === linkedPractice);
    if (query.get('mode') === 'recall' && matching.length === 1 && recall[matching[0].id]?.length) {
      $('#recall-mode').checked = true;
    }
    $('#linked-practice').textContent = matching.length === 1
      ? `Lesson ${matching[0].id} · ${matching[0].title}`
      : 'Lessons 1.1–1.2 · Combined review';
    if (query.get('mode') === 'extended' && extended[linkedPractice]?.length) {
      $('#extended-mode').checked = true;
    }
  } else {
    showLessonDirectory();
    if (query.has('practice') || query.has('recall')) {
      $('#lesson-directory-title').textContent = 'Practice link unavailable. Choose your lesson.';
    }
    return;
  }
  questionsReady = true;
  updateAvailability();
}

$('#pool-sign-in').addEventListener('click', openStudentCheckIn);
function refreshCheckIn() { if (useSharedCheckIn && questionsReady && !$('#setup').hidden) updateAvailability(); }
window.addEventListener('apg-student-session', () => {
  useSharedCheckIn = true;
  $('#guest-practice').checked = !getStudentSession();
  refreshCheckIn();
});
window.addEventListener('storage', refreshCheckIn);
window.addEventListener('focus', refreshCheckIn);

let checkInReady;
function prepareCheckIn() {
  checkInReady ??= studentCheckInAvailable().then(available => {
    useSharedCheckIn = available || Boolean(getStudentSession());
    refreshCheckIn();
    return loadRoster();
  }).catch(() => {
    $('#period').replaceChildren(new Option('Unavailable', ''));
    $('#roster-status').textContent = 'The class roster could not load. Refresh this page or see Mr. Rogers.';
    $('#roster-status').hidden = false;
  });
}


loadQuestions().catch(showQuestionError).then(() => {
  // Let the assignment UI paint before starting the optional scenery renderer.
  window.setTimeout(() => {
    if ('requestIdleCallback' in window) requestIdleCallback(loadScenery, {timeout: 2500});
    else loadScenery();
  }, 1500);
});

async function loadScenery() {
  try {
    const {createPoolScene} = await import('./pool-scene.js?v=20261128-great-hall');
    scene = createPoolScene($('#world'));
    scene.setView(document.body.dataset.view);
    if (navigator.gpu) {
      const {enablePoolGPU} = await import('./pool-webgpu.js?v=20261128-seated-lincoln');
      await enablePoolGPU($('#world'), $('#pool-gpu'));
    }
  } catch {
    // Practice stays available if either graphics backend is unsupported.
  }
}
