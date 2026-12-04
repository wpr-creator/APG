const lesson = document.querySelector('#lesson');
const question = document.querySelector('#question');
const harrison = document.querySelector('.harrison');
const choices = document.querySelector('#choices');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');
let practiceSets, deck, previous;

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
  if (focus) question.focus({preventScroll:true});
}

function changeLesson(focus) {
  const url = new URL(location.href);
  url.searchParams.delete('lesson');
  url.searchParams.delete('unit');
  url.searchParams.set(lesson.value.includes('.') ? 'lesson' : 'unit', lesson.value);
  history.replaceState(null, '', url);
  deck = [];
  previous = null;
  showCard(focus);
}

next.addEventListener('click', () => showCard());
lesson.addEventListener('change', () => changeLesson(true));

try {
  const responses = await Promise.all([
    fetch('pool-quick-recall.json?v=unit-one-recall'),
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
  const params = new URLSearchParams(location.search);
  const selected = params.get('lesson') || params.get('unit');
  lesson.value = practiceSets.has(selected) ? selected : practiceSets.has('2') ? '2' : units.firstElementChild.value;
  lesson.disabled = false;
  changeLesson(false);
} catch {
  question.textContent = 'Questions could not load. Refresh to try again.';
}
