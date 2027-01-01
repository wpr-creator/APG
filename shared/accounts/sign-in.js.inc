function loadCheckInStyles() {
  if (document.querySelector('link[data-student-check-in]')) return;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.dataset.studentCheckIn = '';
  stylesheet.href = new URL('./student-check-in.css?v=school-progress-r10049a654a34', import.meta.url);
  document.head.append(stylesheet);
}

let dialog;
export function openStudentCheckIn({activity = false} = {}) {
  loadCheckInStyles();
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'student-check-in-dialog';
    dialog.setAttribute('aria-labelledby', 'student-check-in-title');
    dialog.innerHTML = '<form><h2 id="student-check-in-title">AP Gov Check-In</h2><label>Student number<input name="studentNumber" inputmode="numeric" pattern="[0-9]{3,14}" required></label><p role="status"></p><div><button type="submit">Sign In</button> <button type="button">Close</button></div></form>';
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
          localStorage.removeItem(signedOutKey);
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
  dialog.querySelector('[type="button"]').textContent = activity ? 'Continue as Guest' : 'Close';
  const input = dialog.querySelector('input');
  const status = dialog.querySelector('[role="status"]');
  const submit = dialog.querySelector('[type="submit"]');
  const field = dialog.querySelector('label');
  function showNumber() {
    field.style.display = '';
    status.textContent = '';
    submit.disabled = false;
    if (dialog.open) input.focus();
  }
  if (activity && mayConnect()) {
    field.style.display = 'none';
    submit.disabled = true;
    status.textContent = 'Checking your school account…';
    dialog.showModal();
    const cancel = () => { manual = true; stopLookup?.(); };
    dialog.addEventListener('close', cancel, {once:true});
    schoolCheck().then(() => {
      dialog.removeEventListener('close', cancel);
      showNumber();
      if (dialog.open && getStudentSession()) dialog.close();
    });
  } else {
    manual = true;
    stopLookup?.();
    dialog.showModal();
    showNumber();
  }
  return dialog;
}
