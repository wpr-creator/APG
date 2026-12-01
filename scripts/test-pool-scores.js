const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const bank = require('../pool-practices.json');
const rows = [];
let locked = false;
const sheet = {
  getLastRow: () => rows.length,
  appendRow: row => rows.push(row),
  setFrozenRows() {},
  getRange(row, column, count, width) {
    return {
      setNumberFormat() {},
      getValues: () => rows.slice(row - 1, row - 1 + count).map(values => values.slice(0, width)),
      setValues(values) {
        assert(locked);
        rows[row - 1] = values[0];
      }
    };
  }
};
const roster = {getLastRow: () => 2, getRange: () => ({getDisplayValues: () => [['1A', 'Practice Student']]})};
const workbook = {
  getSheetByName: name => name === 'Rosters' ? roster : rows.length ? sheet : null,
  insertSheet: () => sheet
};
const context = vm.createContext({
  SpreadsheetApp: {openByUrl: () => workbook, flush: () => assert(locked)},
  UrlFetchApp: {fetch: () => ({getContentText: () => JSON.stringify(bank)})},
  LockService: {getScriptLock: () => ({
    waitLock() {assert(!locked); locked = true;},
    releaseLock() {assert(locked); locked = false;}
  })},
  ContentService: {createTextOutput: value => ({setMimeType: () => JSON.parse(value)}), MimeType: {JSON: 'json'}},
  Logger: {log() {}}
});
vm.runInContext(fs.readFileSync(require.resolve('../exit-ticket-script.gs'), 'utf8'), context);
const questions = bank['unit2-topic-23-concept-practice'];
const correct = questions.map(question => question.correct);
const wrong = questions.map(question => question.choices.find(answer => answer !== question.correct));
function submit(answers, overrides) {
  return context.doPost({postData: {contents: JSON.stringify({
    type: 'pool-score', period: '1A', name: 'practice student', lesson: '2.2', answers, ...overrides
  })}});
}

assert.equal(context.doGet({parameter: {type: 'pool-health'}}).poolScores, true);
assert.equal(submit(wrong).result, 'success');
assert.equal(rows[1][5], 0);
assert.equal(submit(correct).result, 'success');
assert.deepEqual(Array.from(rows[1].slice(3, 6)), [20, 20, 1]);
assert.equal(submit(wrong).result, 'success');
assert.equal(rows[1][5], 1);
assert.equal(rows[1][1], 'Practice Student');
assert.equal(rows.length, 2);
assert.equal(submit(correct, {lesson: '1.1'}).result, 'error');
assert.equal(submit(correct, {period: '2B'}).result, 'error');
assert.equal(submit(['invalid', ...correct.slice(1)]).result, 'error');
assert.equal(submit(correct.slice(1)).result, 'error');
assert.equal(rows.length, 2);
console.log('Pool score collector passed: server-side scoring, roster matching, higher-score replacement, and invalid submission handling.');

for (const [lesson, id] of [
  ['1.1', 'unit1-founding-promise-concept-practice'],
  ['1.2', 'unit1-democracy-filtered-concept-practice']
]) {
  const answers = bank[id].map(question => question.correct);
  assert.equal(submit(answers, {lesson}).result, 'success');
  const record = rows.find(row => row[2] === lesson);
  assert.equal(record[3], answers.length);
  assert.equal(record[5], 1);
}
assert.equal(rows.length, 4);
console.log('Lessons 1.1 and 1.2 save separate best-score rows.');
