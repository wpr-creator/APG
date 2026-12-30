(async () => {
  'use strict';
  const notice = document.getElementById('semester-notice');
  const link = notice?.querySelector('a');
  if (!link) return;
  if (window !== top) return;
  const {getStudentSession, openStudentCheckIn, scoreEndpoint} = await import('../../student-check-in.js?v=activity-rc2e312ced905');
  const action = document.createElement('button');
  action.type = 'button';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  notice.querySelector('.reflection-actions').append(status, action);
  const title = notice.querySelector('h2');
  const question = notice.querySelector('.current-focus');
  const original = [title.textContent, question.textContent];
  let owner, active, checking, requested = false;
  const token = () => getStudentSession()?.token;
  function render() {
    if (notice.hasAttribute('data-earned') !== Boolean(owner)) {
      const moveFocus = owner && document.activeElement === link;
      notice.toggleAttribute('data-earned', Boolean(owner));
      title.textContent = owner ? 'Reflection complete' : original[0];
      question.textContent = owner ? 'Thanks for the honest feedback. See you in class!' : original[1];
      if (moveFocus) action.focus({preventScroll:true});
    }
    action.textContent = owner ? 'Open my reward' : checking && requested ? 'Checking…' : 'Already submitted?';
    action.setAttribute('aria-disabled', String(Boolean(checking)));
  }
  async function refresh(explicit = false) {
    const session = token();
    if (session !== active) {
      if (active) requested = false;
      checking?.abort();
      checking = owner = null;
      status.textContent = '';
      if (active && modal.open) modal.close();
      active = session;
    }
    render();
    if (!session || checking || owner || document.hidden) return;
    const controller = checking = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    render();
    try {
      const res = await fetch(scoreEndpoint, {method:'POST', cache:'no-store',
        body:JSON.stringify({type:'winter-reward',sessionToken:session}), signal:controller.signal});
      const data = await res.json();
      if (checking !== controller || token() !== session) return;
      if (!res.ok || data.result !== 'success' || typeof data.owned !== 'boolean') {
        if (/sign in again/i.test(data.message || '')) {
          localStorage.removeItem('apg-student-session-v1');
          window.dispatchEvent(new Event('apg-student-session'));
          return;
        }
        throw Error();
      }
      if (data.owned) {
        owner = session;
        status.textContent = '';
      } else if (explicit || requested) {
        status.textContent = 'No match yet. If you submitted, check again in a minute or ask Mr. Rogers.';
      }
    } catch {
      if (checking === controller && session === token()) status.textContent = 'Couldn’t check your reflection. Try again.';
    } finally {
      clearTimeout(timer);
      if (checking === controller) { checking = null; render(); }
    }
  }
  function watchSurvey() { requested = true; }
  link.addEventListener('click', watchSurvey);
  async function redeem() {
    if (checking) { requested = true; render(); return; }
    if (!token()) {
      requested = true;
      openStudentCheckIn();
    } else if (owner === token()) {
      show();
    } else {
      await refresh(true);
      if (owner && owner === token()) show();
    }
  }
  const modal = document.createElement('dialog');
  modal.id = 'semester-welcome';
  modal.className = 'globe';
  modal.setAttribute('aria-label', 'Your reward');
  document.body.append(modal);
  let frame, timeout;
  function unavailable() {
    status.textContent = 'Your reward is saved. Try opening it again.';
    modal.close();
  }
  async function show() {
    if (!owner || owner !== token() || document.querySelector('dialog[open]')) return;
    frame = document.createElement('iframe');
    frame.title = 'Your reward';
    const current = frame;
    modal.append(frame);
    modal.showModal();
    timeout = setTimeout(unavailable, 12000);
    try {
      const scene = await import('./globe.js?v=shake1-r3b822d370854');
      if (frame === current && modal.open) frame.srcdoc = scene.default;
    } catch {
      if (frame === current) unavailable();
    }
  }
  window.addEventListener('message', event => {
    if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'winter-open') {
      clearTimeout(timeout);
      status.textContent = '';
    }
    if (event.data?.type === 'apg-collectible-close' && event.data.item === 'winter-on-the-mall') modal.close();
  });
  modal.onclose = () => {
    clearTimeout(timeout);
    frame?.remove();
    frame = null;
    action.focus({preventScroll:true});
  };
  action.onclick = redeem;
  window.addEventListener('apg-student-session', () => refresh());
  window.addEventListener('storage', e => {
    if (!e.key || e.key === 'apg-student-session-v1') refresh();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) refresh(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  await refresh();
})();
