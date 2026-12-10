import {createBenchAudio} from './beat-the-bench-audio.js?v=marshall-reacts';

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
const audio = createBenchAudio($('bench-sound'));
const advance = $('advance');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const suits = ['♠', '♥', '♣', '♦'];
const primaryTerms = ['precedent', 'stare', 'activism', 'restraint'];

let deck, round, phase = 'intro', timed, began, deadline, dealUntil, penaltyUntil, missedCard;
let playerPoints, marshalPoints, frame, strikeFrame, hiddenAt, courtroom;
let buttons = [];
let dragged, nextDeal, feedbackUntil, nextPulse, reactionTimer, voiceStage;
const pile = $('play-pile');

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
    shortcut.textContent = (index + 1) + suits[index];
    button.dataset.suit = index % 2 ? 'red' : 'black';
    shortcut.setAttribute('aria-hidden', 'true');
    const label = document.createElement('strong');
    label.textContent = terms[key];
    const corner = shortcut.cloneNode(true);
    corner.className = 'opposite-corner';
    button.append(shortcut, label, corner);
    button.dataset.term = key;
    button.addEventListener('click', event => { if (event.detail === 0) slap(button); });
    button.addEventListener('pointerdown', event => grabCard(event, index));
    hand.append(button);
    return button;
  });
  syncTable();
}

function syncTable() {
  courtroom?.setHand(buttons.map(button => terms[button.dataset.term]));
}

function grabCard(event, index, cardWidth) {
  if (phase !== 'active' || dragged || event.button !== 0 || performance.now() < penaltyUntil) return;
  event.preventDefault();
  const card = buttons[index];
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const ghost = card.cloneNode(true);
  ghost.removeAttribute('aria-keyshortcuts');
  ghost.tabIndex = -1;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.classList.add('dragged-card');
  ghost.style.width = Math.max(105, cardWidth || rect.width) + 'px';
  document.body.append(ghost);
  card.classList.add('card-held');
  dragged = {id: event.pointerId, card, ghost, x: event.clientX, y: event.clientY, moved: false};
  moveCard(event);
}

function moveCard(event) {
  if (!dragged || event.pointerId !== dragged.id) return;
  dragged.moved ||= Math.hypot(event.clientX - dragged.x, event.clientY - dragged.y) > 9;
  dragged.ghost.hidden = !dragged.moved;
  dragged.card.classList.toggle('card-held', dragged.moved);
  dragged.ghost.style.left = event.clientX + 'px';
  dragged.ghost.style.top = event.clientY + 'px';
  const rect = pile.getBoundingClientRect();
  const over = event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom;
  pile.classList.toggle('receiving', dragged.moved && over);
}

function clearDrag() {
  if (!dragged) return;
  dragged.card.classList.remove('card-held');
  dragged.ghost.remove();
  pile.classList.remove('receiving');
  dragged = null;
}

document.addEventListener('pointermove', moveCard);
document.addEventListener('pointercancel', clearDrag);
document.addEventListener('pointerup', event => {
  if (!dragged || event.pointerId !== dragged.id) return;
  const card = dragged.card;
  const played = !dragged.moved || pile.classList.contains('receiving');
  clearDrag();
  if (played) slap(card);
});

const dealDuration = 850;
const marshalTime = index => 7900 - index * 480;

function openRound() {
  cancelAnimationFrame(strikeFrame);
  clearTimeout(nextDeal);
  clearTimeout(reactionTimer);
  clearDrag();
  pile.dataset.state = 'dealing';
  document.body.classList.remove('bench-urgent');
  audio.play('deal');
  phase = 'deal';
  hiddenAt = null;
  penaltyUntil = 0;
  missedCard = -1;
  $('folio').textContent = round === deck.length - 1 ? 'FINAL CASE · REAL RULING' : 'CASE ' + (round + 1) + ' / ' + deck.length;
  $('case-title').textContent = 'Case incoming…';
  $('clue').textContent = 'Wait for the case slip to flip.';
  $('ruling').hidden = true;
  $('call').textContent = '';
  advance.hidden = true;
  $('race').hidden = true;
  $('reach').style.transform = 'scaleX(0)';
  if (!buttons.length || round === deck.length - 1) {
    cardHand(shuffle(round === deck.length - 1 ? ['precedent', 'stare', 'restraint', 'review'] : primaryTerms));
  }
  hand.hidden = false;
  for (const button of buttons) {
    delete button.dataset.result;
    button.setAttribute('aria-disabled', 'true');
  }
  if (!timed) {
    revealRound();
    return;
  }
  dealUntil = performance.now() + dealDuration;
  frame = requestAnimationFrame(tick);
}

function revealRound() {
  phase = 'active';
  pile.dataset.state = 'ready';
  audio.play('reveal');
  const [title, clue] = deck[round];
  $('case-title').textContent = title;
  $('clue').textContent = clue;
  $('call').textContent = timed ? 'Slap a card!' : '';
  $('race').hidden = !timed;
  for (const button of buttons) button.removeAttribute('aria-disabled');
  $('case-title').tabIndex = -1;
  $('case-title').focus({preventScroll: true});
  courtroom?.pose(0);
  began = performance.now();
  deadline = began + marshalTime(round);
  nextPulse = began + (deadline - began) * .63;
  voiceStage = 0;
  if (timed) frame = requestAnimationFrame(tick);
}

function tick(now) {
  if (hiddenAt !== null) return;
  if (phase === 'deal') {
    if (now >= dealUntil) revealRound();
    else {
      if (!reduceMotion.matches) courtroom?.pose(0, undefined, 1, 0, -1, 1 - (dealUntil - now) / dealDuration, now);
      frame = requestAnimationFrame(tick);
    }
    return;
  }
  if (phase !== 'active') return;
  if (now >= deadline) {
    resolveRound('marshal', 'Marshall slapped first.');
    return;
  }
  const progress = Math.max(0, (now - began) / (deadline - began));
  $('reach').style.transform = 'scaleX(' + progress + ')';
  document.body.classList.toggle('bench-urgent', progress > .68);
  if (!voiceStage && progress >= .32 && progress < .74) {
    audio.voice('think');
    voiceStage = 1;
  }
  if (voiceStage < 2 && progress >= .74) {
    audio.voice('ready');
    voiceStage = 2;
  }
  if (now >= nextPulse) {
    audio.play('pulse');
    nextPulse = now + 760 - 390 * progress;
  }
  if (!reduceMotion.matches) {
    const misplay = penaltyUntil > now ? Math.max(0, Math.sin(Math.PI * (1 - (penaltyUntil - now) / 800))) : 0;
    courtroom?.pose(progress, undefined, winningCard(), misplay, missedCard, 1, now);
  }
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
  audio.play('miss');
  if (!timed) {
    buttons.forEach(card => { delete card.dataset.result; });
    button.dataset.result = 'miss';
    $('call').textContent = 'Try another card.';
    return;
  }
  missedCard = buttons.indexOf(button);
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
  clearDrag();
  pile.dataset.state = winner;
  document.body.classList.remove('bench-urgent');
  audio.play(winner === 'marshal' ? 'gavel' : 'slap');
  if (timed) audio.voice(winner === 'marshal' ? 'strike' : (round % 2 ? 'confound' : 'recoil'));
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
    // Your hand contacts the card first while Marshall follows through and misses it.
    const now = performance.now();
    const progress = Math.min(.98, (now - began) / (deadline - began));
    const peak = Math.max(.72, progress);
    const react = time => {
      const fraction = Math.min(1, (time - now) / 360);
      const motion = fraction < .45
        ? progress + (peak - progress) * (fraction / .45)
        : peak * (1 - (fraction - .45) / .55);
      const playerReach = fraction < .38 ? fraction / .38 : 1 - .85 * ((fraction - .38) / .62);
      courtroom.pose(motion, winner, card, playerReach, card, 1, time);
      if (fraction < 1) strikeFrame = requestAnimationFrame(react);
    };
    strikeFrame = requestAnimationFrame(react);
  } else {
    courtroom?.pose(winner === 'marshal' ? 1 : 0, winner, card, winner === 'player' ? 1 : 0, card);
  }
  if (timed && winner === 'marshal') {
    reactionTimer = setTimeout(() => {
      if (phase !== 'ruling' || document.hidden) return;
      courtroom?.pose(0, 'marshal-recover', card);
      reactionTimer = setTimeout(() => {
        if (phase !== 'ruling' || document.hidden) return;
        courtroom?.pose(0, 'marshal-win', card);
        audio.voice('laugh');
      }, 350);
    }, 330);
  }
  advance.textContent = round === deck.length - 1 ? 'See verdict' : 'Deal next case';
  advance.hidden = timed;
  if (timed) {
    const readingTime = Math.max(3600, Math.min(8000, explanation.split(/\s+/).length * 240));
    feedbackUntil = performance.now() + readingTime;
    nextDeal = setTimeout(advanceCase, readingTime);
  } else {
    advance.focus({preventScroll: true});
  }
}

function advanceCase() {
  if (phase !== 'ruling') return;
  clearTimeout(nextDeal);
  if (++round < deck.length) {
    openRound();
    return;
  }
  phase = 'verdict';
  pile.dataset.state = '';
  hand.hidden = true;
  courtroom?.setHand([]);
  $('folio').textContent = 'FINAL VERDICT';
  $('case-title').textContent = !timed ? 'Docket complete.' : playerPoints > marshalPoints ? 'You beat the bench.' : 'Marshall takes the docket.';
  $('clue').textContent = timed ? 'You ' + playerPoints + ' · Marshall ' + marshalPoints : 'You matched all ' + deck.length + ' cases.';
  $('ruling').hidden = true;
  $('call').textContent = '';
  $('untimed-option').hidden = false;
  advance.textContent = 'Deal another race';
  advance.hidden = false;
  advance.focus({preventScroll: true});
}

function start() {
  audio.arm();
  timed = !$('untimed').checked;
  deck = [...shuffle(pairs).flat(), finalCase];
  round = 0;
  playerPoints = marshalPoints = 0;
  $('player-score').textContent = $('marshal-score').textContent = '0';
  $('untimed-option').hidden = true;
  buttons = [];
  openRound();
}

advance.disabled = false;
advance.addEventListener('click', () => {
  if (phase === 'intro' || phase === 'verdict') start();
  else advanceCase();
});

document.addEventListener('keydown', event => {
  if (phase !== 'active' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.matches?.('input, textarea, select') || !/^[1-4]$/.test(event.key)) return;
  event.preventDefault();
  slap(buttons[Number(event.key) - 1]);
});

document.addEventListener('visibilitychange', () => {
  if (timed && phase === 'ruling') {
    if (document.hidden) {
      hiddenAt = performance.now();
      clearTimeout(nextDeal);
    } else if (hiddenAt !== null) {
      const remaining = Math.max(0, feedbackUntil - hiddenAt);
      feedbackUntil = performance.now() + remaining;
      hiddenAt = null;
      nextDeal = setTimeout(advanceCase, remaining);
    }
    return;
  }
  if (!timed || !['active', 'deal'].includes(phase)) return;
  if (document.hidden) {
    hiddenAt = performance.now();
    cancelAnimationFrame(frame);
  } else if (hiddenAt !== null) {
    const pause = performance.now() - hiddenAt;
    if (phase === 'deal') dealUntil += pause;
    else {
      began += pause;
      deadline += pause;
      nextPulse += pause;
    }
    if (penaltyUntil) penaltyUntil += pause;
    hiddenAt = null;
    frame = requestAnimationFrame(tick);
  }
});

import('./beat-the-bench-anime.js?v=marshall-reacts')
  .then(({createIllustratedCourt}) => createIllustratedCourt($('court-scene')))
  .then(illustrated => {
    courtroom = illustrated;
    syncTable();
  })
  .catch(() => loadThreeDimensionalCourt());

function loadThreeDimensionalCourt() {
  return import('./beat-the-bench-scene.js?v=ink-gloves')
  .then(({createCourtroom}) => {
    courtroom = createCourtroom($('court-scene'), grabCard, () => {
      courtroom = null;
      document.body.classList.remove('table-cards-ready');
    });
    document.body.classList.add('table-cards-ready');
    syncTable();
  })
  .catch(() => { /* The engraving is the visual fallback. */ });
}
