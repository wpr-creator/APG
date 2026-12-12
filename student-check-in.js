export const scoreEndpoint = 'https://script.google.com/macros/s/AKfycbyPbD_iSjdjtKO48jc2QDsMysiGl4j_K0ZzKlJeWlRVGgZJ8LSINO6iFWwPjd6a9gfe6w/exec';

const storageKey = 'apg-student-session-v1';
let availability;
export function studentCheckInAvailable() {
  availability ??= fetch(scoreEndpoint + '?type=student-check-in-health', {
    cache: 'no-store', signal: AbortSignal.timeout(8000)
  }).then(response => response.ok ? response.json() : null)
    .then(result => result?.studentCheckIn === true).catch(() => false);
  return availability;
}

export function getStudentSession() {
  try {
    const session = JSON.parse(localStorage.getItem(storageKey));
    if (session?.token && session.expires > Date.now()) return session;
    localStorage.removeItem(storageKey);
  } catch {}
  return null;
}

async function request(data) {
  const response = await fetch(scoreEndpoint, {
    method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('Check-in is unavailable right now.');
  const result = await response.json();
  if (result.result !== 'success') throw new Error(result.message || 'Check-in is unavailable right now.');
  return result;
}

let dialog;
export function openStudentCheckIn() {
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'student-check-in-dialog';
    dialog.setAttribute('aria-labelledby', 'student-check-in-title');
    dialog.innerHTML = '<form><h2 id="student-check-in-title">AP Gov check-in</h2><label>Student number<input name="studentNumber" inputmode="numeric" pattern="[0-9]{3,14}" required></label><label>Private class code<input name="code" type="password" minlength="10" maxlength="10" autocomplete="off" required></label><p role="status"></p><div><button type="submit">Sign in</button> <button type="button">Close</button></div></form>';
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    const status = dialog.querySelector('[role="status"]');
    form.querySelector('[type="button"]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { form.reset(); status.textContent = ''; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      const fields = new FormData(form);
      submit.disabled = true;
      status.textContent = 'Checking in…';
      try {
        const {token, period, display, expires} = await request({
          type: 'student-sign-in', studentNumber: fields.get('studentNumber'), code: fields.get('code')
        });
        localStorage.setItem(storageKey, JSON.stringify({token, period, display, expires}));
        window.dispatchEvent(new Event('apg-student-session'));
        dialog.close();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        form.elements.code.value = '';
        submit.disabled = false;
      }
    });
  }
  if (!dialog.open) dialog.showModal();
}

export async function mountStudentCheckIn(nav) {
  if (!nav || nav.querySelector('.student-check-in') || !await studentCheckInAvailable()) return;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('./student-check-in.css', import.meta.url);
  document.head.append(stylesheet);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'student-check-in';
  const refresh = () => {
    const session = getStudentSession();
    button.textContent = session ? session.display + ' · ' + session.period + ' · Sign out' : 'Student check-in';
  };
  button.addEventListener('click', async () => {
    const session = getStudentSession();
    if (!session) return openStudentCheckIn();
    localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event('apg-student-session'));
    try { await request({type: 'student-sign-out', sessionToken: session.token}); } catch {}
  });
  window.addEventListener('apg-student-session', refresh);
  window.addEventListener('storage', event => { if (event.key === storageKey) refresh(); });
  window.addEventListener('focus', refresh);
  refresh();
  nav.append(button);
}
