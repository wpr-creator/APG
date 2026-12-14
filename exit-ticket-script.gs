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
    if (type === 'student-sign-in') return startStudentSession_(body);
    if (type === 'student-sign-out') return endStudentSession_(body.sessionToken);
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
  if (type === 'activity-finish-health') payload.activityFinishes = true;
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
    verifiedFinishLocked_(identity, 'rotunda');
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
    verifiedFinishLocked_(identity, 'core:' + lesson);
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
    ...Object.keys(POOL_PRACTICES).map(lesson => 'pool-' + lesson)];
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
function verifiedFinishLocked_(student, id) {
  if (!student) return;
  try {
    firstFinishLocked_(student, id);
    SpreadsheetApp.flush();
  } catch (error) {
    console.error('Activity completion unavailable for ' + id);
  }
}
