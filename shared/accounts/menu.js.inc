export async function mountStudentCheckIn(nav) {
  if (!nav || nav.querySelector('.student-check-in, .student-account, .school-progress')) return;
  // My Progress verifies the school Google account independently of activity check-in.
  loadCheckInStyles();
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'student-check-in';
  button.textContent = 'Student Check-In';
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
  signOut.textContent = 'Sign Out';
  const direct = progress.cloneNode(true);
  direct.className = 'school-progress';
  direct.title = 'Open with your school Google account';
  options.append(progress, signOut);
  menu.append(summary, options);
  const dashboard = progress.cloneNode(true);
  dashboard.href = schoolApp + '?teacher=1';
  dashboard.textContent = 'Teacher Dashboard';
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
      if (!privateBook && !checking && available && !button.isConnected) direct.after(button);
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
    manual = true;
    stopLookup?.();
    localStorage.setItem(signedOutKey, "1");
    localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event('apg-student-session'));
    (button.isConnected ? button : direct).focus();
    if (session) {
      try { await request({type: 'student-sign-out', sessionToken: session.token}); } catch {}
    }
  });
  if (privateBook) window.addEventListener('apg-book-owner',event=>{
    if (teacherPass) { teacher=event.detail; refresh(); }
  });
  window.addEventListener('apg-student-session', refresh);
  window.addEventListener('storage', event => { if (!event.key || event.key === storageKey) refresh(); });
  function verify() {
    lastCheck = Date.now();
    checking = true;
    schoolCheck().then(label => {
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
    if (!document.hidden && !privateBook && !checking && !getStudentSession() && Date.now() - lastCheck > 60000) verify();
    refresh();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisit(); });
  window.addEventListener('focus', revisit);
  window.addEventListener('pageshow', revisit);
  nav.append(direct);
  verify();
  refresh();
  await checkAvailability();
}
