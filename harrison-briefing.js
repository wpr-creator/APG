import {gameProgress} from './game-progress.js?v=shared-progress';
const lesson = document.querySelector('#lesson');
const question = document.querySelector('#question');
const harrison = document.querySelector('.harrison');
const choices = document.querySelector('#choices');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');
let practiceSets, deck, previous, answered = 0, correctCount = 0;
const label = document.createElement('p');
label.setAttribute('role', 'status');
lesson.after(label);
const progress = gameProgress('harrison-recall', {label});

function saveRecall(answeredCard = false) {
  const bank = practiceSets.get(lesson.value);
  const remaining = answeredCard ? deck : [...deck, previous];
  if (remaining.some(card => !card)) return;
  progress.save({
    lesson: lesson.value, answered, correctCount,
    remaining: remaining.map(card => [bank.indexOf(card), card.prompt.slice(0, 40)])
  }, answeredCard);
}

const choiceMarks = [
  ['path', {d:'M12 4 21 20H3Z'}],
  ['rect', {x:5,y:5,width:14,height:14,rx:1}],
  ['circle', {cx:12,cy:12,r:8}],
  ['path', {d:'m12 3 9 9-9 9-9-9Z'}]
];

function choiceMark(index) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('choice-mark');
  const [tag, attributes] = choiceMarks[index];
  const shape = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) shape.setAttribute(key, value);
  svg.append(shape);
  return svg;
}

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function showCard(focus = true) {
  if (!deck.length) {
    deck = shuffle(practiceSets.get(lesson.value));
    if (deck.length > 1 && deck.at(-1) === previous) [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  }
  const card = deck.pop();
  previous = card;
  question.textContent = card.prompt;
  harrison.classList.remove('turn', 'correct-reaction', 'miss-reaction');
  requestAnimationFrame(() => requestAnimationFrame(() => harrison.classList.add('turn')));
  feedback.textContent = '';
  delete feedback.dataset.correct;
  next.hidden = true;
  const buttons = shuffle([...card.choices, card.harrisonDistractor]).map((choice, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(choiceMark(index), document.createTextNode(choice));
    button.addEventListener('click', () => {
      for (const option of buttons) {
        option.disabled = true;
        if (option.textContent === card.correct) option.classList.add('correct');
      }
      const correct = choice === card.correct;
      if (!correct) button.classList.add('missed');
      answered++;
      if (correct) correctCount++;
      saveRecall(true);
      harrison.classList.remove('turn');
      harrison.classList.add(correct ? 'correct-reaction' : 'miss-reaction');
      feedback.dataset.correct = String(correct);
      feedback.textContent = correct ? 'Correct. ' + card.correct + '.' : 'The answer is ' + card.correct + '.';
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
  if (!practiceSets.has(lesson.value)) return;
  document.querySelector('.scene').hidden = false;
  document.querySelector('.response').hidden = false;
  deck = [];
  previous = null;
  answered = correctCount = 0;
  if (restored?.lesson === lesson.value && Array.isArray(restored.remaining)) {
    const bank = practiceSets.get(lesson.value);
    const priorDeck = restored.remaining.map(([index, prompt]) => bank[index]?.prompt.startsWith(prompt) ? bank[index] : null);
    if (priorDeck.every(Boolean)) {
      deck = priorDeck;
      answered = Number(restored.answered) || 0;
      correctCount = Number(restored.correctCount) || 0;
    }
  }
  showCard(focus);
}
lesson.addEventListener('change', () => startDeck());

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
  const units = document.createElement('optgroup');
  units.label = 'Whole unit';
  const lessons = document.createElement('optgroup');
  lessons.label = 'Individual lessons';
  const byUnit = new Map();
  for (const {id, unit, title} of catalog) {
    if (!bank[id]?.length) continue;
    practiceSets.set(id, bank[id]);
    if (!byUnit.has(unit)) byUnit.set(unit, []);
    byUnit.get(unit).push(...bank[id]);
    lessons.append(new Option(id + ' ' + title, id));
  }
  if (!byUnit.size) throw Error('Questions unavailable');
  for (const [unit, cards] of byUnit) {
    practiceSets.set(String(unit), [...new Map(cards.map(card => [card.prompt, card])).values()]);
    units.append(new Option('Unit ' + unit + ' · All lessons', String(unit)));
  }
  lesson.append(units, lessons);
  const currentUnit = /^gov-(\d+)$/.exec((await settings)?.currentUnit)?.[1];
  const restored = await progress.ready;
  const requested = new URLSearchParams(location.search).get('lesson');
  lesson.value = practiceSets.has(requested) ? requested : practiceSets.has(restored?.lesson) ? restored.lesson
    : byUnit.has(Number(currentUnit)) ? currentUnit : '';
  lesson.disabled = false;
  startDeck(false, restored);
} catch {
  const status = document.querySelector('#recall-status');
  status.textContent = 'Questions could not load. Refresh to try again.';
  status.hidden = false;
}
