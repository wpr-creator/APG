const GAME_COMPLETION_HEADERS = ['Activity', 'Period', 'Student', 'Completed At', 'Roster Key'];
const GAME_COMPLETION_TAB = 'Game Completions';
const GAME_TICKET_AGE_MS = 8 * 60 * 60 * 1000;

function doGet() {
  schoolAccount_();
  return HtmlService.createHtmlOutputFromFile('Game')
    .setTitle('AP Government · Game check-in')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function gameRoster() {
  const account = schoolAccount_();
  const config = gameConfig_();
  const periods = new Map();
  for (const student of eligibleStudents_(config, account)) {
    if (!periods.has(student.period)) periods.set(student.period, []);
    periods.get(student.period).push({name: student.label, key: student.key});
  }
  return {
    title: config.title,
    periods: Array.from(periods, ([period, students]) => ({
      period,
      students: students.sort((a, b) => a.name.localeCompare(b.name))
    })).sort((a, b) => a.period.localeCompare(b.period))
  };
}

function startGame(period, key) {
  const account = schoolAccount_();
  const config = gameConfig_();
  const student = selectedStudent_(config, account, period, key);
  const ticket = [Date.now(), student.key, Utilities.getUuid()].join('.');
  return {
    gameUrl: config.url,
    ticket: ticket + '.' + signature_(config.secret, [config.activity, config.url, account, ticket])
  };
}

function recordGameCompletion(period, ticket) {
  const account = schoolAccount_();
  const config = gameConfig_();
  const pattern = /^(\d{13})\.([A-Za-z0-9_-]{43})\.([0-9a-f-]{36})\.([A-Za-z0-9_-]{43})$/;
  const match = typeof ticket === 'string' && ticket.match(pattern);
  const age = match && Date.now() - Number(match[1]);
  if (!match || age < 0 || age > GAME_TICKET_AGE_MS ||
      signature_(config.secret, [config.activity, config.url, account, match.slice(1, 4).join('.')]) !== match[4]) {
    throw Error('Your check-in expired. Start again from the class link.');
  }
  const student = selectedStudent_(config, account, period, match[2]);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.openById(config.sheetId);
    const sheet = book.getSheetByName(GAME_COMPLETION_TAB) || book.insertSheet(GAME_COMPLETION_TAB);
    if (!sheet.getLastRow()) sheet.appendRow(GAME_COMPLETION_HEADERS);
    const rows = sheet.getDataRange().getValues();
    if (!GAME_COMPLETION_HEADERS.every((value, index) => rows[0][index] === value)) {
      throw Error('Your teacher needs to check the Game Completions sheet.');
    }
    if (!rows.slice(1).some(row => row[0] === config.activity && row[4] === student.key)) {
      sheet.appendRow([config.activity, sheetText_(student.period), sheetText_(student.label), new Date(), student.key]);
      SpreadsheetApp.flush();
    }
    return {saved: true};
  } finally {
    lock.releaseLock();
  }
}

function gameConfig_() {
  const config = PropertiesService.getScriptProperties().getProperties();
  const {ROSTER_SHEET_ID: sheetId, GAME_URL: url, ACTIVITY_ID: activity, ACTIVITY_TITLE: title, GAME_COMPLETION_SECRET: secret} = config;
  // The game must be a student-facing page in this course repository.
  const validGame = /^https:\/\/wpr-creator\.github\.io\/APG\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.html(?:#[a-z0-9_-]+)?$/i;
  if (!sheetId || !validGame.test(url || '') || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(activity || '') ||
      !title?.trim() || !secret || secret.length < 32) {
    throw Error('The game check-in has not been set up yet.');
  }
  return {sheetId, url, activity, title: title.trim(), secret};
}

function schoolAccount_() {
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  if (!/^[^\s@]+@ofarrellschool\.org$/.test(email)) throw Error('Open the class link with your O’Farrell account.');
  return email;
}

function signature_(secret, parts) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(JSON.stringify(parts), secret, Utilities.Charset.UTF_8)
  ).replace(/=+$/, '');
}

function rosterDisplay_(name, preferred) {
  const comma = name.indexOf(',');
  const words = name.split(/\s+/);
  const first = preferred || (comma >= 0 ? name.slice(comma + 1).trim().split(/\s+/)[0] : words[0]);
  const last = comma >= 0 ? name.slice(0, comma).trim() : words.length > 1 ? words[words.length - 1] : '';
  const initial = Array.from(last)[0];
  return first + (initial ? ' ' + initial.toLocaleUpperCase() + '.' : '');
}

function eligibleStudents_(config, account) {
  const roster = SpreadsheetApp.openById(config.sheetId).getSheetByName('Rosters');
  if (!roster) throw Error('Your teacher needs to check the roster.');
  const students = new Map();
  for (const row of roster.getDataRange().getDisplayValues().slice(1)) {
    const [period = '', name = '', email = '', preferred = ''] = row.map(value => String(value).trim());
    if (!period || !name) continue;
    const key = signature_(config.secret, ['roster', period, name]);
    const student = students.get(key) || {
      period, label: rosterDisplay_(name, preferred), key, emails: new Set()
    };
    if (email) student.emails.add(email.toLowerCase());
    students.set(key, student);
  }
  const matched = [...students.values()].filter(student => student.emails.has(account));
  // An account with a roster match can only select its own entries. Unmapped
  // school accounts can select entries where the teacher has left email blank.
  return matched.length ? matched : [...students.values()].filter(student => !student.emails.size);
}

function selectedStudent_(config, account, period, key) {
  const student = eligibleStudents_(config, account).find(entry => entry.period === period && entry.key === key);
  if (!student) throw Error('Choose your period and name again, or ask your teacher to check the roster.');
  return student;
}

function sheetText_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
