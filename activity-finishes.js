import {getStudentSession, scoreEndpoint} from './student-check-in.js?v=activity-r2abfee17c3fd';

// Keep pending finishes separate from game saves. Never persist the login token here.
const prefix = 'apg-first-finish:';
const pending = new Set();
const acknowledged = new Set();
const activeAccount = () => getStudentSession()?.token.split('.')[0];

async function send(account, id, total, attempt = 0) {
  const key = prefix + account + ':' + id;
  if (pending.has(key) || acknowledged.has(key) || activeAccount() !== account) return;
  pending.add(key);
  try {
    const sessionToken = getStudentSession()?.token;
    if (!sessionToken || sessionToken.split('.')[0] !== account) return;
    const response = await fetch(scoreEndpoint, {
      method:'POST', keepalive:true, signal:AbortSignal.timeout(15000),
      body:JSON.stringify({type:'activity-finish', sessionToken, activityId:id, total, finished:total})
    });
    const result = await response.json();
    if (!response.ok || result.result !== 'success' || result.recorded !== true) return;
    acknowledged.add(key);
    localStorage.setItem(key, 'recorded');
  } catch { /* Retry when this student next opens an activity or reconnects. */ }
  finally {
    pending.delete(key);
    if (!acknowledged.has(key) && activeAccount() === account && attempt < 2) {
      setTimeout(() => {
        try { if (localStorage.getItem(key) === 'recorded') return; } catch {}
        void send(account, id, total, attempt + 1);
      }, 5000 * 2 ** attempt);
    }
  }
}

export function firstFinish(account, id, finished = 1, total = 1) {
  if (!account || activeAccount() !== account || !id || !Number.isSafeInteger(total) || total < 1 || finished !== total) return;
  const key = prefix + account + ':' + id;
  try {
    if (localStorage.getItem(key) === 'recorded') return;
    localStorage.setItem(key, String(total));
  } catch { /* Synchronize directly when persistent storage is unavailable. */ }
  void send(account, id, total);
}

function retry() {
  const account = activeAccount();
  if (!account) return;
  const start = prefix + account + ':';
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(start)) continue;
      const total = Number(localStorage.getItem(key));
      if (Number.isSafeInteger(total) && total > 0) void send(account, key.slice(start.length), total);
    }
  } catch {}
}
window.addEventListener('online', retry);
window.addEventListener('storage', e => { if (!e.key || e.key === 'apg-student-session-v1') retry(); });
window.addEventListener('apg-student-session', retry);
retry();

// Bind to the account that started the activity. Guest work stays guest work.
export function bindFinish() {
  const account = activeAccount();
  return id => firstFinish(account, id);
}
