// Flashcard ratings stay separate from verified quiz checkpoints.
export function flashcards() {
  const get = id => document.getElementById(id);
  const face = document.querySelector('.face');
  const timer = get('timer');
  const inspect = get('inspect');
  const review = get('retry-list');
  inspect.onclick = () => {
    const list = review.querySelector('ol');
    list.replaceChildren();
    state.keys.forEach((key, i) => {
      if (state.ratings[i] === 2) return;
      const card = bank.get(key);
      const row = document.createElement('li');
      const label = document.createElement('small');
      label.textContent = 'Card ' + (i + 1) + ' · ' + (state.ratings[i] ? 'Almost' : 'Missed');
      const answer = document.createElement('strong');
      answer.textContent = card.correct;
      row.append(label, card.prompt, answer);
      list.append(row);
    });
    review.showModal();
    list.scrollTop = 0;
  };
  let bank, storageKey, state, timed = true, seconds, deadline, tick;
  const current = () => bank.get(state.keys[state.ratings.length]);
  const visible = () => state && !get('flash').hidden && !document.hidden && !document.querySelector('dialog[open]');
  function save() {
    if (storageKey) {
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
    }
  }
  function round(keys) {
    state = {keys, ratings: [], back:false};
    save();
  }
  function deal() {
    const keys = [...bank.keys()];
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    round(keys.slice(0, 12));
  }
  function button(label, style, action) {
    const el = document.createElement('button');
    el.textContent = label;
    el.className = style;
    el.onclick = () => { action(); save(); render(); };
    get('actions').append(el);
    return el;
  }
  function clock() {
    timer.textContent = timed ? '0:' + String(Math.ceil(seconds)).padStart(2,'0') + ' · Stop timer' : 'Start timer';
    timer.setAttribute('aria-label', timed ? 'Stop timer' : 'Start timer for ten seconds');
  }
  timer.onclick = () => {
    clearTimeout(tick);
    tick = undefined;
    timed = !timed;
    seconds = 10;
    clock();
    syncClock();
    face.focus();
  };
  // A paused card keeps the fractional time remaining. No timer runs between prompts.
  function syncClock() {
    if (tick !== undefined) {
      clearTimeout(tick);
      tick = undefined;
      seconds = Math.max(0, (deadline - performance.now()) / 1000);
    }
    if (!state || !timed || state.back || !current() || !visible()) return;
    if (seconds <= 0) {
      const inCard = get('flash').contains(document.activeElement);
      state.back = true;
      save();
      render(inCard);
      return;
    }
    clock();
    deadline = performance.now() + seconds * 1000;
    tick = setTimeout(syncClock, Math.ceil((seconds - Math.ceil(seconds) + 1) * 1000));
  }
  const changes = new MutationObserver(syncClock);
  changes.observe(get('flash'), {attributes:true, attributeFilter:['hidden']});
  changes.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  document.addEventListener('close', syncClock, true);
  document.addEventListener('visibilitychange', syncClock);
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || !visible() || e.target.closest('button,a,input,select,summary,textarea,[contenteditable]')) return;
    e.preventDefault();
    if (!e.repeat) get('flip')?.click();
  });
  function render(focus = true) {
    clearTimeout(tick);
    tick = undefined;
    const card = current();
    const {ratings, keys, back} = state;
    const title = get('front'), note = get('note');
    get('actions').replaceChildren();
    note.replaceChildren();
    inspect.hidden = true;
    get('number').textContent = card ? 'Card ' + (ratings.length + 1) + ' of ' + keys.length : '';
    timer.hidden = !card || back;
    face.dataset.side = !card ? 'results' : back ? 'answer' : 'prompt';
    if (!card) {
      const retry = keys.filter((key,i) => ratings[i] !== 2);
      const count = n => ratings.filter(r => r === n).length;
      title.textContent = count(2) + ' of ' + keys.length + ' recalled';
      const bar = document.createElement('span');
      bar.className = 'bar';
      for (const n of [2,1,0]) {
        const segment = document.createElement('span');
        segment.style.flex = count(n);
        bar.append(segment);
      }
      const breakdown = [];
      if (count(1)) breakdown.push(count(1) + ' almost');
      if (count(0)) breakdown.push(count(0) + ' missed');
      note.append(bar, breakdown.join(' · '));
      inspect.hidden = !retry.length;
      if (retry.length) button('Retry ' + retry.length + (retry.length === 1 ? ' card' : ' cards'), 'primary', () => round(retry));
      button('New round', retry.length ? 'outline' : 'primary', deal);
    } else if (back) {
      title.textContent = card.correct;
      note.textContent = card.correct === 'Judicial review' ? 'Marbury v. Madison' : card.prompt;
      ['Missed it','Almost','Got it'].forEach((label,n) => button(label,['miss','almost','primary'][n], () => {
        ratings.push(n);
        state.back = false;
      }));
    } else {
      title.textContent = card.prompt;
      seconds = 10;
      clock();
      const flip = button('Flip card', 'primary', () => { state.back = true; });
      flip.id = 'flip';
      const key = document.createElement('kbd');
      key.textContent = 'Space';
      flip.append(key);
    }
    syncClock();
    if (focus && !get('flash').hidden) face.focus({preventScroll:true});
  }
  return {
    focus: () => face.focus(),
    start(cards, lesson, account, focus) {
      bank = new Map(cards.map(c => [c.key,c]));
      storageKey = account && 'apg-flash:v1:' + account + ':' + lesson;
      let saved;
      try { if (storageKey) saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
      if (Array.isArray(saved?.keys) && saved.keys.length && saved.keys.length <= 12 &&
          saved.keys.every(k => bank.has(k)) && Array.isArray(saved.ratings) &&
          saved.ratings.length <= saved.keys.length && saved.ratings.every(n => [0,1,2].includes(n))) state = saved;
      else deal();
      render(focus);
    }
  };
}
