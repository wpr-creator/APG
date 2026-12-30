// ════════════════════════════════════════════════════════════════
//  MR. ROGERS — EXIT TICKET COLLECTOR
//  AP Government & Politics — Periods 1A and 2B
//  The O’Farrell High School · 2026–27
// ════════════════════════════════════════════════════════════════

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/16TcskHZ3QmcLsToZuyfCWnd24t5WtB4duTsX8x1tiqg/edit';

const TABS = {
  '1A': true,
  '2B': true
};

const TIME_ZONE = 'America/Los_Angeles';
const ROSTER_TAB = 'Rosters';
const EXIT_HEADERS = ['Student', 'Response', 'Submitted'];
const DEMOCRACY_TAB = 'Democracy Filtered';
const DEMOCRACY_HEADERS = ['Date', 'Period', 'Student Name', 'Participatory — Meaning', 'Participatory — Strength', 'Participatory — Weakness', 'Pluralist — Meaning', 'Pluralist — Strength', 'Pluralist — Weakness', 'Elite — Meaning', 'Elite — Strength', 'Elite — Weakness', 'Submitted At', 'Submission ID'];

// ════════════════════════════════════════════════════════════════
//  doPost — receives each exit ticket submission
// ════════════════════════════════════════════════════════════════
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    const type = body.type || 'exit';
    if (type === 'rotunda-completion') return recordRotundaCompletion_(body);
    if (type === 'pool-score') return recordPoolScore(body);
    if (type === 'madison-new' || type === 'madison-seen') return madisonReveal_(body);
    if (type === 'hamilton-new' || type === 'hamilton-seen') return hamiltonReveal_(body);
    if (type === 'student-sign-in') return startStudentSession_(body);
    if (type === 'student-sign-out') return endStudentSession_(body.sessionToken);
    if (type === 'milestones') return milestoneBatch_(body);
    if (type === 'settle-climb') return settleClimb_(body);
    if (type === 'activity-finish') return recordActivityFinish_(body);
    if (type === 'game-progress') return studentGameProgress_(body);

    // ── Democracy, Filtered final judgment ──
    if (type === 'democracy-filtered') {
      const requiredFields = ['period', 'name', 'participatoryMeaning', 'participatoryPro', 'participatoryCon', 'pluralistMeaning', 'pluralistPro', 'pluralistCon', 'eliteMeaning', 'elitePro', 'eliteCon', 'submissionId'];
      requiredFields.forEach(function (field) {
        if (!String(body[field] || '').trim()) throw new Error('The Final Judgment is incomplete.');
      });
      if (!TABS[body.period]) throw new Error('Unknown class period.');
      const submissionId = String(body.submissionId).trim();
      if (!/^[a-zA-Z0-9-]{16,80}$/.test(submissionId)) throw new Error('A valid submission ID is required.');

      const ss = SpreadsheetApp.openByUrl(SHEET_URL);
      const timestamp = new Date().toLocaleString('en-US', { timeZone: TIME_ZONE });
      const row = [
        body.date || new Date().toLocaleDateString('en-US'), body.period, resolveRosterName_(ss, body.period, body.name),
        body.participatoryMeaning, body.participatoryPro, body.participatoryCon,
        body.pluralistMeaning, body.pluralistPro, body.pluralistCon,
        body.eliteMeaning, body.elitePro, body.eliteCon, timestamp, submissionId
      ];

      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        if (!democracySubmissionExists(ss, submissionId)) writeDemocracyTab(ss, row);
      } finally {
        lock.releaseLock();
      }

      return ContentService
        .createTextOutput(JSON.stringify({ result: 'success', type: type }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // ── Skill Builders submission ──
    if (type === 'skill') {
      const date      = body.date      || new Date().toLocaleDateString('en-US');
      const period    = body.period    || 'Unknown';
      const name      = body.name      || 'Anonymous';
      const activity  = body.activity  || '';
      const level     = body.level     || '';
      const score     = body.score     !== undefined ? body.score : '';
      const total     = body.total     !== undefined ? body.total : '';
      const percent   = body.percent   || '';
      const timestamp = new Date().toLocaleString('en-US', { timeZone: TIME_ZONE });

      const ss = SpreadsheetApp.openByUrl(SHEET_URL);
      const timeSpent = body.timeSpent || 'Unknown';
      const skillRow = [date, period, resolveRosterName_(ss, period, name), activity, level, score, total, percent, timeSpent, timestamp];
      writeSkillTab(ss, skillRow);

      return ContentService
        .createTextOutput(JSON.stringify({ result: 'success', type: 'skill' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // ── Exit Ticket submission (default) ──
    const date      = body.date      || new Date().toLocaleDateString('en-US');
    const period    = body.period    || 'Unknown';
    const name      = body.name      || 'Anonymous';
    const question  = body.question  || '';
    const response  = body.response  || '';
    const timestamp = new Date().toLocaleString('en-US', { timeZone: TIME_ZONE });
    const submissionId = String(body.submissionId || '').trim();

    if (!/^[a-zA-Z0-9-]{16,80}$/.test(submissionId)) {
      throw new Error('A valid submission ID is required.');
    }
    if (!TABS[period]) throw new Error('Unknown class period.');
    if (!name || !question || response.length < 5) throw new Error('The exit ticket is incomplete.');

    const ss  = SpreadsheetApp.openByUrl(SHEET_URL);

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (!submissionExists(ss, submissionId)) {
        writeExitTicket(ss, date, period, resolveRosterName_(ss, period, name), question, response, timestamp);
        rememberSubmission(submissionId);
      }
    } finally {
      lock.releaseLock();
    }

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    Logger.log('doPost error: ' + err.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ════════════════════════════════════════════════════════════════
//  Exit-ticket tabs — one tab per ticket and class period
// ════════════════════════════════════════════════════════════════
function writeExitTicket(ss, rawDate, period, name, question, response, timestamp) {
  const date = normalizeTicketDate(rawDate);
  const ticketLabel = findOrCreateTicketLabel(ss, date, question);
  const tabName = ticketLabel + ' · ' + period;
  let sheet = ss.getSheetByName(tabName);

  if (!sheet) sheet = createExitTicketTab(ss, tabName, question);

  sheet.appendRow([name, response, timestamp]);
  const lastRow = sheet.getLastRow();
  sheet.getRange(lastRow, 1, 1, EXIT_HEADERS.length).setVerticalAlignment('top');
  sheet.getRange(lastRow, 2).setWrap(true);
}

function submissionExists(ss, submissionId) {
  if (PropertiesService.getScriptProperties().getProperty(submissionKey(submissionId))) return true;

  // Preserve duplicate detection for submissions saved before this version.
  const sheet = ss.getSheetByName('All Responses');
  if (!sheet || sheet.getLastRow() < 2) return false;
  return sheet.getRange(2, 7, sheet.getLastRow() - 1, 1)
    .createTextFinder(submissionId)
    .matchEntireCell(true)
    .findNext() !== null;
}

function rememberSubmission(submissionId) {
  PropertiesService.getScriptProperties().setProperty(submissionKey(submissionId), '1');
}

function submissionKey(submissionId) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, submissionId);
  const compact = Utilities.base64EncodeWebSafe(digest).replace(/=+$/, '').slice(0, 16);
  return 'exit_' + compact;
}

// Set preferred-name overrides only in the private collector deployment.
const PRIVATE_ROSTER_FIRST_NAMES = {};

function resolveRosterName_(ss, period, name) {
  const sheet = ss.getSheetByName(ROSTER_TAB);
  if (!sheet || sheet.getLastRow() < 2) throw new Error('The AP Government roster is unavailable.');
  const normalize = value => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const submitted = normalize(name);
  const matches = new Set();
  for (const [classroom, value] of sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getDisplayValues()) {
    const canonical = value.trim();
    if (classroom.trim() !== period || !canonical) continue;
    if (normalize(canonical) === submitted) matches.add(canonical);
    const [surname, given] = canonical.split(/,\s*/, 2);
    if (!surname || !given) continue;
    const firstName = PRIVATE_ROSTER_FIRST_NAMES[period + ':' + canonical] || given.trim().split(/\s+/)[0];
    const initial = [...surname.trim()][0].toUpperCase();
    if (normalize(firstName + ' ' + initial + '.') === submitted) matches.add(canonical);
  }
  if (matches.size !== 1) throw new Error('Choose a name that matches your class period.');
  return matches.values().next().value;
}

function normalizeTicketDate(rawDate) {
  const value = String(rawDate || '').trim();
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    return match[3] + '-' + match[1].padStart(2, '0') + '-' + match[2].padStart(2, '0');
  }
  return Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
}

function findOrCreateTicketLabel(ss, date, question) {
  const matchingSheets = ss.getSheets().filter(function(sheet) {
    const prefix = sheet.getName().split(' · ')[0];
    return prefix === date || prefix.indexOf(date + ' ') === 0;
  }).filter(function(sheet) {
    return / · (?:1A|2B)$/.test(sheet.getName());
  });

  for (let i = 0; i < matchingSheets.length; i += 1) {
    if (matchingSheets[i].getRange('A1').getDisplayValue().trim() === question.trim()) {
      return matchingSheets[i].getName().split(' · ')[0];
    }
  }

  const usedLabels = new Set(matchingSheets.map(function(sheet) {
    return sheet.getName().split(' · ')[0];
  }));
  if (!usedLabels.has(date)) return date;

  let sequence = 2;
  while (usedLabels.has(date + ' ' + sequenceLetters(sequence))) sequence += 1;
  return date + ' ' + sequenceLetters(sequence);
}

function sequenceLetters(number) {
  let value = number;
  let letters = '';
  while (value > 0) {
    value -= 1;
    letters = String.fromCharCode(65 + (value % 26)) + letters;
    value = Math.floor(value / 26);
  }
  return letters;
}

function createExitTicketTab(ss, tabName, question) {
  const sheet = ss.insertSheet(tabName, 0);
  sheet.getRange('A1:C1').merge();
  sheet.getRange('A1')
    .setValue(question)
    .setFontWeight('bold')
    .setFontSize(12)
    .setBackground('#e8edf5')
    .setFontColor('#17283a')
    .setWrap(true);
  sheet.getRange('A2:C2')
    .setValues([EXIT_HEADERS])
    .setFontWeight('bold')
    .setBackground('#1a2e5a')
    .setFontColor('#ffffff');
  sheet.setFrozenRows(2);
  sheet.setRowHeight(1, 48);
  sheet.setColumnWidth(1, 210);
  sheet.setColumnWidth(2, 520);
  sheet.setColumnWidth(3, 170);
  return sheet;
}

function democracySubmissionExists(ss, submissionId) {
  const sheet = ss.getSheetByName(DEMOCRACY_TAB);
  if (!sheet || sheet.getLastRow() < 2) return false;
  return sheet.getRange(2, 14, sheet.getLastRow() - 1, 1)
    .createTextFinder(submissionId)
    .matchEntireCell(true)
    .findNext() !== null;
}

function writeDemocracyTab(ss, row) {
  let sheet = ss.getSheetByName(DEMOCRACY_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(DEMOCRACY_TAB);
    sheet.appendRow(DEMOCRACY_HEADERS);
    sheet.getRange(1, 1, 1, DEMOCRACY_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#075e61')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 90);
    sheet.setColumnWidth(2, 70);
    sheet.setColumnWidth(3, 180);
    sheet.setColumnWidth(4, 150);
    for (let column = 5; column <= 12; column += 1) sheet.setColumnWidth(column, 320);
    sheet.setColumnWidth(13, 160);
  }
  sheet.getRange(1, 1, 1, DEMOCRACY_HEADERS.length).setValues([DEMOCRACY_HEADERS]);
  sheet.appendRow(row);
  sheet.getRange(sheet.getLastRow(), 5, 1, 8).setWrap(true).setVerticalAlignment('top');
}

// ════════════════════════════════════════════════════════════════
//  writeSkillTab — writes skill builder score to its own tab
// ════════════════════════════════════════════════════════════════
function writeSkillTab(ss, row) {
  const tabName = 'Skill Builders';
  const headers = ['Date', 'Period', 'Student Name', 'Activity', 'Level', 'Score', 'Total', 'Percent', 'Time Spent', 'Submitted At'];
  let sheet = ss.getSheetByName(tabName);

  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold')
               .setBackground('#0d7d7d')
               .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 90);
    sheet.setColumnWidth(2, 70);
    sheet.setColumnWidth(3, 160);
    sheet.setColumnWidth(4, 220);
    sheet.setColumnWidth(5, 80);
    sheet.setColumnWidth(6, 60);
    sheet.setColumnWidth(7, 60);
    sheet.setColumnWidth(8, 70);
    sheet.setColumnWidth(9, 90);
    sheet.setColumnWidth(10, 150);
  }

  sheet.appendRow(row);

  // Conditional formatting: red if below 70%
  const lastRow = sheet.getLastRow();
  const pctVal = row[7] ? parseInt(row[7]) : 100;
  if (pctVal < 70) {
    sheet.getRange(lastRow, 1, 1, headers.length)
         .setBackground('#fee2e2');
  }
}

// ════════════════════════════════════════════════════════════════
//  doGet — health check
// ════════════════════════════════════════════════════════════════
function doGet(e) {
  const submissionId = String((e && e.parameter && e.parameter.submissionId) || '').trim();
  const type = String((e && e.parameter && e.parameter.type) || 'exit').trim();
  const callback = String((e && e.parameter && e.parameter.callback) || '').trim();
  let payload = type === 'pool-health' ? { poolScores: true, rosterInitials: true, poolLessons: Object.keys(POOL_PRACTICES) } : { running: true };

  if (type === 'student-check-in-health') payload = { studentCheckIn: Boolean(studentCheckInSecret_()) };
  if (type === 'activity-finish-health') Object.assign(payload,{activityFinishes:true,milestones:true});
  if (type === 'rotunda-completion-health') payload.rotundaCompletion = true;

  if (submissionId) {
    const ss = SpreadsheetApp.openByUrl(SHEET_URL);
    const saved = type === 'democracy-filtered'
      ? democracySubmissionExists(ss, submissionId)
      : submissionExists(ss, submissionId);
    payload = { saved: saved, submissionId: submissionId, type: type };
  }

  if (/^[a-zA-Z_$][0-9a-zA-Z_$.]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + '(' + JSON.stringify(payload) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function recordRotundaCompletion_(body) {
  const {sessionId, clientId} = body;
  const identity = body.sessionToken ? verifyStudentSession_(body.sessionToken) : null;
  const period = identity ? identity.period : body.period;
  const name = identity ? identity.name : body.name;
  const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  if (!Object.hasOwn(TABS, period) || typeof name !== 'string' || (!identity && !/^\S+ [\p{L}]\.$/u.test(name)) ||
      typeof sessionId !== 'string' || typeof clientId !== 'string' ||
      !uuid.test(sessionId) || !uuid.test(clientId)) {
    throw Error('Rotunda completion details are missing.');
  }
  const ss = SpreadsheetApp.openByUrl(SHEET_URL);
  const student = identity ? identity.name : resolveRosterName_(ss, period, name);
  const response = UrlFetchApp.fetch('https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site/state', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({sessionId, clientId})
  });
  if (response.getResponseCode() !== 200) throw Error('Rotunda could not verify the climb.');
  const climb = JSON.parse(response.getContentText());
  const today = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
  if (climb.done !== true || climb.sessionId !== sessionId || climb.date !== today ||
      !climb.curriculumId || /^\d(,\d)*$/.test(climb.curriculumId) || !Array.isArray(climb.ids) || climb.ids.length !== 7) {
    throw Error('Finish today’s daily climb before recording completion.');
  }

  const sheet = ss.getSheetByName('Rotunda Do Now');
  if (!sheet) throw Error('The classroom board is unavailable.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const last = sheet.getLastRow();
    const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 5).getDisplayValues() : [];
    if (rows.some(row => row[0] === today && row[4] === sessionId && (row[1] !== period || row[2] !== student))) {
      throw Error('This climb is already recorded for another student.');
    }
    if (!rows.some(row => row[0] === today && row[1] === period && row[2] === student)) {
      const target = sheet.getRange(last + 1, 1, 1, 5);
      target.setNumberFormat('@');
      target.setValues([[today, period, student, new Date().toISOString(), sessionId]]);
      SpreadsheetApp.flush();
    }
    verifiedFinishLocked_(identity, 'rotunda', {date:today,clientId});
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify({result: 'success'}))
    .setMimeType(ContentService.MimeType.JSON);
}

// Keep one row per period, roster name, and individually assigned lesson.
const POOL_PRACTICES = {
    '1.1': 'unit1-founding-promise-concept-practice',
    '1.2': 'unit1-democracy-filtered-concept-practice',
    '1.3': 'unit1-history-concept-practice',
    '1.4': 'unit1-topic-16-concept-practice',
    '1.5': 'unit1-topic-17-19-concept-practice',
    '2.1': 'unit2-concept-practice',
    '2.2': 'unit2-topic-23-concept-practice',
    '2.3': 'unit2-executive-concept-practice',
    '2.4': 'unit2-bureaucracy-concept-practice',
    '2.5': 'unit2-judiciary-concept-practice'
  };

function recordPoolScore(body) {
  const identity = body.sessionToken ? verifyStudentSession_(body.sessionToken) : null;
  if (!identity && PropertiesService.getScriptProperties().getProperty('APG_REQUIRE_POOL_SESSION') === 'true') {
    throw new Error('Sign in before saving your score.');
  }
  const period = identity ? identity.period : String(body.period || '').trim();
  const name = identity ? identity.name : String(body.name || '').trim().replace(/\s+/g, ' ');
  const lesson = String(body.lesson || '').trim();

  if (!Object.prototype.hasOwnProperty.call(TABS, period) || !name || name.length > 100 ||
      !Object.prototype.hasOwnProperty.call(POOL_PRACTICES, lesson) || !Array.isArray(body.answers)) {
    throw new Error('Choose your class period and name.');
  }
  const ss = SpreadsheetApp.openByUrl(SHEET_URL);
  const canonical = identity ? identity.name : resolveRosterName_(ss, period, name);

  const response = UrlFetchApp.fetch('https://wpr-creator.github.io/APG/pool-practices.json');
  const questions = JSON.parse(response.getContentText())[POOL_PRACTICES[lesson]];
  if (!questions || questions.length !== body.answers.length ||
      questions.some(function(question, i) { return !question.choices.includes(body.answers[i]); })) {
    throw new Error('Your answers do not match the current practice set.');
  }
  const correct = questions.reduce(function(total, question, index) {
    return total + Number(question.correct === body.answers[index]);
  }, 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const tabName = 'Concept Practice Scores';
    let tab = ss.getSheetByName(tabName);
    if (!tab) {
      tab = ss.insertSheet(tabName);
      tab.appendRow(['Period', 'Student', 'Lesson', 'Correct', 'Total', 'Best score', 'Updated']);
      tab.setFrozenRows(1);
      tab.getRange('F2:F').setNumberFormat('0%');
    }
    const count = tab.getLastRow() - 1;
    const rows = count ? tab.getRange(2, 1, count, 6).getValues() : [];
    const index = rows.findIndex(function(row) {
      return row[0] === period && row[1] === canonical && String(row[2]) === lesson;
    });
    const best = correct / questions.length;
    if (index < 0 || best > Number(rows[index][5])) {
      const row = index < 0 ? tab.getLastRow() + 1 : index + 2;
      tab.getRange(row, 3).setNumberFormat('@');
      tab.getRange(row, 1, 1, 7).setValues([[period, canonical, lesson, correct, questions.length, best, new Date()]]);
    }
    SpreadsheetApp.flush();
    verifiedFinishLocked_(identity, 'core:' + lesson, {correct,total:questions.length});
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify({result: 'success'}))
    .setMimeType(ContentService.MimeType.JSON);
}

// The private Aeries Student ID Map uses Period, Student and Student ID.
function studentCheckInSecret_() {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('APG_STUDENT_CHECK_IN_SECRET');
  return secret && secret.length >= 40 && props.getProperty('APG_CHECK_IN_ROSTER_ID') &&
    props.getProperty('APG_STUDENT_CHECK_IN_ENABLED') === 'true'
    ? secret : '';
}

function studentDigest_(value, secret) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value, secret)).replace(/=+$/, '');
}

function studentJson_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function startStudentSession_(body) {
  const deny = () => studentJson_({result: 'error', message: 'Check your student number or ask your teacher.'});
  const secret = studentCheckInSecret_();
  const number = String(body.studentNumber || '').trim();
  if (!secret || !/^\d{3,14}$/.test(number)) return deny();
  const key = studentDigest_('roster:' + number, secret);
  const props = PropertiesService.getScriptProperties();
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const throttleKey = 'apg_attempt_' + key;
    const attempts = Number(cache.get(throttleKey) || 0);
    if (attempts >= 12) return deny();
    cache.put(throttleKey, String(attempts + 1), 900);
    const matches = studentIdMap_().filter(row => row[2].trim() === number);
    if (matches.length !== 1) return deny();
    const [period, mapName] = matches[0].map(value => value.trim());
    if (!Object.prototype.hasOwnProperty.call(TABS, period) || !mapName) return deny();
    const name = resolveRosterName_(SpreadsheetApp.openByUrl(SHEET_URL), period, mapName);
    const [surname, given] = name.split(/,\s*/, 2);
    if (!surname || !given) return deny();
    const firstName = PRIVATE_ROSTER_FIRST_NAMES[period + ':' + name] || given.trim().split(/\s+/)[0];
    const display = firstName + ' ' + [...surname.trim()][0].toUpperCase() + '.';
    const nonce = Utilities.getUuid() + Utilities.getUuid();
    const token = key + '.' + nonce;
    const expires = Date.now() + 8 * 60 * 60 * 1000;
    props.setProperty('apg_session_' + key, JSON.stringify({
      digest: studentDigest_('token:' + token, secret), period, name, expires
    }));
    cache.remove(throttleKey);
    return studentJson_({result: 'success', token, period, display, expires});
  } finally {
    lock.releaseLock();
  }
}

function verifyStudentSession_(token) {
  const secret = studentCheckInSecret_();
  const match = typeof token === 'string' && token.match(/^([A-Za-z0-9_-]{43})\.[0-9a-f-]{72}$/i);
  if (!secret || !match) throw new Error('Sign in again to save your score.');
  const props = PropertiesService.getScriptProperties();
  const property = 'apg_session_' + match[1];
  const session = JSON.parse(props.getProperty(property) || 'null');
  if (!session || session.expires <= Date.now() || session.digest !== studentDigest_('token:' + token, secret)) {
    throw new Error('Sign in again to save your score.');
  }
  return {...session, property};
}

function endStudentSession_(token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const session = verifyStudentSession_(token);
    PropertiesService.getScriptProperties().deleteProperty(session.property);
    return studentJson_({result: 'success'});
  } finally {
    lock.releaseLock();
  }
}

function studentIdMap_() {
  const id = PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID');
  if (!id) throw new Error('Set the private student ID workbook first.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName('Student ID Map');
  if (!sheet || sheet.getLastRow() < 2) throw new Error('The private student ID map is unavailable.');
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues()
    .map(row => row.map(value => String(value ?? '').trim()));
}

function studentGameProgress_(body) {
  const student = verifyStudentSession_(body.sessionToken);
  const games = ['red-tape', 'room-for-discretion', 'beat-the-bench', 'rotunda', '260-days-at-work', 'harrison-recall',
    ...Object.keys(POOL_PRACTICES).map(lesson => 'pool-' + lesson),
    // Scan checkpoints only. No grade, completion or award rules are registered here.
    ...['3.1','3.2','3.3','3.4','3.5','3.6','3.7','4.1','4.2','4.3','4.4','4.5','5.1','5.2','5.3','5.4','5.5'].map(lesson => 'pool-' + lesson)];
  if (!games.includes(body.game) || !['read', 'save'].includes(body.action)) {
    throw new Error('Unknown game progress request.');
  }
  const json = body.action === 'save' ? JSON.stringify(body.checkpoint) : '';
  if (body.action === 'save' && (!json || json.length > 44000 ||
      !body.checkpoint || typeof body.checkpoint !== 'object' || Array.isArray(body.checkpoint))) {
    throw new Error('This checkpoint could not be saved.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const workbook = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID'));
    let sheet = workbook.getSheetByName('Game Progress');
    if (!sheet && body.action === 'read') return studentJson_({result: 'success', revision: '', checkpoint: null});
    if (!sheet) {
      sheet = workbook.insertSheet('Game Progress');
      sheet.appendRow(['Session account key', 'Game', 'Revision', 'Checkpoint', 'Updated']);
      sheet.setFrozenRows(1);
    }
    const key = student.property;
    const count = sheet.getLastRow() - 1;
    const rows = count ? sheet.getRange(2, 1, count, 2).getValues() : [];
    const match = rows.findIndex(row => row[0] === key && row[1] === body.game);
    const row = match < 0 ? sheet.getLastRow() + 1 : match + 2;
    const [revision, stored] = match < 0 ? ['', ''] : sheet.getRange(row, 3, 1, 2).getValues()[0];
    if (body.action === 'read') return studentJson_({result: 'success', revision, checkpoint: stored ? JSON.parse(stored) : null});
    if (stored === json) return studentJson_({result: 'success', revision});
    if (body.revision !== revision) return studentJson_({result: 'conflict'});
    const next = Utilities.getUuid();
    sheet.getRange(row, 1, 1, 4).setNumberFormat('@').setValues([[key, body.game, next, json]]);
    sheet.getRange(row, 5).setValue(new Date());
    SpreadsheetApp.flush();
    return studentJson_({result: 'success', revision: next});
  } finally {
    lock.releaseLock();
  }
}

// First finishes are independent of grades, high scores and replaceable checkpoints.
// Stable IDs are never URLs, build versions, question hashes or student display names.
function recordActivityFinish_(body) {
  const student = verifyStudentSession_(body.sessionToken);
  const id = body.activityId;
  const lessons = Object.keys(POOL_PRACTICES);
  const units = [...new Set(lessons.map(key => key.split('.')[0]))];
  const allowed = [
    'beat-the-bench', 'room-for-discretion:basics', 'room-for-discretion:full-case',
    'red-tape', '260-days-at-work', 'review:mixed', 'article-v', 'democracy-filtered',
    ...lessons.map(key => 'extended:' + key),
    ...lessons.map(key => 'quick-recall:' + key),
    ...[...lessons, ...units].map(key => 'recall:' + key),
    ...units.map(key => 'synthesis:' + key),
    ...units.map(key => 'review:' + key)
  ];
  if (!allowed.includes(id) || !Number.isSafeInteger(body.total) || body.total < 1 ||
      body.total !== body.finished || body.total > 10000) throw Error('Incomplete or unknown activity.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    firstFinishLocked_(student, id);
    SpreadsheetApp.flush();
    achievementFinish_(student,id);
    return studentJson_({result:'success', recorded:true});
  } finally {
    lock.releaseLock();
  }
}

// Call only under the collector script lock. Never return a student's history to the client.
function firstFinishLocked_(student, id) {
  if (!student) return;
  const book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID'));
  let sheet = book.getSheetByName('Activity Completions');
  const header = ['Account key', 'Activity ID', 'First recorded'];
  if (!sheet) {
    sheet = book.insertSheet('Activity Completions');
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  }
  const rows = sheet.getRange(1, 1, sheet.getLastRow(), 3).getValues();
  if (header.some((name, i) => rows[0][i] !== name)) throw Error('Check the activity ledger headers.');
  if (!rows.some(row => row[0] === student.property && row[1] === id)) {
    sheet.appendRow([student.property, id, new Date()]);
  }
}

// Grades and verified daily climbs must still save if the private ledger is unavailable.
function verifiedFinishLocked_(student, id, detail) {
  if (!student) return;
  try {
    firstFinishLocked_(student, id);
    SpreadsheetApp.flush();
  } catch (error) {
    console.error('Activity completion unavailable for ' + id);
  }
  achievementFinish_(student,id,detail);
}

// Private collectible evidence. Publish rule changes without deleting earned IDs.
function milestoneStore_(student, update) {
  const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID'));
  let sheet=book.getSheetByName('Achievement Progress');
  const header=['Account key','Awards','Climb days','Final best','Evidence','Updated'];
  if(!sheet){
    sheet=book.insertSheet('Achievement Progress');
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  }
  if(sheet.getRange(1,1,1,6).getValues()[0].join('|')!==header.join('|')) throw Error('Check achievement headers.');
  const count=sheet.getLastRow()-1;
  const index=count?sheet.getRange(2,1,count,1).getValues().findIndex(r=>r[0]===student.property):-1;
  const row=index<0?count+2:index+2;
  const prior=index<0?'':sheet.getRange(row,5,1,1).getValues()[0][0];
  const s=prior?JSON.parse(prior):{earned:[],facts:[],days:{},matches:{},core:{}};
  if(!prior){
    const ledger=book.getSheetByName('Activity Completions');
    if(ledger && ledger.getLastRow()>1){
      const existing=ledger.getRange(1,1,ledger.getLastRow(),2).getValues();
      s.facts=existing.filter(r=>r[0]===student.property).map(r=>'finish:'+r[1]);
    }
  }
  update(s);
  scoreMilestones_(s);
  const data=JSON.stringify(s);
  if(data.length>47000) throw Error('Achievement row full.');
  if(prior!==data) sheet.getRange(row,1,1,6).setValues([[student.property,s.earned.join(', '),Object.keys(s.days).length,s.best??'',data,new Date()]]);
  SpreadsheetApp.flush();
}

function scoreMilestones_(s) {
  const facts=new Set(s.facts), earned=new Set(s.earned);
  const award=(id,ok)=>{if(ok)earned.add(id);};
  const all=(prefix,items)=>items.every(item=>facts.has(prefix+item));
  const count=prefix=>s.facts.filter(f=>f.startsWith(prefix)).length;
  award('second-chances',facts.has('retry:cleared'));
  award('harrison',facts.has('harrison:ten'));
  award('checks-and-balances',count('check:')>=9);
  award('three-branches',count('check:')>0);
  award('constitutional-convention',all('proposal:',['congress','states']));
  award('bureaucrat',count('department:')>=15);
  award('career-civil-servant',count('shift:')>=4);
  award('historian',all('docs:',MILESTONE_DOCS_));
  award('legal-scholar',all('cases:',MILESTONE_CASES_));
  award('insider',TRIANGLES_.some(id=>all('triangle:'+id+':',[0,1,2])));
  award('washington-insider',NETWORKS_.filter(id=>all('network:'+id+':',[0,1,2,3,4])).length>=3);
  const matches=Object.values(s.matches), wins=matches.filter(p=>p>5).length;
  award('bench-warmer',matches.length>=10);
  award('marshall-win',wins>0);
  award('contempt-of-court',wins>=5);
  award('unanimous-decision',matches.includes(10));
  award('all-terms',all('term:',BENCH_TERMS_));
  award('glutton-for-punishment',all('finish:',['room-for-discretion:full-case','red-tape','260-days-at-work']));
  award('both-routes',all('finish:',['room-for-discretion:full-case','room-for-discretion:basics']));
  const units=[1,2];
  for(const unit of units){
    const lessons=Object.keys(POOL_PRACTICES).filter(id=>id.startsWith(unit+'.'));
    if(!lessons.length) continue;
    const core=all('finish:core:',lessons);
    const available=lessons.filter(id=>EXTENDED_.includes(id));
    const extended=available.length>0 && all('finish:extended:',available);
    award('core-'+unit,core);
    award('overachiever-'+unit,extended);
    award('all-practice-'+unit,core&&extended);
    award('recall-master-'+unit,all('prompt:'+unit+':',PROMPTS_[unit]));
  }
  award('liberty',units.every(u=>earned.has('core-'+u)&&facts.has('finish:recall:'+u)));
  award('all-activities',earned.has('glutton-for-punishment')&&matches.length>0&&earned.has('checks-and-balances')&&
    earned.has('insider')&&earned.has('washington-insider')&&earned.has('bureaucrat')&&
    all('finish:',['article-v','democracy-filtered','rotunda']));
  award('returning-scholar',Object.values(s.core).filter(c=>c.returned).length>=3);
  const dates=Object.keys(s.days).sort();
  award('eagle',dates.length>0);
  award('capitol-resident',dates.length>=50);
  let best=-1, improvements=0;
  for(const date of dates){
    const d=s.days[date];
    if(d.rank===1) earned.add('top-of-the-rotunda');
    if(d.rank && d.score>best){if(best>=0) improvements++;best=d.score;}
  }
  if(best>=0)s.best=best;
  award('summit',best>=480);
  award('personal-best',improvements>=5);
  let streak=0;
  for(const week of SCHOOL_WEEKS_){
    if(!dates.length||week[0]>dates[dates.length-1]) break;
    const played=week.filter(date=>s.days[date]).length;
    award('perfect-attendance',played===week.length);
    if(week.length>=2)streak=played>=2?streak+1:0;
    award('regular',streak>=4);
  }
  s.earned=[...earned];
}

function milestoneBatch_(body){
  const student=verifyStudentSession_(body.sessionToken);
  if(!Array.isArray(body.events)||!body.events.length||body.events.length>40) throw Error('Invalid milestones.');
  const valid=new Set(MILESTONE_FACTS_);
  const accepted=body.events.filter(f=>typeof f==='string'&&
    (valid.has(f)||/^bench:[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}:(?:10|[0-9])$/.test(f)));
  const lock=LockService.getScriptLock(); lock.waitLock(10000);
  try{
    if(accepted.length)milestoneStore_(student,s=>{
      const facts=new Set(s.facts);
      for(const event of accepted){
        if(!event.startsWith('bench:')){facts.add(event);continue;}
        const [,key,points]=event.split(':');
        if(!s.matches.hasOwnProperty(key)&&Object.keys(s.matches).length<500)s.matches[key]=Number(points);
      }
      s.facts=[...facts];
    });
    return studentJson_({result:'success',accepted});
  }finally{lock.releaseLock();}
}

// Only the score service can establish a closed day's points and rank.
function settleClimb_(body){
  const student=verifyStudentSession_(body.sessionToken);
  const {date,clientId}=body;
  if(typeof date!=='string'||!SCHOOL_WEEKS_.some(w=>w.includes(date))||date>=Utilities.formatDate(new Date(),TIME_ZONE,'yyyy-MM-dd')||
     typeof clientId!=='string'||!/^([a-f0-9-]{36})$/.test(clientId))throw Error('Invalid climb date or client.');
  const url='https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site/leaderboard?date='+date+'&clientId='+clientId;
  const board=JSON.parse(UrlFetchApp.fetch(url).getContentText());
  const own=board.own;
  if(board.date!==date||!own||!Number.isInteger(own.score)||own.score<0||own.score>700||
    !Number.isInteger(own.rank)||own.rank<1||!board.rows?.some(r=>r.score===own.score&&r.rank===own.rank))throw Error('Result pending.');
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    milestoneStore_(student,s=>{
      const d=s.days[date];
      if(!d||d.key!==climbClientKey_(date,clientId))throw Error('No matching verified climb.');
      if(!d.rank) {d.score=own.score;d.rank=own.rank;}
    });
    return studentJson_({result:'success',settled:true});
  }finally{lock.releaseLock();}
}

function climbClientKey_(date,clientId){
  return studentDigest_('climb:'+date+':'+clientId,studentCheckInSecret_()).slice(0,22);
}
function achievementFinish_(student,id,detail){
  if(!student)return;
  try{
    milestoneStore_(student,s=>{
      if(!s.facts.includes('finish:'+id))s.facts.push('finish:'+id);
      if(id==='rotunda'&&detail&&SCHOOL_WEEKS_.some(w=>w.includes(detail.date))){
        if(!s.days[detail.date]) s.days[detail.date]={key:climbClientKey_(detail.date,detail.clientId)};
      }
      if(id.startsWith('core:')&&detail){
        const today=Utilities.formatDate(new Date(),TIME_ZONE,'yyyy-MM-dd');
        const lesson=id.slice(5);
        const prior=s.core[lesson];
        if(!prior)s.core[lesson]={first:today,points:detail.correct,total:detail.total};
        else{
          if(prior.first!==today)prior.returned=true;
          if(prior.total===detail.total&&detail.correct-prior.points>=5&&!s.earned.includes('comeback'))s.earned.push('comeback');
        }
      }
    });
  }catch(error){console.error('Milestone sync unavailable for '+id);}
}
// Generated private achievement inventory
const SCHOOL_WEEKS_=[["2026-11-30","2026-12-01","2026-12-03","2026-12-04"],["2026-12-07","2026-12-08","2026-12-10","2026-12-11"],["2026-12-14","2026-12-15","2026-12-17","2026-12-18"],["2027-01-05","2027-01-07","2027-01-08"],["2027-01-11","2027-01-12","2027-01-14","2027-01-15"],["2027-01-19","2027-01-21","2027-01-22"],["2027-01-25","2027-01-26","2027-01-28","2027-01-29"],["2027-02-01","2027-02-02","2027-02-04","2027-02-05"],["2027-02-08","2027-02-09","2027-02-11"],["2027-02-16","2027-02-18","2027-02-19"],["2027-02-22","2027-02-23","2027-02-25","2027-02-26"],["2027-03-01","2027-03-02","2027-03-04","2027-03-05"],["2027-03-08","2027-03-09","2027-03-11","2027-03-12"],["2027-03-15","2027-03-16","2027-03-18","2027-03-19"],["2027-03-22","2027-03-23","2027-03-25","2027-03-26"],["2027-04-05","2027-04-06","2027-04-08","2027-04-09"],["2027-04-12","2027-04-13","2027-04-15","2027-04-16"],["2027-04-19","2027-04-20","2027-04-22","2027-04-23"],["2027-04-26","2027-04-27","2027-04-29","2027-04-30"],["2027-05-03","2027-05-04","2027-05-06","2027-05-07"],["2027-05-10","2027-05-11","2027-05-13","2027-05-14"],["2027-05-17","2027-05-18","2027-05-20","2027-05-21"],["2027-05-24","2027-05-25","2027-05-27"]];
const PROMPTS_={"1":["10j8zf9","1x0trlw","wqxi1w","1ltdl1k","1s32ym3","1sgzclz","14oi31l","f5h0ep","2gx0ad","xcd6sa","1igqhtg","11xunl8","1mlkozj","1sqs0lb","1vowmqy","1txyaps","c008db","kh42eu","uygozc","1qe5btg","3p92so","z04rmh","17a9ewy","gtovtf","1ijj0f2","1d6dcbd","1f78pe3","1imu246","begrdm","bszu24","rhjh4m","njgef9","dvg1lz","ezuq9c","111w13g","111edjp","1eabjoe","1tmui8a","2pspbq","1bvtt1y","b6rw6j","kcst4i","1cvwzd1","1u0taxi","1973vca","b57avs","1bkqdfe","1ovtalx","ipgv5e","o3n9nw","1uitudw","c9sb09","ckdy3e","1qe09xi","1c1l862","13hq7ro","8i11g5","w7a6iv","17w5nk3","1mrlsyh","5yz8zs","lgd2j7","1b2vher","poqtxk"],"2":["wiu4sc","5zx6he","741h3q","6j9rt8","1q9ah1m","jtipt3","yv1k4w","1o4xdkg","mefejj","axparx","1prjmcd","u25arq","1tsyos4","28zlru","1ei7n54","1ebxlwu","1iw7gdj","180nqck","j7p1pu","v39eyj","1b4zs5w","12pgxzv","kbf5e9","efkqws","1eg0b69","of86uj","1aq1jm8","161sfsj","u2d0zt","hgz8tc","1srwcyl","ucifid","foyfnp","4q9aee","1ya7ji0","h29jjm","q3jq4","j1hswu","1lllg5i","zyv5zd","1tss2w8","1qb8olz","figa0j","tny420","17iyt7d","c2wdgr","4kszqr","rucphd","13qsc58","32xz88","jyl1s5","14qjujz","hzp2n3","1nz9zkg","uq6gbk","hjaiua","fn4byq","y0woio","1n9n2tw","wh8jxx","ymdgv5","oeodfe","1gwc9k8","8jbp56","1vw6ir8","qfx3hd","1ogf99w","159q80g","1a7ogai","vci0t9","i88pwd","f73v5e","1s4yapc","1t5kkce","w0ikif","1npu5sf","zofukw","mg2f4z","1l8rxfv","edfkef","1pmheq8","5wxpvr","kjt9nq","1o444sp","17wka0j","1lhbfzl","72agtk","drjme8","17xkw75","15tjpjj","120bi50","fj5xzc","zfy6kd","1lt0dm6","1ekt4qv","15kejlo","egrl3g","65bfo5","1yyi2ce","tthv9g","6422u2","l3bec9","1qyn7q3","1bkx357","1li37mz","10fmucs","hpk4gz","146hrzf","fl4ntv","mgox5t","1qasu6t","1yb9q6r","1bo8oss","12i3jt8","s1ddhq","qkkdu2","qv9g4d","15zlec3","1924ilt","1khzuft","1o0iz9k","1anxxsr","85ciox","1589sbr","2ca3zx","pko309","meyje3","1j9ifws","1kpzxwp","1f0qdoq","f2cqfk","1g9xrdo","1wyfjzy","1ljxwoz","zgpzt8","1dlwyvi","tbat2","1ckgw55","gzhhvr","1xkp9ht","18v1mj0","1bylupx","1mebu0e","v07pji","1dut9ku","1qydukd","lx3f8w","gjz6ha","1xcz89a","xojaoj","pzo9rm","1mifdg0","1nbqd0c","qd6fkl","1r5z9mk","nq7m52","ujy0ny","1r55dy0","1auztcc","7sci26","160y5rp","16qs8kg","1mqka4h","1o4654d","3f1w77","1pw9z2w","1ce5owy","190w9eq","17j8fd","297sbf","qifxmm","d05c3z","17nzvj1","5s4lt1","17kkh8t","pabgzf","1kxaezv","lsqwux","1wc2rpy","18ggdh4","1mrautc","p2pjl","o490jm","xr0az3","pc0hoy","xuii17","d0bqd0","18y79mf","zqjmea","hds9ux","9tui1o","1knx3ml","mxn63e","1c4ec20","ts3iyo","1avz4vu","tev4ox","1d7llid","1uweztp","qh8yf7","b12rdu","qzerff","1w3ejm8","1mcifke","xgdmwd","10cm7ip","wdwvgj","gji89y","1hu7gz7","jpg35z","a5witt","iuqncz","63s3lm","yeas45","1p1ay1l","1evgis1","1w8skdk","d9v5tc","eeh728","1w18d2f","a3agza","1jjyqrd","1mf7lq7","17pg3ab","1rsuh0d","im7ykj","1trykoj","1l17m2","rk3ay6","yg0okw","1pm8iru","1tzqi2j","1a1omu9","ncoo9b","1n39ht3","1au7o9e","w5c4wb","1wwgpi4","1cj1mx9","6kud85","13d4ddv","1ul23o1","1kr2k6m","i9d7cg","11qdpzf","ew9n34","5jltvy","1fn9x63","1n3z7dx","1a5bllw","up5qxk"]};
const EXTENDED_=["1.2","1.3","1.4","1.5","2.1","2.2","2.3","2.4","2.5"];
const MILESTONE_DOCS_=["declaration-of-independence","articles-of-confederation","constitution","federalist-10","federalist-51","brutus-1","federalist-70","federalist-78","letter-birmingham-jail"];
const MILESTONE_CASES_=["marbury-v-madison","mcculloch-v-maryland","us-v-lopez","schenck-v-us","engel-v-vitale","gideon-v-wainwright","tinker-v-des-moines","nyt-v-us","wisconsin-v-yoder","brown-v-board","mcdonald-v-chicago","baker-v-carr","shaw-v-reno","citizens-united-v-fec"];
const TRIANGLES_=["model","airline","crop","drug","air","wireless","deposit","truck","jet","artemis","meals"];
const NETWORKS_=["airline","crop","drug","air","wireless","deposit","truck","aca","tiktok","ev"];
const BENCH_TERMS_=["precedent","stare","restraint","activism","review","original","appellate","district","circuit","cert","four","docket","oral","majority","concurrence","dissent","standing","amicus","solicitor","independence","tenure","federalist"];
const MILESTONE_FACTS_=["retry:cleared","harrison:ten","term:precedent","term:stare","term:restraint","term:activism","term:review","term:original","term:appellate","term:district","term:circuit","term:cert","term:four","term:docket","term:oral","term:majority","term:concurrence","term:dissent","term:standing","term:amicus","term:solicitor","term:independence","term:tenure","term:federalist","shift:water","shift:weather","shift:passport","shift:safety","docs:declaration-of-independence","docs:articles-of-confederation","docs:constitution","docs:federalist-10","docs:federalist-51","docs:brutus-1","docs:federalist-70","docs:federalist-78","docs:letter-birmingham-jail","cases:marbury-v-madison","cases:mcculloch-v-maryland","cases:us-v-lopez","cases:schenck-v-us","cases:engel-v-vitale","cases:gideon-v-wainwright","cases:tinker-v-des-moines","cases:nyt-v-us","cases:wisconsin-v-yoder","cases:brown-v-board","cases:mcdonald-v-chicago","cases:baker-v-carr","cases:shaw-v-reno","cases:citizens-united-v-fec","check:veto","check:override","check:funding","check:nomination","check:review-action","check:confirmation","check:impeachment","check:review-law","check:presidential-impeachment","department:state","department:the-treasury","department:defense","department:justice","department:the-interior","department:agriculture","department:commerce","department:labor","department:health-and-human-services","department:housing-and-urban-development","department:transportation","department:energy","department:education","department:veterans-affairs","department:homeland-security","proposal:states","proposal:congress"].concat(
  TRIANGLES_.flatMap(id=>[0,1,2].map(n=>'triangle:'+id+':'+n)),
  NETWORKS_.flatMap(id=>[0,1,2,3,4].map(n=>'network:'+id+':'+n)),
  Object.keys(PROMPTS_).flatMap(u=>PROMPTS_[u].map(p=>'prompt:'+u+':'+p))
);

function madisonReveal_(body) {
  const student = verifyStudentSession_(body.sessionToken);
  const empty = () => studentJson_({result:'success', editions:[]});
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID')).getSheetByName('Achievement Progress');
    if (!sheet || sheet.getLastRow() < 2) return empty();
    const index = sheet.getRange(2,1,sheet.getLastRow()-1,1).getValues().findIndex(r => r[0] === student.property);
    if (index < 0) return empty();
    const cell = sheet.getRange(index+2,5);
    const state = JSON.parse(cell.getValue());
    const [score,total] = state.mcqBest?.u1 || [];
    if(total!==21 || !Number.isFinite(score) || score<=0 || score>total) return empty();
    const ids = ['mcq-u1-base','mcq-u1-95','mcq-u1-85'];
    const seen = new Set(state.madisonShown || []);
    const pending = [1,2,0].filter(i => score*100>=total*[0,90,80][i] && state.earned.includes(ids[i]) && !seen.has(ids[i]));
    if (!pending.length) return empty();
    const lease = state.madisonOffer;
    if (body.type === 'madison-seen') {
      if (!lease || lease.key !== body.key) return empty();
      for (const i of lease.editions) if (pending.includes(i)) seen.add(ids[i]);
      state.madisonShown = Array.from(seen);
      delete state.madisonOffer;
    } else {
      if (lease && lease.until > Date.now()) return empty();
      state.madisonOffer = {key:Utilities.getUuid(), editions:pending, until:Date.now()+90000};
    }
    cell.setValue(JSON.stringify(state));
    SpreadsheetApp.flush();
    return state.madisonOffer ? studentJson_({result:'success', editions:pending, key:state.madisonOffer.key}) : empty();
  } finally { lock.releaseLock(); }
}

function hamiltonReveal_(body) {
  const student = verifyStudentSession_(body.sessionToken);
  const empty = () => studentJson_({result:'success', editions:[]});
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('APG_CHECK_IN_ROSTER_ID')).getSheetByName('Achievement Progress');
    if (!sheet || sheet.getLastRow() < 2) return empty();
    const index = sheet.getRange(2,1,sheet.getLastRow()-1,1).getValues().findIndex(r => r[0] === student.property);
    if (index < 0) return empty();
    const cell = sheet.getRange(index+2,5);
    const state = JSON.parse(cell.getValue());
    if (!(state.unit2Final?.mcq > 0) || (student.period === '2B' && Date.now() < Date.parse('2026-12-17T12:45:00-08:00'))) return empty();
    const ids = ['hamilton-historical','hamilton-treasury-green','hamilton-lmm'];
    const seen = new Set(state.hamiltonShown || []);
    const pending = [1,2,0].filter(i => state.earned.includes(ids[i]) && !seen.has(ids[i]));
    if (!pending.length) return empty();
    const lease = state.hamiltonOffer;
    if (body.type === 'hamilton-seen') {
      if (!lease || lease.key !== body.key) return empty();
      for (const i of lease.editions) if (pending.includes(i)) seen.add(ids[i]);
      state.hamiltonShown = Array.from(seen);
      delete state.hamiltonOffer;
    } else {
      if (lease && lease.until > Date.now()) return empty();
      state.hamiltonOffer = {key:Utilities.getUuid(), editions:pending, until:Date.now()+90000};
    }
    cell.setValue(JSON.stringify(state));
    SpreadsheetApp.flush();
    return state.hamiltonOffer ? studentJson_({result:'success', editions:pending, key:state.hamiltonOffer.key}) : empty();
  } finally { lock.releaseLock(); }
}
