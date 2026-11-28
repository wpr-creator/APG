const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const date = '2026-11-27';
const sessionId = '2aaac357-6ae5-4711-bd24-fea393d64ec4';
const clientId = '7efc7c94-a823-4b37-8eaa-df709755f12b';
const tables = {
  'Rotunda Teachers': [['teacher@school.example','1A','TRUE']],
  'Rosters': [['1A','Example, Zoe'], ['1A','Alvarez, Amaya M.'], ['2B','Example, Casey']],
  'Rotunda Do Now': [['2026-11-26','1A','Example, Zoe','yesterday','prior']]
};
let email = 'teacher@school.example';
let completed = true;
let scoreDate = date;
const vmContext = vm.createContext({
  Session:{getActiveUser:() => ({getEmail:() => email})},
  Utilities:{formatDate:() => date},
  PropertiesService:{getScriptProperties:() => ({getProperty:() => 'fixture'})},
  SpreadsheetApp:{
    openById:() => ({getSheetByName:name => ({
      getLastRow:() => tables[name].length+1,
      getLastColumn:() => tables[name][0]?.length || 5,
      getRange:() => ({getDisplayValues:() => tables[name], setNumberFormat(){}, setValues:rows => tables[name].push(...rows)})
    })}),
    flush(){}
  },
  UrlFetchApp:{fetch:url => url.includes('/leaderboard?') ? {getContentText:() => JSON.stringify({
    date, rows:[1,2,3,4].map(rank => ({rank,nickname:'Player '+rank,score:700-rank,extra:'omitted'}))
  })} : ({getResponseCode:() => 200, getContentText:() => JSON.stringify({
    date:scoreDate, sessionId, done:completed, curriculumId:'apg', ids:Array(7).fill('fixture')
  })})},
  LockService:{getScriptLock:() => ({waitLock(){}, releaseLock(){}})}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../integrations/rotunda-do-now/Code.gs'),'utf8'),vmContext);
const run = code => JSON.parse(JSON.stringify(vm.runInContext(code, vmContext)));
function submit(name) {
  return run('submitRotundaCompletion(' + JSON.stringify({period:'1A',name,sessionId,clientId}) + ')');
}
assert.deepEqual(run('getSenateBoard("1A","2026-11-27")'), [{name:'Aiden',done:false},{name:'Zoe',done:false}]);
assert.deepEqual(run('getSenateBoard("1A","2026-11-26")'), [{name:'Aiden',done:false},{name:'Zoe',done:true}]);
assert.throws(() => run('getSenateBoard("2B","2026-11-27")'), /unavailable/);
assert.throws(() => run('getSenateLeaders("2B","2026-11-27")'), /unavailable/);
assert.deepEqual(run('getSenateLeaders("1A","2026-11-27")'), [1,2,3].map(rank => ({
  rank, nickname:'Player '+rank, score:700-rank
})));
assert.throws(() => run('getSenateLeaders("1A","2026-11-26")'), /Standings are unavailable/);
assert.throws(() => run('getSenateBoard("1A","2026-02-30")'), /Choose an activity date/);
email = '';
assert.throws(() => submit('Alvarez, Amaya M.'), /Sign in/);
assert.throws(() => run('getSenateBoard("1A","2026-11-27")'), /unavailable/);
email = 'student@school.example';
assert.throws(() => run('getSenateBoard("1A","2026-11-27")'), /unavailable/);
completed = false;
assert.throws(() => submit('Alvarez, Amaya M.'), /Finish today/);
completed = true;
scoreDate = '2026-11-26';
assert.throws(() => submit('Alvarez, Amaya M.'), /Finish today/);
scoreDate = date;
assert.throws(() => submit('Example, Casey'), /AP Gov roster/);
assert.deepEqual(submit('Alvarez, Amaya M.'), {ok:true});
assert.deepEqual(submit('Alvarez, Amaya M.'), {ok:true});
assert.throws(() => submit('Example, Zoe'), /another student/);
assert.equal(tables['Rotunda Do Now'].length, 2);
email = 'teacher@school.example';
assert.deepEqual(run('getSenateBoard("1A","2026-11-27")'), [{name:'Aiden',done:true},{name:'Zoe',done:false}]);
console.log('Rotunda Do Now passed roster matching, role checks, dates, verified completion and duplicate handling.');
