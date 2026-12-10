const terms = {
  precedent: 'Precedent',
  stare: 'Stare decisis',
  activism: 'Judicial activism',
  restraint: 'Judicial restraint',
  review: 'Judicial review'
};

const pairs = [
  [
    ['The park at dusk', 'Last year’s ruling established a rule about when a city can close a park to public speakers. What is that earlier decision called when it guides a new case?', 'precedent', 'An earlier decision can supply a legal rule for later cases. That decision is the precedent.'],
    ['The park at dusk · rematch', 'The same legal issue returns. The judges apply the earlier ruling because they generally follow settled decisions in similar cases. What practice is this?', 'stare', 'Stare decisis is the practice of adhering to precedent. The earlier decision itself is the precedent.']
  ],
  [
    ['The school petition', 'Judges resolve a student speech dispute on narrow grounds. They leave the broader school policy in place and defer to elected officials where the Constitution allows discretion. Which approach fits?', 'restraint', 'Judicial restraint favors a narrower decision and deference to elected branches where possible.'],
    ['The school petition · rematch', 'On the same facts, the judges announce a broad new interpretation of student speech rights and use it to overturn a longstanding policy. Which approach does this illustrate?', 'activism', 'This clue emphasizes the court’s expansive interpretation and willingness to reshape policy. Invalidating a policy alone does not settle the label.']
  ],
  [
    ['The station search', 'A judge cites an earlier appellate decision that laid down a rule for searches at transit stations. What is the cited decision an example of?', 'precedent', 'The cited decision is a precedent. It supplies a rule that can guide the current case.'],
    ['The station search · rematch', 'The judge thinks a different rule would be better but applies the settled search rule because the facts are materially similar. What practice is the judge following?', 'stare', 'Following a settled rule in a materially similar case is an example of stare decisis.']
  ],
  [
    ['The courthouse fee', 'The court adopts a sweeping interpretation of a constitutional protection and uses it to reshape how courts across the state collect fees. Which approach does the clue illustrate?', 'activism', 'The breadth of the court’s interpretation and policy change make this an example of judicial activism.'],
    ['The courthouse fee · rematch', 'The court instead decides a narrow question about one fee and leaves the broader fee system for the legislature to revise. Which approach fits?', 'restraint', 'The court chose a limited ruling and left the wider policy choice to lawmakers.']
  ]
];
const finalCase = ['Marbury v. Madison (1803)', 'Marshall’s Court concluded that a provision of federal law conflicted with the Constitution and could not be applied. What power did the Court exercise?', 'review', 'Judicial review is the power to assess whether government action is constitutional. In Marbury, the Court held that it could not exercise original jurisdiction beyond what the Constitution allowed.'];

const $ = id => document.getElementById(id);
const hand = $('hand');
const advance = $('advance');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const primaryTerms = ['precedent', 'stare', 'activism', 'restraint'];

let deck, round, phase = 'intro', timed, began, deadline, penaltyUntil;
let playerPoints, marshalPoints, frame, strikeFrame, hiddenAt, courtroom;
let buttons = [];

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function cardHand(keys) {
  hand.replaceChildren();
  buttons = keys.map((key, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'term';
    button.setAttribute('aria-keyshortcuts', String(index + 1));
    const shortcut = document.createElement('kbd');
    shortcut.textContent = index + 1;
    shortcut.setAttribute('aria-hidden', 'true');
    const label = document.createElement('strong');
    label.textContent = terms[key];
    button.append(shortcut, label);
    button.dataset.term = key;
    button.addEventListener('click', () => slap(button));
    hand.append(button);
    return button;
  });
}

function openRound() {
  cancelAnimationFrame(strikeFrame);
  phase = 'active';
  hiddenAt = null;
  penaltyUntil = 0;
  const [title, clue] = deck[round];
  $('folio').textContent = round === deck.length - 1 ? 'FINAL CASE · REAL RULING' : 'CASE ' + (round + 1) + ' / ' + deck.length;
  $('case-title').textContent = title;
  $('clue').textContent = clue;
  $('ruling').hidden = true;
  $('call').textContent = '';
  advance.hidden = true;
  $('race').hidden = !timed;
  $('reach').style.transform = 'scaleX(0)';
  if (!buttons.length || round === deck.length - 1) {
    cardHand(shuffle(round === deck.length - 1 ? ['precedent', 'stare', 'restraint', 'review'] : primaryTerms));
  }
  hand.hidden = false;
  for (const button of buttons) {
    delete button.dataset.result;
    button.removeAttribute('aria-disabled');
  }
  $('case-title').tabIndex = -1;
  $('case-title').focus({preventScroll: true});
  courtroom?.pose(0);
  began = performance.now();
  // Reading time follows clue length. Marshall gets quicker on later slips.
  const readingTime = clue.split(/\s+/).length * 125;
  deadline = began + Math.max(3850, 3150 + readingTime - round * 165 + Math.random() * 670);
  if (timed) frame = requestAnimationFrame(tick);
}

function tick(now) {
  if (phase !== 'active' || hiddenAt !== null) return;
  if (now >= deadline) {
    resolveRound('marshal', 'Marshall slapped first.');
    return;
  }
  const progress = Math.max(0, (now - began) / (deadline - began));
  $('reach').style.transform = 'scaleX(' + progress + ')';
  if (!reduceMotion.matches) courtroom?.pose(progress, undefined, winningCard());
  if (penaltyUntil && now >= penaltyUntil) {
    penaltyUntil = 0;
    $('call').textContent = 'Your hand is ready.';
    buttons.forEach(button => {
      delete button.dataset.result;
      button.removeAttribute('aria-disabled');
    });
  }
  frame = requestAnimationFrame(tick);
}

function slap(button) {
  if (phase !== 'active' || hiddenAt !== null) return;
  const now = performance.now();
  if (timed && now >= deadline) {
    resolveRound('marshal', 'Marshall slapped first.');
    return;
  }
  if (now < penaltyUntil) return;
  if (button.dataset.term === deck[round][2]) {
    resolveRound('player', timed ? 'You beat Marshall to the card.' : 'Correct slap.');
    return;
  }
  if (!timed) {
    buttons.forEach(card => { delete card.dataset.result; });
    button.dataset.result = 'miss';
    $('call').textContent = 'Try another card.';
    return;
  }
  penaltyUntil = now + 800;
  button.dataset.result = 'miss';
  buttons.forEach(card => card.setAttribute('aria-disabled', 'true'));
  $('call').textContent = 'Wrong card. Your hand is locked for a moment.';
}

function winningCard() {
  return buttons.findIndex(button => button.dataset.term === deck[round][2]);
}

function resolveRound(winner, message) {
  phase = 'ruling';
  cancelAnimationFrame(frame);
  if (winner === 'player') playerPoints++;
  else marshalPoints++;
  $('player-score').textContent = playerPoints;
  $('marshal-score').textContent = marshalPoints;
  $('call').textContent = message;
  const [, , correct, explanation] = deck[round];
  $('ruling').textContent = terms[correct] + ' · ' + explanation;
  $('ruling').hidden = false;
  $('race').hidden = true;
  for (const button of buttons) {
    button.setAttribute('aria-disabled', 'true');
    if (button.dataset.term === correct) button.dataset.result = 'correct';
  }
  const card = winningCard();
  if (winner === 'player' && timed && courtroom && !reduceMotion.matches) {
    // He follows your move, but pulls back before his hand hits the card.
    const now = performance.now();
    const progress = Math.min(.98, (now - began) / (deadline - began));
    const peak = Math.max(.72, progress);
    const react = time => {
      const fraction = Math.min(1, (time - now) / 360);
      const motion = fraction < .45
        ? progress + (peak - progress) * (fraction / .45)
        : peak * (1 - (fraction - .45) / .55);
      courtroom.pose(motion, winner, card);
      if (fraction < 1) strikeFrame = requestAnimationFrame(react);
    };
    strikeFrame = requestAnimationFrame(react);
  } else {
    courtroom?.pose(winner === 'marshal' ? 1 : 0, winner, card);
  }
  advance.textContent = round === deck.length - 1 ? 'See verdict' : 'Next case';
  advance.hidden = false;
  advance.focus({preventScroll: true});
}

function start() {
  timed = !$('untimed').checked;
  deck = [...shuffle(pairs).flat(), finalCase];
  round = 0;
  playerPoints = marshalPoints = 0;
  $('player-score').textContent = $('marshal-score').textContent = '0';
  $('untimed-option').hidden = true;
  buttons = [];
  openRound();
}

advance.addEventListener('click', () => {
  if (phase === 'intro' || phase === 'verdict') {
    start();
  } else if (phase === 'ruling' && ++round < deck.length) {
    openRound();
  } else if (phase === 'ruling') {
    phase = 'verdict';
    hand.hidden = true;
    $('folio').textContent = 'FINAL VERDICT';
    $('case-title').textContent = !timed ? 'Docket complete.' : playerPoints > marshalPoints ? 'You beat the bench.' : 'Marshall takes the docket.';
    $('clue').textContent = timed ? 'You ' + playerPoints + ' · Marshall ' + marshalPoints : 'You matched all ' + deck.length + ' cases.';
    $('ruling').hidden = true;
    $('call').textContent = '';
    $('untimed-option').hidden = false;
    advance.textContent = 'Play again';
  }
});

document.addEventListener('keydown', event => {
  if (phase !== 'active' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.matches?.('input, textarea, select') || !/^[1-4]$/.test(event.key)) return;
  event.preventDefault();
  slap(buttons[Number(event.key) - 1]);
});

document.addEventListener('visibilitychange', () => {
  if (!timed || phase !== 'active') return;
  if (document.hidden) {
    hiddenAt = performance.now();
    cancelAnimationFrame(frame);
  } else if (hiddenAt !== null) {
    const pause = performance.now() - hiddenAt;
    began += pause;
    deadline += pause;
    if (penaltyUntil) penaltyUntil += pause;
    hiddenAt = null;
    frame = requestAnimationFrame(tick);
  }
});

import('./beat-the-bench-scene.js?v=modeled-court')
  .then(({createCourtroom}) => { courtroom = createCourtroom($('court-scene')); })
  .catch(() => { /* The engraving is the visual fallback. */ });
