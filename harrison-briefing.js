import {milestone} from './achievement-events.js';
// Content fingerprints keep the same prompt recognizable when shuffled or moved.
function promptKey(text) {
  let n=2166136261;
  for (const c of text.trim()) n=Math.imul(n^c.codePointAt(0),16777619);
  return (n>>>0).toString(36);
}
import {gameProgress} from './game-progress.js?v=shared-progress';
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

function saveRecall(answeredCard = false) {
  const bank = practiceSets.get(selectedSet);
  const remaining = answeredCard ? deck : [...deck, previous];
  if (remaining.some(card => !card)) return;
  progress.save({
    lesson: selectedSet, answered, correctCount,
    remaining: remaining.map(card => [bank.indexOf(card), card.prompt.slice(0, 40)])
  }, answeredCard);
}

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const harrisonLines = {
  correct: ['Splendid!', 'My compliments!', 'A fine answer, indeed.'],
  missed: ['Ah, a tricky one.', 'Not quite.', 'A close call.']
};

function showCard(focus = true) {
  if (!deck.length) {
    deck = shuffle(practiceSets.get(selectedSet));
    if (deck.length > 1 && deck.at(-1) === previous) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  }
  const card = deck.pop();
  previous = card;
  question.textContent = card.prompt;
  tally.textContent = correctCount + ' / ' + answered + ' correct';
  question.dataset.mobileLong = String(card.prompt.length > 50);
  question.dataset.long = String(card.prompt.length > 110);
  feedback.textContent = '';
  delete feedback.dataset.correct;
  next.hidden = true;
  const buttons = shuffle([...card.choices, card.harrisonDistractor]).map((choice, index) => {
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
      if (!correct) button.classList.add('missed');
      answered++;
      if (correct) correctCount++;
      if (answered>=10) milestone(progress.account,'harrison:ten');
      if (correct) milestone(progress.account,'prompt:'+selectedSet[0]+':'+promptKey(card.prompt));
      saveRecall(true);
      tally.textContent = correctCount + ' / ' + answered + ' correct';
      const lines = harrisonLines[correct ? 'correct' : 'missed'];
      const line = lines[(answered - 1) % lines.length];
      feedback.dataset.correct = String(correct);
      feedback.textContent = '“' + line + (correct ? '' : ' I was looking for ' + card.correct + '.') + '”';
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
function startDeck(focus = true, restored = null) {
  if (!practiceSets.has(selectedSet)) return;
  deckLabel.textContent = setTitles.get(selectedSet);
  document.querySelector('.scene').hidden = false;
  document.querySelector('.response').hidden = false;
  deck = [];
  previous = null;
  answered = correctCount = 0;
  if (restored?.lesson === selectedSet && Array.isArray(restored.remaining)) {
    const bank = practiceSets.get(selectedSet);
    const priorDeck = restored.remaining.map(([index, prompt]) => bank[index]?.prompt.startsWith(prompt) ? bank[index] : null);
    if (priorDeck.every(Boolean)) {
      deck = priorDeck;
      answered = Number(restored.answered) || 0;
      correctCount = Number(restored.correctCount) || 0;
    }
  }
  showCard(focus);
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
  const options = [[unit, 'Whole unit'], ...entriesByUnit.get(unit)];
  lessonPicker.replaceChildren(...options.map(([id, title]) =>
    pickerButton(title, id, id === selectedSet, () => {
      picker.close();
      if (selectedSet === id) return;
      selectedSet = id;
      for (const button of lessonPicker.children) {
        button.setAttribute('aria-pressed', String(button.dataset.value === id));
      }
      startDeck();
      question.scrollIntoView({block: 'nearest'});
    })
  ));
}

try {
  const settings = fetch('site-content.json', {cache:'no-store'})
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
  const responses = await Promise.all([
    fetch('pool-quick-recall.json?v=unit-two-extension'),
    fetch('pool-lessons.json?v=unit-one-recall')
  ]);
  if (responses.some(response => !response.ok)) throw Error('Questions unavailable');
  const [bank, catalog] = await Promise.all(responses.map(response => response.json()));
  practiceSets = new Map();
  for (const {id, unit, title} of catalog) {
    if (!bank[id]?.length) continue;
    const unitId = String(unit);
    const description = id + ' · ' + title;
    practiceSets.set(id, bank[id]);
    setTitles.set(id, description);
    if (!entriesByUnit.has(unitId)) entriesByUnit.set(unitId, []);
    entriesByUnit.get(unitId).push([id, description]);
  }
  if (!entriesByUnit.size) throw Error('Questions unavailable');
  for (const [unit, entries] of entriesByUnit) {
    const cards = entries.flatMap(([id]) => practiceSets.get(id));
    practiceSets.set(unit, [...new Map(cards.map(card => [card.prompt, card])).values()]);
    setTitles.set(unit, 'Unit ' + unit + ' · Whole unit');
    unitPicker.append(pickerButton('Unit ' + unit, unit, false, () => chooseUnit(unit)));
  }
  status.hidden = true;
  const requested = new URLSearchParams(location.search).get('lesson');
  const defaultUnit = entriesByUnit.keys().next().value;
  const directUnit = practiceSets.has(requested) ? requested.split('.')[0] : defaultUnit;
  chooseUnit(directUnit);
  const [configuration, restored] = await Promise.all([settings, progress.ready]);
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
    startDeck(false, restored);
  }
} catch {
  status.textContent = 'Questions could not load. Refresh to try again.';
  status.hidden = false;
}
