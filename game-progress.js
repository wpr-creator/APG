import {getStudentSession, openStudentCheckIn, scoreEndpoint} from './student-check-in.js?v=activity';

import {activityGuest} from './activity-entry.js';

export function gameProgress(game, options = {}) {
  const session = options.guest ? null : getStudentSession();
  const account = session?.token.split('.')[0];
  const key = account ? 'apg-game-progress:' + game + ':' + account : '';
  let revision;
  let pending;
  let timer;
  let writing = false;
  let conflicted = false;
  const label = options.label;
  function status(message) {
    if (label && account) label.textContent = session.display + ' · ' + session.period + ' · ' + message;
  }
  let local;
  try { if (key) local = JSON.parse(localStorage.getItem(key)); } catch {}
  if (label) {
    label.hidden = false;
    if (!account) {
      if (options.guest || activityGuest) label.textContent = 'Guest · No class credit';
      else {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Student check-in';
        button.addEventListener('click', openStudentCheckIn);
        label.replaceChildren(button);
        window.addEventListener('apg-student-session', () => {
          if (getStudentSession()) {
            const reopen = document.createElement('a');
            reopen.href = location.href;
            reopen.textContent = 'Play with saved progress';
            label.replaceChildren(reopen);
          }
        });
      }
    } else status('Checking saved progress…');
  }

  async function request(action, fields = {}) {
    const identity = getStudentSession();
    if (!account || identity?.token.split('.')[0] !== account) throw new Error('Sign in again to sync.');
    const response = await fetch(scoreEndpoint, {
      method: 'POST',
      body: JSON.stringify({type: 'game-progress', game, action, sessionToken: identity.token, ...fields}),
      signal: AbortSignal.timeout(8000), keepalive: action === 'save'
    });
    const result = await response.json();
    if (result.result === 'conflict') return result;
    if (!response.ok || result.result !== 'success') throw new Error('Game progress unavailable');
    return result;
  }

  function saveLocal(record) { try { if (key) localStorage.setItem(key, JSON.stringify(record)); } catch {} }
  function schedule(delay = 900) {
    if (timer === undefined) timer = setTimeout(flush, delay);
  }
  const ready = account ? request('read').then(result => {
    revision = result.revision;
    if (local?.pending && local.revision === revision) {
      pending ??= local.checkpoint;
      schedule();
      return pending;
    }
    conflicted = false;
    if (pending !== undefined) schedule();
    status(result.checkpoint ? 'Saved progress loaded' : 'Signed in');
    return result.checkpoint;
  }).catch(() => {
    status('Progress saved on this device');
    return local?.checkpoint ?? null;
  }) : Promise.resolve(null);

  async function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!account || writing || conflicted || pending === undefined) return;
    writing = true;
    try {
      if (revision === undefined) revision = (await request('read')).revision;
      const checkpoint = pending;
      const result = await request('save', {revision, checkpoint});
      if (result.result === 'conflict') {
        conflicted = true;
        status('Newer save elsewhere. Reopen to load it.');
        return;
      }
      revision = result.revision;
      if (pending === checkpoint) {
        pending = undefined;
        saveLocal({revision, checkpoint});
        status('Progress saved');
      } else {
        saveLocal({revision, checkpoint: pending, pending: true});
        schedule();
      }
    } catch {
      status('Progress saved on this device');
    } finally {
      writing = false;
    }
  }
  function save(checkpoint, immediate = false) {
    if (!account) return;
    pending = JSON.parse(JSON.stringify(checkpoint));
    saveLocal({revision, checkpoint: pending, pending: true});
    if (immediate) void flush();
    else schedule();
  }
  if (account) {
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', flush);
  }
  return {account, local: local?.checkpoint, ready, save};
}
