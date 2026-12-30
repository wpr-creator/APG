const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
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
const roster = {getLastRow: () => 2, getRange: () => ({getDisplayValues: () => [['1A', 'Student, Practice'], ['1A', 'Practice Student']]})};
const properties = new Map();
const attemptCache = new Map();
const propertyStore = {getProperty: key => properties.get(key), setProperty: (key, value) => properties.set(key, value), deleteProperty: key => properties.delete(key)};
const checkInRoster = {getLastRow: () => 2, getRange: () => ({
  getValues: () => [['1A', 'Student, Practice', 900000001]]
})};
const checkpoints = [['Account', 'Game', 'Revision', 'Checkpoint', 'Updated']];
const progressSheet = {
  getLastRow: () => checkpoints.length,
  getRange(row, column, count, width) {
    return {
      getValues: () => checkpoints.slice(row - 1, row - 1 + count).map(values => values.slice(column - 1, column - 1 + width)),
      setNumberFormat() { return this; },
      setValues(values) { checkpoints[row - 1] = values[0]; },
      setValue(value) { checkpoints[row - 1][column - 1] = value; }
    };
  }
};
const completions = [];
const ledger = {
  getLastRow: () => completions.length,
  appendRow(row) {assert(locked);completions.push(row);},
  setFrozenRows() {},
  getRange() {assert(locked);return {getValues:()=>completions};}
};
const evidence=[];
const milestoneSheet={
  ...progressSheet,
  appendRow(row){evidence.push(row);}, setFrozenRows(){},
  getLastRow:()=>evidence.length,
  getRange(row,col,num,width){
    assert(locked);
    return {
      getValues:()=>evidence.slice(row-1,row-1+num).map(r=>r.slice(col-1,col-1+width)),
      setValues(values){ evidence[row-1]=values[0]; }
    };
  }
};
const workbook = {
  getSheetByName: name => name==='Achievement Progress' ? (evidence.length?milestoneSheet:null) : name === 'Activity Completions' ? (completions.length ? ledger : null) : name === 'Rosters' ? roster : name === 'Student ID Map' ? checkInRoster : name === 'Game Progress' ? progressSheet : rows.length ? sheet : null,
  insertSheet: name => name==='Achievement Progress'?milestoneSheet:name === 'Activity Completions' ? ledger : sheet
};
const context = vm.createContext({
  PropertiesService: {getScriptProperties: () => propertyStore},
  CacheService: {getScriptCache: () => ({get: key => attemptCache.get(key), put: (key, value) => attemptCache.set(key, value), remove: key => attemptCache.delete(key)})},
  Utilities: {
    formatDate:()=> '2026-12-14',
    base64EncodeWebSafe: bytes => Buffer.from(bytes).toString('base64url'),
    computeHmacSha256Signature: (value, secret) => crypto.createHmac('sha256', secret).update(value).digest(),
    getUuid: () => crypto.randomUUID()
  },
  SpreadsheetApp: {openByUrl: () => workbook, openById: () => workbook, flush: () => assert(locked)},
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
// A client can retry the same submission after losing the success response.
const recordedRow = rows[1];
assert.equal(submit(correct).result, 'success');
assert.equal(rows.length, 2);
assert.equal(rows[1], recordedRow);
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

const pilotSecret = crypto.randomBytes(32).toString('hex');
const authHealth = () => context.doGet({parameter: {type: 'student-check-in-health'}}).studentCheckIn;
const call = body => context.doPost({postData: {contents: JSON.stringify(body)}});
assert.equal(authHealth(), false);
properties.set('APG_STUDENT_CHECK_IN_SECRET', pilotSecret);
properties.set('APG_CHECK_IN_ROSTER_ID', 'fictional-private-workbook');
properties.set('APG_STUDENT_CHECK_IN_ENABLED', 'true');
assert.equal(authHealth(), true);
vm.runInContext("PRIVATE_ROSTER_FIRST_NAMES['1A:Student, Practice'] = 'Preferred'", context);
const studentNumber = '900000001';
assert.equal(call({type: 'student-sign-in', studentNumber: '900000002'}).result, 'error');
const session = call({type: 'student-sign-in', studentNumber});
assert.equal(session.result, 'success');
assert.equal(session.display, 'Preferred S.');
assert.equal(session.period, '1A');
assert.ok(!JSON.stringify(session).includes(studentNumber));
assert.ok(!Object.hasOwn(session, 'name'));
const beforeAuthenticatedScore = rows.length;
properties.set('APG_REQUIRE_POOL_SESSION', 'true');
assert.equal(submit(correct).result, 'error');
assert.equal(submit(correct, {sessionToken: session.token + '0'}).result, 'error');
assert.equal(submit(correct, {sessionToken: session.token, period: '2B', name: 'Different Student'}).result, 'success');
assert.equal(rows.length, beforeAuthenticatedScore + 1);
assert.equal(rows.at(-1)[0], '1A');
assert.equal(rows.at(-1)[1], 'Student, Practice');
assert.equal(call({type: 'student-sign-out', sessionToken: session.token}).result, 'success');
assert.equal(submit(correct, {sessionToken: session.token}).result, 'error');
const renewed = call({type: 'student-sign-in', studentNumber});
const game = {type: 'game-progress', game: 'beat-the-bench', sessionToken: renewed.token};
assert.equal(call({...game, action: 'read'}).checkpoint, null);
const first = call({...game, action: 'save', revision: '', checkpoint: {round: 1}});
assert.equal(first.result, 'success');
assert.equal(call({...game, action: 'save', revision: '', checkpoint: {round: 1}}).revision, first.revision);
assert.equal(call({...game, action: 'read'}).checkpoint.round, 1);
assert.equal(call({...game, action: 'save', revision: '', checkpoint: {round: 2}}).result, 'conflict');
assert.equal(call({...game, action: 'save', revision: first.revision, checkpoint: {round: 2}}).result, 'success');
assert.equal(call({...game, action: 'read', sessionToken: renewed.token + '0'}).result, 'error');
assert.equal(call({...game, action: 'read', game: 'rotunda'}).checkpoint, null);
// Exercise only checkpoint storage. These additional scan sets do not grant scores.
for (const [unit,count] of [[3,7],[4,5],[5,5]]) {
  for(let n=1;n<=count;n++){
    const payload={...game,game:'pool-'+unit+'.'+n};
    const checkpoint={blueBook:{marks:{fiction:'B'}}};
    assert.equal(call({...payload,action:'read'}).checkpoint,null);
    const saved=call({...payload,action:'save',revision:'',checkpoint});
    assert.equal(saved.result,'success');
    assert.equal(call({...payload,action:'read'}).checkpoint.blueBook.marks.fiction,'B');
    assert.equal(call({...payload,action:'save',revision:'',checkpoint:{other:true}}).result,'conflict');
  }
  assert.equal(call({...game,game:'pool-'+unit+'.'+(count+1),action:'read'}).result,'error');
}
// Exercise both routes against the in-memory Apps Script workbook only.
const rfd = {...game, game:'room-for-discretion'};
const B = require('../games/room-for-discretion/basics.js');
const basics = {...B.start(), index:18};
const completedRoutes = B.completedRoutes({basics}, '2026-12-14T12:00:00Z');
const basicsSave = call({...rfd, action:'save', revision:'', checkpoint:{basics,completedRoutes}});
assert.equal(basicsSave.result, 'success');
const bothRoutes = B.completedRoutes({complete:true,completedRoutes}, '2026-12-14T13:00:00Z');
const bothSave = {...rfd, action:'save', revision:basicsSave.revision, checkpoint:{completedRoutes:bothRoutes}};
const savedRoutes = call(bothSave);
assert.equal(savedRoutes.result,'success');
assert.equal(call(bothSave).revision,savedRoutes.revision);
assert.deepEqual(call({...rfd,action:'read'}).checkpoint.completedRoutes,bothRoutes);
assert.equal(completions.length,2);
assert.equal(completions[1][1],'core:2.2');
assert.equal(submit(wrong,{sessionToken:renewed.token}).result,'success');
assert.equal(completions.length,2);
const finish = {type:'activity-finish', sessionToken:renewed.token, activityId:'recall:2.4', total:8, finished:8};
for (const bad of [{activityId:'self-review:congress'},{finished:7},{total:0,finished:0},{activityId:'core:2.4'},{activityId:'rotunda'},{sessionToken:''},{activityId:'unknown'}]) {
 assert.equal(call({...finish,...bad}).result,'error');
}
assert.equal(completions.length,2);
assert.equal(call(finish).recorded,true);
const firstRecord=completions[2];
assert.equal(call({...finish,total:12,finished:12,page:'revised'}).recorded,true);
assert.equal(completions.length,3);
assert.equal(completions[2],firstRecord);
assert.equal(call({...finish,activityId:'recall:2'}).recorded,true);
assert.equal(call({...finish,activityId:'extended:2.4'}).recorded,true);
assert.equal(completions.length,5);
assert(!JSON.stringify(completions).includes(renewed.token));
assert(!JSON.stringify(completions).includes(studentNumber));
const activity=events=>call({type:'milestones',sessionToken:renewed.token,events});
const stats=()=>JSON.parse(evidence[1][4]);
assert.equal(evidence.length,2);
assert.equal(stats().core['2.2'].points,20);
assert.equal(call({type:'milestones',events:['retry:cleared']}).result,'error');
assert.deepEqual(activity(['frq:1','finish:core:2.2','retry:cleared']).accepted,['retry:cleared']);
assert(stats().earned.includes('second-chances'));
const match='bench:76e0b4dd-4715-4480-8cac-7592ce4b15aa:10';
activity([match,match,'proposal:states']);
activity([match,'proposal:congress']);
assert.equal(Object.keys(stats().matches).length,1);
assert(stats().earned.includes('unanimous-decision'));
assert(stats().earned.includes('constitutional-convention'));
assert(!JSON.stringify(evidence).includes(renewed.token));
assert(!JSON.stringify(evidence).includes(studentNumber));
const snapshot=stats();
const weeks=vm.runInContext('SCHOOL_WEEKS_',context);
assert(!weeks.flat().includes('2026-12-23'));
assert(!weeks.flat().includes('2027-01-04'));
assert(!weeks.flat().some(d=>new Date(d).getUTCDay()===3));
for(const [i,date] of weeks.slice(0,4).flat().entries()) snapshot.days[date]={rank:i===0?1:2,score:450+i*10};
context.scoreMilestones_(snapshot);
for(const id of ['regular','perfect-attendance','personal-best','summit','top-of-the-rotunda'])assert(snapshot.earned.includes(id),id);
assert(!snapshot.earned.includes('capitol-resident'));
const finishDay='2026-12-11', clientId=crypto.randomUUID();
locked=true;
context.achievementFinish_({property:evidence[1][0]},'rotunda',{date:finishDay,clientId});
locked=false;
context.UrlFetchApp.fetch=()=>({getContentText:()=>JSON.stringify({date:finishDay,own:{score:540,rank:1},rows:[{score:540,rank:1}]})});
const closeDay={type:'settle-climb',date:finishDay,clientId,sessionToken:renewed.token};
assert.equal(call({...closeDay,date:'2026-12-14'}).result,'error');
assert.equal(call({...closeDay,clientId:crypto.randomUUID()}).result,'error');
assert(call(closeDay).settled);
assert(call(closeDay).settled);
assert.equal(stats().best,540);
assert.equal(Object.keys(stats().days).length,1);
assert(!JSON.stringify(evidence).includes(clientId));
const sessionKey = 'apg_session_' + renewed.token.split('.')[0];
properties.set(sessionKey, JSON.stringify({...JSON.parse(properties.get(sessionKey)), expires: 0}));
assert.equal(submit(correct, {sessionToken: renewed.token}).result, 'error');
console.log('Student check-in, spoofed score identity, logout and expiry checks passed.');
