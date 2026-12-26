export const scoreEndpoint = 'https://script.google.com/macros/s/AKfycbyPbD_iSjdjtKO48jc2QDsMysiGl4j_K0ZzKlJeWlRVGgZJ8LSINO6iFWwPjd6a9gfe6w/exec';

const storageKey = 'apg-student-session-v1';
let availability;
export function studentCheckInAvailable() {
  availability ??= fetch(scoreEndpoint + '?type=student-check-in-health', {
    cache: 'no-store', signal: AbortSignal.timeout(8000)
  }).then(response => response.ok ? response.json() : null)
    .then(result => result?.studentCheckIn === true).catch(() => false)
    .then(ok => {
      if (!ok) availability = undefined;
      return ok;
    });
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

class CheckInError extends Error {}

async function request(data) {
  const response = await fetch(scoreEndpoint, {
    method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(12000)
  });
  const unavailable = 'Check-in is unavailable. Try again later.';
  if (!response.ok) throw new CheckInError(unavailable);
  const result = await response.json();
  if (result?.result !== 'success') {
    const validation = 'Check your student number or ask your teacher.';
    throw new CheckInError(result?.message === validation ? validation : unavailable);
  }
  return result;
}

function loadCheckInStyles() {
  if (document.querySelector('link[data-student-check-in]')) return;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.dataset.studentCheckIn = '';
  stylesheet.href = new URL('./student-check-in.css?v=school-progress', import.meta.url);
  document.head.append(stylesheet);
}

let dialog;
export function openStudentCheckIn({activity = false} = {}) {
  loadCheckInStyles();
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'student-check-in-dialog';
    dialog.setAttribute('aria-labelledby', 'student-check-in-title');
    dialog.innerHTML = '<form><h2 id="student-check-in-title">AP Gov check-in</h2><label>Student number<input name="studentNumber" inputmode="numeric" pattern="[0-9]{3,14}" required></label><p role="status"></p><div><button type="submit">Sign in</button> <button type="button">Close</button></div></form>';
    document.body.append(dialog);
    const form = dialog.querySelector('form');
    const status = dialog.querySelector('[role="status"]');
    form.querySelector('[type="button"]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('cancel', event => {
      if (dialog.dataset.activity === 'true') event.preventDefault();
    });
    dialog.addEventListener('close', () => { form.reset(); status.textContent = ''; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      const fields = new FormData(form);
      if (submit.disabled) return;
      submit.disabled = true;
      const alternate = form.querySelector('[type="button"]');
      alternate.disabled = true;
      status.textContent = 'Checking in…';
      try {
        const {token, period, display, expires} = await request({
          type: 'student-sign-in', studentNumber: fields.get('studentNumber')
        });
        try {
          localStorage.setItem(storageKey, JSON.stringify({token, period, display, expires}));
        } catch {
          throw new CheckInError('This browser couldn’t save your sign-in. Try another browser.');
        }
        window.dispatchEvent(new Event('apg-student-session'));
        dialog.close();
      } catch (error) {
        if (error instanceof CheckInError) status.textContent = error.message;
        else if (error instanceof TypeError || ['TimeoutError', 'AbortError'].includes(error.name)) {
          status.textContent = 'Couldn’t connect. Check your connection and try again.';
        } else status.textContent = 'Check-in is unavailable. Try again later.';
      } finally {
        alternate.disabled = false;
        submit.disabled = false;
      }
    });
  }
  if (dialog.open) return dialog;
  dialog.dataset.activity = String(activity);
  dialog.querySelector('[type="button"]').textContent = activity ? 'Continue as guest' : 'Close';
  dialog.showModal();
  dialog.querySelector('input').focus();
  return dialog;
}

const schoolApp = 'https://script.google.com/a/macros/ofarrellschool.org/s/AKfycbxe0PTlbUmknXmDPXtomBEqjmgMKTyNNequyUt--G22KtJXyZ7BjmLWe-oywSdR6eS0/exec';

// Only the school app checks identity. This changes navigation, never permissions.
function checkTeacherMenu(notify) {
  if (location.origin !== 'https://wpr-creator.github.io' || self !== top) {
    notify(null);
    return;
  }
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)),
    byte => byte.toString(16).padStart(2,'0')).join('');
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.tabIndex = -1;
  frame.title = 'School menu';
  frame.setAttribute('aria-hidden','true');
  frame.style.display = 'none';
  frame.referrerPolicy = 'no-referrer';
  frame.src = schoolApp + '?headerRole=1&challenge=' + nonce;
  function finish(label) {
    clearTimeout(timeout);
    window.removeEventListener('message', receive);
    frame.remove();
    notify(label);
  }
  function receive(event) {
    const msg = event.data;
    if (msg?.type !== 'apg-header' || msg.nonce !== nonce ||
        !/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin)) return;
    let source = event.source;
    for (let i=0; source && i<5; i++) {
      if (source === frame.contentWindow) {
        finish(msg.teacher === true && typeof msg.label === 'string' ? msg.label : null);
        return;
      }
      source = source.parent;
    }
  }
  const timeout = setTimeout(() => finish(null), 9500);
  window.addEventListener('message', receive);
  document.body.append(frame);
}

export async function mountStudentCheckIn(nav) {
  if (!nav || nav.querySelector('.student-check-in, .student-account, .school-progress')) return;
  // My Progress verifies the school Google account independently of activity check-in.
  loadCheckInStyles();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'student-check-in';
  button.textContent = 'Student check-in';
  const menu = document.createElement('details');
  menu.className = 'course-nav-dropdown student-account';
  const summary = document.createElement('summary');
  const options = document.createElement('div');
  options.className = 'course-nav-options';
  const progress = document.createElement('a');
  progress.href = schoolApp + '?progress=1';
  progress.textContent = 'My Progress';
  progress.referrerPolicy = 'no-referrer';
  const signOut = document.createElement('button');
  signOut.type = 'button';
  signOut.textContent = 'Sign out';
  const direct = progress.cloneNode(true);
  direct.className = 'school-progress';
  direct.title = 'Open with your school Google account';
  options.append(progress, signOut);
  menu.append(summary, options);
  const dashboard = progress.cloneNode(true);
  dashboard.href = schoolApp + '?teacher=1';
  dashboard.textContent = 'Teacher dashboard';
  let teacher = null;
  let checking = true;
  let lastCheck = 0;
  let timer;
  let available = false;
  const refresh = () => {
    const session = getStudentSession();
    clearTimeout(timer);
    if (teacher) {
      summary.textContent = teacher;
      if (!dashboard.isConnected) options.replaceChildren(progress, dashboard);
      button.remove();
      if (direct.isConnected) direct.replaceWith(menu);
      return;
    }
    if (dashboard.isConnected) options.replaceChildren(progress, signOut);
    if (session) {
      summary.textContent = session.display + ' · ' + session.period;
      button.remove();
      if (direct.isConnected) direct.replaceWith(menu);
      timer = setTimeout(refresh, Math.min(2147483647, session.expires - Date.now() + 50));
    } else {
      menu.open = false;
      summary.textContent = '';
      if (menu.isConnected) menu.replaceWith(direct);
      if (!checking && available && !button.isConnected) direct.after(button);
    }
  };
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menu.open = false;
      summary.focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
  button.addEventListener('click', () => openStudentCheckIn());
  signOut.addEventListener('click', async () => {
    const session = getStudentSession();
    localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event('apg-student-session'));
    (button.isConnected ? button : direct).focus();
    if (session) {
      try { await request({type: 'student-sign-out', sessionToken: session.token}); } catch {}
    }
  });
  window.addEventListener('apg-student-session', refresh);
  window.addEventListener('storage', event => { if (!event.key || event.key === storageKey) refresh(); });
  function verify() {
    lastCheck = Date.now();
    checking = true;
    checkTeacherMenu(label => {
      teacher = label;
      checking = false;
      refresh();
    });
  }
  async function checkAvailability() {
    if (!available) available = await studentCheckInAvailable();
    refresh();
  }
  window.addEventListener('online', checkAvailability);
  const revisit = () => {
    if (!available) void checkAvailability();
    if (!checking && Date.now() - lastCheck > 60000) verify();
    refresh();
  };
  window.addEventListener('focus', revisit);
  window.addEventListener('pageshow', revisit);
  nav.append(direct);
  verify();
  refresh();
  await checkAvailability();
}
