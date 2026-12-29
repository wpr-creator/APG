// Check cached pages against the current static document. Never interrupt a game or form.
(() => {
  const revision = document.currentScript.dataset.apgRevision;
  if (!revision || window !== top || !/^https?:$/.test(location.protocol)) return;
  let checking = false, offered = false, hiddenAt;
  async function check() {
    if (checking || offered || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      // No query, referrer, student data, or timestamp. Revalidate with the server's ETag.
      const response = await fetch(location.pathname, {cache:'no-cache', credentials:'omit',
        referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000)});
      if (!response.ok || response.redirected) return;
      const current = (await response.text()).match(/data-apg-revision="([a-f0-9]{12})"/)?.[1];
      if (!current || current === revision) return;
      offered = true;
      const notice = document.createElement('aside');
      notice.setAttribute('aria-label','Page update');
      notice.style.cssText='position:fixed;bottom:1rem;right:1rem;max-width:calc(100% - 2rem);z-index:10000;background:#fff;color:#17202b;padding:8px;box-shadow:0 2px 12px #0003';
      const message = document.createElement('span');
      message.setAttribute('role','status');
      notice.append(message);
      for (const [label, action] of [['Reload page',()=>location.reload()], ['Later',()=>notice.remove()]]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.style.cssText='font:inherit;min-height:44px;cursor:pointer;color:inherit;background:none;border:none;text-decoration:underline;padding:8px';
        button.onclick = action;
        notice.append(button);
      }
      document.body.append(notice);
      message.textContent = 'Update available. Save your work before reloading.';
    } catch { /* An offline copy stays usable. */ }
    finally { checking = false; }
  }
  window.addEventListener('pageshow', event => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (event.persisted || nav?.type === 'back_forward' || (nav?.type === 'navigate' && nav.transferSize === 0)) check();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (Date.now() - hiddenAt >= 600000) check();
  });
})();
