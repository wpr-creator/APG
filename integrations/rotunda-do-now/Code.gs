const ZONE = 'America/Los_Angeles';
const SCORE_ORIGIN = 'https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site';

function doGet() {
  const page = HtmlService.createTemplateFromFile('Senate');
  page.today = today_();
  page.classes = classes_();
  return page.evaluate().setTitle('Rotunda · Senate Floor');
}

function today_() {
  return Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd');
}

function rows_(sheetName) {
  const sheet = sheet_(sheetName);
  return sheet.getLastRow() < 2 ? [] : sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getDisplayValues();
}

function sheet_(name) {
  const id = PropertiesService.getScriptProperties().getProperty('ROSTER_SHEET_ID');
  if (!id) throw Error('The classroom spreadsheet has not been configured.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(name);
  if (!sheet) throw Error('Missing tab: ' + name);
  return sheet;
}

function active_(value) {
  return /^(true|yes|1|active)$/i.test(String(value).trim());
}

function classes_() {
  const account = Session.getActiveUser().getEmail().trim().toLowerCase();
  if (!account) return [];
  return [...new Set(rows_('Rotunda Teachers')
    .filter(([email, classroom, active]) => classroom.trim() && email.trim().toLowerCase() === account && active_(active))
    .map(([, classroom]) => classroom.trim()))].sort();
}

// Use the same canonical period and roster name as Concept Practice scoring.
function roster_() {
  return rows_('Rosters').filter(([period, name]) => period.trim() && name.trim()).map(([period, name, , preferredName]) => {
    const classroom = period.trim();
    const id = name.trim();
    const givenNames = id.includes(',') ? id.split(',')[1].trim() : id;
    const firstName = String(preferredName || '').trim() || givenNames.split(/\s+/)[0];
    const initial = id.includes(',') ? [...id][0].toUpperCase() : '';
    return {id, classroom, firstName, alias: initial ? firstName + ' ' + initial + '.' : firstName};
  });
}

function validDate_(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function getSenateBoard(classroom, date) {
  if (!classes_().includes(classroom)) throw Error('This classroom is unavailable to your account.');
  if (!validDate_(date)) throw Error('Choose an activity date.');
  const done = new Set(rows_('Rotunda Do Now').filter(row => row[0] === date && row[1] === classroom).map(row => row[2]));
  return roster_().filter(student => student.classroom === classroom)
    .sort((a,b) => a.firstName.localeCompare(b.firstName, 'en', {sensitivity:'base'}) || a.id.localeCompare(b.id))
    .map(student => ({name:student.firstName, done:done.has(student.id)}));
}

function getSenateLeaders(classroom, date) {
  if (!classes_().includes(classroom)) throw Error('This classroom is unavailable to your account.');
  if (!validDate_(date)) throw Error('Choose an activity date.');
  const response = UrlFetchApp.fetch(SCORE_ORIGIN + '/leaderboard?date=' + encodeURIComponent(date));
  const board = JSON.parse(response.getContentText());
  if (board.date !== date || !Array.isArray(board.rows)) throw Error('Standings are unavailable.');
  return board.rows.slice(0, 3).map(({rank, nickname, score}) => {
    if (!Number.isInteger(rank) || rank < 1 || typeof nickname !== 'string' || nickname.length > 60 ||
        !Number.isInteger(score) || score < 0 || score > 700) throw Error('Standings are unavailable.');
    return {rank, nickname, score};
  });
}

function submitRotundaCompletion(body) {
  if (!Session.getActiveUser().getEmail()) {
    throw Error('Sign in to your school Google account to submit.');
  }
  return record_(body);
}

function record_(body) {
  const id = String(body.name || '').trim();
  const classroom = String(body.period || '').trim();
  const uuid = /^[a-z0-9-]{30,50}$/i;
  if (!id || !classroom || !uuid.test(body.sessionId || '') || !uuid.test(body.clientId || '')) {
    throw Error('Choose your period and name, then finish your Rotunda climb.');
  }
  const response = UrlFetchApp.fetch(SCORE_ORIGIN + '/state', {
    method:'post', contentType:'application/json', muteHttpExceptions:true,
    payload:JSON.stringify({clientId:body.clientId, sessionId:body.sessionId})
  });
  if (response.getResponseCode() !== 200) throw Error('Rotunda could not verify this climb.');
  const climb = JSON.parse(response.getContentText());
  if (climb.done !== true || climb.sessionId !== body.sessionId || climb.date !== today_() || !Array.isArray(climb.ids) || climb.ids.length !== 7 || /^\d(,\d)*$/.test(climb.curriculumId || '') || !climb.curriculumId) {
    throw Error('Finish today’s seven-prompt climb first.');
  }
  const matches = roster_().filter(student => student.classroom === classroom && (student.id === id || student.alias === id));
  if (matches.length !== 1) throw Error('That name and period do not match the AP Gov roster.');
  const student = matches[0];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const submissions = rows_('Rotunda Do Now').filter(row => row[0] === climb.date);
    if (submissions.some(row => row[4] === climb.sessionId && (row[1] !== classroom || row[2] !== student.id))) {
      throw Error('This climb has already been recorded for another student.');
    }
    if (!submissions.some(row => row[1] === student.classroom && row[2] === student.id)) {
      const sheet = sheet_('Rotunda Do Now');
      const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, 5);
      range.setNumberFormat('@');
      range.setValues([[climb.date, student.classroom, student.id, new Date().toISOString(), climb.sessionId]]);
      SpreadsheetApp.flush();
    }
    return {ok:true};
  } finally {
    lock.releaseLock();
  }
}
