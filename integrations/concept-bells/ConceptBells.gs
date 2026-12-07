const CONCEPT_BELL_LESSONS = ['2.1', '2.2', '2.3', '2.4', '2.5'];
const CONCEPT_BELL_PERIODS = ['1A', '2B'];

function conceptBellsIsTeacher_() {
  const active = Session.getActiveUser().getEmail().trim().toLowerCase();
  const owner = Session.getEffectiveUser().getEmail().trim().toLowerCase();
  return /^[^\s@]+@ofarrellschool\.org$/.test(active) && active === owner;
}

function conceptBellsPage_() {
  if (!conceptBellsIsTeacher_()) {
    return HtmlService.createHtmlOutput('<title>Teacher access required</title><p>This display is restricted to the AP Gov teacher.</p>');
  }
  return HtmlService.createHtmlOutputFromFile('LibertyBells')
    .setTitle('Liberty Bells · Concept Practice')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getConceptBells(period) {
  if (!conceptBellsIsTeacher_()) throw Error('Teacher access required.');
  if (!CONCEPT_BELL_PERIODS.includes(period)) throw Error('Choose period 1A or 2B.');
  const id = PropertiesService.getScriptProperties().getProperty('CONCEPT_COMPLETION_TRACKER_ID');
  if (!id) throw Error('The completion tracker has not been configured.');
  const book = SpreadsheetApp.openById(id);
  const view = book.getSheetByName(period);
  if (!view) throw Error('The period tab could not be found.');
  const rows = view.getRange(1, 1, Math.max(5, view.getLastRow()), 6).getDisplayValues();
  if (rows[4][0] !== 'Student' || CONCEPT_BELL_LESSONS.some((lesson, i) => rows[4][i + 1] !== lesson)) {
    throw Error('The completion tracker layout changed.');
  }
  const released = book.getSheetByName('1A').getRange('G3').getValue() === true;
  const students = rows.slice(5).filter(row => row[0].trim()).map(row => ({
    name: row[0],
    completed: CONCEPT_BELL_LESSONS.map((lesson, index) => row[index + 1] === 'Done' && (index < 4 || released))
  }));
  return {students, released, live: rows[1][0].startsWith('Live scores')};
}
