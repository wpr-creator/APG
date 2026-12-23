(() => {
  'use strict';
  // Midnight in Los Angeles on January 5, through the 2026–27 school year.
  const opens = Date.parse('2027-01-05T00:00:00-08:00');
  const closes = Date.parse('2027-07-01T00:00:00-07:00');
  const key = 'apg.semester-reflection.2027.seen';
  const url = 'https://docs.google.com/forms/d/e/1FAIpQLSfPYyLHdrMtsVsbxWqycX5WVw0sKvZZlGK0a6aljUHm6XtWVA/viewform';
  let wake;
  function start() {
    clearTimeout(wake);
    const now = Date.now();
    if (now >= closes || document.getElementById('semester-notice')) return;
    if (now < opens) {
      wake = setTimeout(start, Math.min(86400000, opens - now));
      return;
    }
    const main = document.getElementById('main');
    const notice = document.createElement('div');
    notice.id = 'semester-notice';
    notice.innerHTML = '<a target="_blank" rel="noopener">Semester 1 reflection ↗</a><button type="button">Replay snow globe</button>';
    const link = notice.querySelector('a');
    link.href = url;
    main.prepend(notice);
    const modal = document.createElement('dialog');
    modal.id = 'semester-welcome';
    modal.setAttribute('aria-labelledby','semester-heading');
    modal.innerHTML = `<section>
      <strong>AP GOV &nbsp; ★ &nbsp; SEMESTER 1</strong>
      <h2 id="semester-heading">Look back.<br><span>Plan ahead.</span></h2>
      <p>What helped you learn? What would you change? Take three minutes to pick a study habit and a first step toward passing the AP exam.</p>
      <a target="_blank" rel="noopener">Open reflection ↗</a>
      <button type="button">Maybe later</button>
      <small>Use your school account. Your email won’t be collected.</small>
    </section>`;
    document.body.append(modal);
    let frame, timeout;
    function finish() {
      clearTimeout(timeout);
      frame?.remove();
      frame = null;
      modal.classList.remove('globe');
      modal.setAttribute('aria-labelledby','semester-heading');
      modal.removeAttribute('aria-label');
      if (modal.open) modal.querySelector('a').focus();
      try { localStorage.setItem(key, '1'); } catch {}
    }
    async function show() {
      if (document.querySelector('dialog[open]')) return;
      frame = document.createElement('iframe');
      frame.title = 'Winter on the Mall';
      const current = frame;
      modal.classList.add('globe');
      modal.removeAttribute('aria-labelledby');
      modal.setAttribute('aria-label',frame.title);
      modal.append(frame);
      modal.showModal();
      timeout = setTimeout(finish, 8000);
      try {
        const scene = await import('./globe.js');
        if (frame === current) frame.srcdoc = scene.default;
      } catch {
        if (frame === current) finish();
      }
    }
    window.addEventListener('message', event => {
      if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (event.data?.type === 'winter-open') clearTimeout(timeout);
      if (event.data?.type === 'apg-collectible-close' && event.data.item === 'winter-on-the-mall') finish();
    });
    modal.addEventListener('cancel', event => {
      if (frame) { event.preventDefault(); finish(); }
    });
    modal.querySelector('a').href = url;
    modal.querySelector('a').onclick = modal.querySelector('button').onclick = () => modal.close();
    modal.onclose = () => { finish(); link.focus({preventScroll:true}); };
    notice.querySelector('button').onclick = show;
    if (location.hash || location.search || window !== window.top) return;
    try { if (localStorage.getItem(key)) return; } catch {}
    show();
  }
  start();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
})();
