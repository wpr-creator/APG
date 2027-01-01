import {lessonCards, restoreCards, revisit, topicRows} from './harrison-decks.js?v=topics1-r7c174cf8c839';
import {milestone} from './achievement-events.js?v=rf9023ecb81c8';
// Content fingerprints keep the same prompt recognizable when shuffled or moved.
function promptKey(text) {
  let n=2166136261;
  for (const c of text.trim()) n=Math.imul(n^c.codePointAt(0),16777619);
  return (n>>>0).toString(36);
}
import {gameProgress} from './game-progress.js?v=shared-progress-re0a34305e149';
const unitPicker = document.querySelector('#unit-picker');
const lessonPicker = document.querySelector('#lesson-picker');
const status = document.querySelector('#recall-status');
const deckLabel = document.querySelector('#deck-label');
let selectedSet, browsingUnit;
const entriesByUnit = new Map();
const setTitles = new Map();
const question = document.querySelector('#question');
const picker = document.querySelector('#practice-picker');
const tally = document.querySelector('#tally');
document.querySelector('#pick').onclick = () => picker.showModal();
picker.addEventListener('click', e => {
  if (e.target === picker) {
    const r=picker.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close();
  }
});
const choices = document.querySelector('#choices');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');
let practiceSets, deck, previous, answered = 0, correctCount = 0;
const progress = gameProgress('harrison-recall', {label: document.querySelector('#recall-account')});

const results = Object.create(null);
let topics;
const report = document.querySelector('#topic-progress');
document.querySelector('#topics').onclick = () => {
  report.querySelector('h2').textContent = setTitles.get(selectedSet);
  report.querySelector('p').textContent = 'Latest answer per question' + (progress.account ? '' : ' · This visit only');
  const rows = topicRows(practiceSets.get(selectedSet), results, topics);
  report.querySelector('tbody').replaceChildren(...rows.map(row => {
    const tr = document.createElement('tr');
    for (const value of [row.topic + ' · ' + row.label, row.right, row.tried - row.right, row.total - row.tried]) {
      const cell = document.createElement(tr.children.length ? 'td' : 'th');
      cell.textContent = value;
      tr.append(cell);
    }
    return tr;
  }));
  report.showModal();
};

function saveRecall(answeredCard = false) {
  const remaining = answeredCard ? deck : [...deck, previous];
  if (remaining.some(card => !card)) return;
  checkpoint = {
    lesson: selectedSet, answered, correctCount,
    results: {...results}, remaining: remaining.map(card => card.key)
  };
  progress.save(checkpoint, answeredCard);
}

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

import {flashcards} from './rapid-recall.js?v=rbg3-clock1-re118a1acf8fb';
const flash = flashcards();
const quiz = document.querySelector('.response');
const mode = document.querySelector('#quiz');
const cards = document.querySelector('#cards');
const credit = document.querySelector('#credit');
let checkpoint;
function toggleQuiz(on) {
  quiz.hidden = !on;
  document.querySelector('#flash').hidden = on;
  credit.hidden = on || !progress.account;
  mode.setAttribute('aria-pressed', String(on));
  cards.setAttribute('aria-pressed', String(!on));
  if (on && !previous) startQuiz(checkpoint);
  else if (on) question.focus();
  else flash.focus();
}
mode.onclick = () => toggleQuiz(true);
cards.onclick = () => toggleQuiz(false);

function showCard(focus = true) {
  if (!deck.length) {
    deck = shuffle(practiceSets.get(selectedSet));
    if (deck.length > 1 && deck.at(-1) === previous) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  }
  const card = deck.pop();
  previous = card;
  question.textContent = card.prompt;
  tally.textContent = answered ? correctCount + ' of ' + answered + ' correct' : '';
  question.dataset.mobileLong = String(card.prompt.length > 50);
  question.dataset.long = String(card.prompt.length > 110);
  feedback.textContent = '';
  delete feedback.dataset.correct;
  next.hidden = true;
  const buttons = shuffle(card.choices).map((choice, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.letter = 'ABCD'[index];
    button.textContent = choice;
    button.addEventListener('click', () => {
      for (const option of buttons) {
        option.disabled = true;
        if (option.textContent === card.correct) option.classList.add('correct');
      }
      const correct = choice === card.correct;
      results[card.key] = Number(correct);
      if (!correct) {
        button.classList.add('missed');
        revisit(deck, card);
      }
      answered++;
      if (correct) correctCount++;
      if (answered>=10) milestone(progress.account,'harrison:ten');
      if (correct && card.legacy) milestone(progress.account,'prompt:'+selectedSet[0]+':'+promptKey(card.prompt));
      saveRecall(true);
      tally.textContent = answered ? correctCount + ' of ' + answered + ' correct' : '';
      feedback.dataset.correct = String(correct);
      feedback.textContent = correct ? 'Correct!' : 'Answer · ' + card.correct;
      next.hidden = false;
      next.focus();
    });
    return button;
  });
  choices.replaceChildren(...buttons);
  saveRecall();
  if (focus) question.focus({preventScroll:true});
}

next.addEventListener('click', () => showCard());
function startDeck(focus = true) {
  if (!practiceSets.has(selectedSet)) return;
  deckLabel.textContent = setTitles.get(selectedSet);
  document.querySelector('.scene').hidden = false;
  document.querySelector('.controls').hidden = false;
  document.querySelector('#pick').disabled = false;
  previous = null;
  credit.hidden = !quiz.hidden || !progress.account;
  flash.start(practiceSets.get(selectedSet), selectedSet, progress.account, focus);
  if (!quiz.hidden) startQuiz(checkpoint);
}

function startQuiz(restored) {
  deck = [];
  previous = null;
  answered = correctCount = 0;
  if (restored?.lesson === selectedSet && Array.isArray(restored.remaining)) {
    const bank = practiceSets.get(selectedSet);
    const priorDeck = restoreCards(bank, restored.remaining);
    if (priorDeck.every(Boolean)) {
      deck = priorDeck;
      answered = Number(restored.answered) || 0;
      correctCount = Number(restored.correctCount) || 0;
    }
  }
  showCard();
}
function pickerButton(text, value, pressed, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.dataset.value = value;
  button.setAttribute('aria-pressed', String(pressed));
  button.addEventListener('click', onClick);
  return button;
}

function chooseUnit(unit) {
  browsingUnit = unit;
  for (const button of unitPicker.children) {
    button.setAttribute('aria-pressed', String(button.dataset.value === unit));
  }
  const options = [[unit, 'Whole Unit'], ...entriesByUnit.get(unit)];
  lessonPicker.replaceChildren(...options.map(([id, title]) =>
    pickerButton(title, id, id === selectedSet, () => {
      picker.close();
      if (selectedSet === id) return;
      selectedSet = id;
      for (const button of lessonPicker.children) {
        button.setAttribute('aria-pressed', String(button.dataset.value === id));
      }
      startDeck();
      const url = new URL(location.href);
      url.searchParams.set('lesson', id);
      history.replaceState(null, '', url);
    })
  ));
}

try {
  const settings = window.loadCourseSettings()
    .catch(() => null);
  const responses = await Promise.all([
    fetch('pool-quick-recall.json?v=ra9117872c2eb'),
    fetch('pool-lessons.json?v=rcce07ab8ac40'),
    fetch('harrison-recall.json?v=r46c94769b406')
  ]);
  if (responses.some(response => !response.ok)) throw Error('Questions unavailable');
  const [bank, catalog, extra] = await Promise.all(responses.map(response => response.json()));
  topics = extra.topics;
  practiceSets = new Map();
  for (const {id, unit, title} of catalog) {
    if (![1,2].includes(Number(unit)) || !bank[id]?.length) continue;
    const unitId = String(unit);
    const description = id + ' · ' + title;
    practiceSets.set(id, lessonCards(bank[id], extra.lessons[id], promptKey));
    setTitles.set(id, description);
    if (!entriesByUnit.has(unitId)) entriesByUnit.set(unitId, []);
    entriesByUnit.get(unitId).push([id, description]);
  }
  if (!entriesByUnit.size) throw Error('Questions unavailable');
  for (const [unit, entries] of entriesByUnit) {
    const cards = entries.flatMap(([id]) => practiceSets.get(id));
    practiceSets.set(unit, [...cards.filter(c => c.legacy), ...cards.filter(c => !c.legacy)]);
    setTitles.set(unit, 'Unit ' + unit + ' · Whole Unit');
    unitPicker.append(pickerButton('Unit ' + unit, unit, false, () => chooseUnit(unit)));
  }
  const [configuration, restored] = await Promise.all([settings, progress.ready]);
  for (const card of [...practiceSets.values()].flat()) {
    const value = restored?.results?.[card.key];
    if (value === 0 || value === 1) results[card.key] = value;
  }
  status.hidden = true;
  const requested = new URLSearchParams(location.search).get('lesson');
  const defaultUnit = entriesByUnit.keys().next().value;
  const directUnit = practiceSets.has(requested) ? requested.split('.')[0] : defaultUnit;
  chooseUnit(directUnit);
  if (!selectedSet) {
    const currentUnit = /^gov-(\d+)$/.exec(configuration?.currentUnit)?.[1];
    const initial = practiceSets.has(requested) ? requested : practiceSets.has(restored?.lesson) ? restored.lesson
      : entriesByUnit.has(currentUnit) ? currentUnit : defaultUnit;
    selectedSet = initial;
    if (browsingUnit === directUnit && !unitPicker.contains(document.activeElement) &&
        !lessonPicker.contains(document.activeElement)) {
      chooseUnit(initial.split('.')[0]);
    } else {
      for (const button of lessonPicker.children) {
        button.setAttribute('aria-pressed', String(button.dataset.value === initial));
      }
    }
    checkpoint = restored;
    startDeck(false);
  }
} catch {
  status.textContent = 'Refresh to reload the questions.';
  status.hidden = false;
}
