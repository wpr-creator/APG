// Flashcard ratings stay separate from verified quiz checkpoints.
export function flashcards() {
  const get = id => document.getElementById(id);
  const face = document.querySelector('.face');
  const timer = get('timer');
  let bank, storageKey, state, timed = true, seconds, last;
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
    timer.textContent = timed ? '0:' + String(Math.ceil(seconds)).padStart(2,'0') : 'Timer off';
    timer.setAttribute('aria-pressed', String(timed));
    timer.title = timed ? 'Turn timer off' : 'Start ten-second timer';
  }
  timer.onclick = () => {
    timed = !timed;
    seconds = 10;
    last = performance.now();
    clock();
    face.focus();
  };
  setInterval(() => {
    const now = performance.now();
    const elapsed = (now-last)/1000;
    last = now;
    if (!visible() || !timed || !current() || state.back) return;
    const before = Math.ceil(seconds);
    seconds -= elapsed;
    if (seconds <= 0) get('flip').click();
    else if (Math.ceil(seconds) !== before) clock();
  }, 100);
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || !visible() || e.target.closest('button,a,input,select,summary,textarea,[contenteditable]')) return;
    e.preventDefault();
    if (!e.repeat) get('flip')?.click();
  });
  function render(focus = true) {
    const card = current();
    const {ratings, keys, back} = state;
    const title = get('front'), note = get('note');
    get('actions').replaceChildren();
    note.replaceChildren();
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
      note.append(bar, count(1) + ' almost · ' + count(0) + ' missed');
      if (retry.length) button('Review ' + retry.length + (retry.length === 1 ? ' card' : ' cards'), 'primary', () => round(retry));
      button('Play again', retry.length ? 'outline' : 'primary', deal);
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
      last = performance.now();
      clock();
      const flip = button('Flip card', 'primary', () => { state.back = true; });
      flip.id = 'flip';
      const key = document.createElement('kbd');
      key.textContent = 'Space';
      flip.append(key);
    }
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
