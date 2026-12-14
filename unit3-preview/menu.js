(() => {
  const root = new URL('./', document.currentScript.src);
  const nav = document.querySelector('.preview-nav');
  if (!nav || !location.pathname.startsWith(root.pathname)) return;

  const pages = [
    ['Unit 3 overview', './'],
    ['3.1 · We the People, Protected', 'lesson-3-1.html'],
    ['3.2 · A Wall of Separation?', 'lesson-3-2.html'],
    ['3.3 · The Price of Free Speech', 'lesson-3-3.html'],
    ['3.4 · The Right to Bear Arms', 'lesson-3-4.html'],
    ['3.5 · Innocent Until Proven Guilty', 'lesson-3-5.html'],
    ['3.6 · The Right to Be Left Alone', 'lesson-3-6.html'],
    ['3.7 · Equal Justice Under Law', 'lesson-3-7.html'],
    ['SYN · Liberty and Justice for All?', 'unit3-synthesis.html']
  ];

  // The shared header builds its unit menus after loading the course settings.
  function mount() {
    const menus = nav.querySelectorAll('.home-lesson-menu');
    const last = menus[menus.length - 1];
    if (!last) return;
    observer.disconnect();
    const menu = last.cloneNode(true);
    menu.open = false;
    const summary = menu.querySelector('summary');
    summary.replaceChildren(summary.querySelector('svg'), 'Unit 3');
    menu.querySelector('.course-nav-options').replaceChildren(...pages.map(([label, path]) => {
      const link = document.createElement('a');
      link.href = new URL(path, root).href;
      link.textContent = label;
      if (link.pathname === location.pathname.replace(/index\.html$/, '')) {
        link.setAttribute('aria-current', 'page');
      }
      return link;
    }));
    last.after(menu);
    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        summary.focus();
      }
    });
  }
  const observer = new MutationObserver(mount);
  observer.observe(nav, {childList:true});
  mount();
})();
