const lesson = document.querySelector('#lesson');
const question = document.querySelector('#question');
const harrison = document.querySelector('.harrison');
const choices = document.querySelector('#choices');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');
const titles = {
  '2.1': 'Two Houses, One Congress',
  '2.2': 'Whose Congress?',
  '2.3': 'The Energetic Executive',
  '2.4': 'The Least Dangerous?',
  '2.5': 'The Fourth Branch'
};
let bank, deck, previous;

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
    deck = shuffle(bank[lesson.value]);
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
  const buttons = shuffle(card.choices).map(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice;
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
  url.searchParams.set('lesson', lesson.value);
  history.replaceState(null, '', url);
  deck = [];
  previous = null;
  showCard(focus);
}

next.addEventListener('click', () => showCard());
lesson.addEventListener('change', () => changeLesson(true));

try {
  const response = await fetch('pool-quick-recall.json');
  if (!response.ok) throw Error('Questions unavailable');
  bank = await response.json();
  for (const [id, title] of Object.entries(titles)) {
    if (bank[id]?.length) lesson.add(new Option(id + ' ' + title, id));
  }
  const selected = new URLSearchParams(location.search).get('lesson');
  lesson.value = bank[selected]?.length ? selected : '2.3';
  lesson.disabled = false;
  changeLesson(false);
} catch {
  question.textContent = 'Questions could not load. Refresh to try again.';
}
