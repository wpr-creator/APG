(async () => {
  'use strict';
  const notice = document.getElementById('semester-notice');
  const link = notice?.querySelector('a');
  if (!link) return;
  if (window !== top) return;
  const {getStudentSession, openStudentCheckIn, scoreEndpoint} = await import('../../student-check-in.js?v=activity');
  const action = document.createElement('button');
  action.type = 'button';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  notice.append(status, action);
  let owner, active, checking, requested = false;
  const token = () => getStudentSession()?.token;
  function render() {
    action.textContent = owner ? 'Open my snow globe' : checking ? 'Checking reward…' :
      active ? 'Check snow globe reward' : 'Sign in for your snow globe';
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
        status.textContent = 'Snow globe earned!';
      } else if (explicit || requested) {
        status.textContent = 'No match yet. If you submitted, check again in a minute or ask Mr. Rogers.';
      }
    } catch {
      if (checking === controller && session === token()) status.textContent = 'Couldn’t check your reward. Try again.';
    } finally {
      clearTimeout(timer);
      if (checking === controller) { checking = null; render(); }
    }
  }
  function watchSurvey() { requested = true; }
  link.addEventListener('click', watchSurvey);
  async function redeem() {
    if (checking) return;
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
  modal.setAttribute('aria-label', 'Winter on the Mall');
  document.body.append(modal);
  let frame, timeout;
  function unavailable() {
    status.textContent = 'Your snow globe is saved. Try opening it again.';
    modal.close();
  }
  async function show() {
    if (!owner || owner !== token() || document.querySelector('dialog[open]')) return;
    frame = document.createElement('iframe');
    frame.title = 'Winter on the Mall';
    const current = frame;
    modal.append(frame);
    modal.showModal();
    timeout = setTimeout(unavailable, 12000);
    try {
      const scene = await import('./globe.js?v=earned');
      if (frame === current && modal.open) frame.srcdoc = scene.default;
    } catch {
      if (frame === current) unavailable();
    }
  }
  window.addEventListener('message', event => {
    if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'winter-open') {
      clearTimeout(timeout);
      status.textContent = 'Snow globe earned!';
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
