try { localStorage.removeItem('pad-github-token-v1'); localStorage.removeItem('apgov_gh_token'); } catch {}
(async () => {
  'use strict';
  const root = new URL('./', document.currentScript.src);
  if (!document.documentElement?.hasAttribute?.('data-private-book')) import(new URL('assets/hamilton/visit.js?v=r1415a88ea6a6', root)).catch(() => {});
  // Recover interrupted student work even when the next page isn't a game.
  if(window===window.top && !document.documentElement?.hasAttribute?.('data-private-book')){
    for(const file of ['activity-finishes.js?v=r42ad2431061b','achievement-events.js?v=rf9023ecb81c8']){
      import(new URL(file,root)).catch(()=>{})
    }
  }
  let header = document.querySelector('.preview-header');
  if (!header) {
    document.querySelectorAll('body > header, body > nav, body > .course-header').forEach(element => {
      if (element.matches('nav, .site-header, .course-header, .course-shell, .page-header, .game-header') || element.querySelector('.header-brand, .header-inner')) element.classList.add('course-header-replaced');
    });
    header = document.createElement('header');
    header.className = 'preview-header';
    header.innerHTML = `<div class="preview-header-inner"><a class="preview-brand" href="${new URL('index.html',root)}"><img src="${new URL('assets/capitol-mark.svg',root)}" width="38" height="38" alt=""><span><strong>Mr. Rogers</strong><small>AP Government &amp; Politics</small></span></a><a class="preview-current" hidden><small>CURRENT LESSON</small><span></span></a><nav class="preview-nav" aria-label="Course navigation"><a href="${new URL('units.html',root)}">Units</a><a href="${new URL('index.html#foundations',root)}">Library</a><a href="${new URL('index.html#words',root)}">Glossary</a><a href="${new URL('review.html',root)}">Review</a><a href="${new URL('rotunda.html',root)}">Rotunda</a></nav></div>`;
    document.body.prepend(header);
    const skip = document.querySelector('.skip-link, .skip');
    if (skip) document.body.prepend(skip);
  }
  const nav = header.querySelector?.('.preview-nav');
  import(new URL('student-check-in.js?v=activity-re474f66f543d', root))
    .then(({mountStudentCheckIn}) => mountStudentCheckIn(nav)).catch(() => {});
  const review = nav?.querySelector(':scope > a[href*="review.html"], :scope > a[href*="reflecting-pool.html"]');
  if (review) review.href = new URL('review.html',root).href;
  const menuIcons = {
    Resources: 'M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v14',
    Rotunda: 'M12 2v3M5 12a7 7 0 0 1 14 0M3 12h18M5 15v4m5-4v4m4-4v4m5-4v4M2 22h20',
    Review: 'M20 11v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11M8 11l4 4 9-9',
    Lesson: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7'
  };
  function bindDropdown(disclosure, summary) {
    document.addEventListener('click', event => {
      if (!disclosure.contains(event.target)) disclosure.open = false;
    });
    disclosure.addEventListener('keydown', event => {
      if (event.key === 'Escape' && disclosure.open) {
        disclosure.open = false;
        summary.focus();
      }
    });
  }
  if (header.hasAttribute?.('data-static-course-header')) {
    nav?.querySelectorAll('details.course-nav-dropdown').forEach(disclosure => {
      bindDropdown(disclosure, disclosure.querySelector('summary'));
    });
  }
  function appendMenuIcon(target, iconKey) {
    if (Object.hasOwn(menuIcons, iconKey)) {
      const ns = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(ns, 'svg');
      const path = document.createElementNS(ns, 'path');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      icon.classList.add('course-nav-icon');
      path.setAttribute('d', menuIcons[iconKey]);
      icon.append(path);
      target.append(icon);
    }
  }
  function groupLinks(title, links, first = links[0], iconKey = title) {
    const disclosure = document.createElement('details');
    disclosure.className = 'course-nav-dropdown';
    const summary = document.createElement('summary');
    appendMenuIcon(summary, iconKey);
    summary.append(title);
    const options = document.createElement('div');
    options.className = 'course-nav-options';
    disclosure.append(summary, options);
    first?.replaceWith(disclosure);
    options.append(...links);
    bindDropdown(disclosure, summary);
    return disclosure;
  }
  const resources = [...(nav?.children ?? [])].filter(link =>
    link.matches('a') && /^(units|library|glossary)$/i.test(link.textContent.trim())
  );
  if (resources.length) {
    const destinations = resources.flatMap(link => {
      if (link.textContent.trim().toLowerCase() !== 'library') return [link];
      return [['Foundational Documents', 'foundational-documents.html'], ['Landmark Cases', 'landmark-cases.html']].map(([title, file]) => {
        const item = document.createElement('a');
        item.textContent = title;
        item.href = new URL(file, root).href;
        if (item.pathname === location.pathname) item.setAttribute('aria-current', 'page');
        return item;
      });
    });
    groupLinks('Resources', destinations, resources[0]);
    resources.filter(link => !destinations.includes(link)).forEach(link => link.remove());
  }
  if (review) {
    const standalone = nav.querySelector(':scope > a[href*="rotunda.html"]');
    const choices = [['Review Home', 'review.html'], ['Concept Practice', 'reflecting-pool.html'], ['Recall', 'harrison-briefing.html']].map(([label, file]) => {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = new URL(file, root).href;
      return link;
    });
    const dropdown = groupLinks('Review', choices, review);
    const rotunda = standalone || document.createElement('a');
    rotunda.href = new URL('rotunda.html', root).href;
    rotunda.replaceChildren();
    appendMenuIcon(rotunda, 'Rotunda');
    rotunda.append('Rotunda');
    dropdown.after(rotunda);
  }
  if (nav) {
    nav.id ||= 'course-primary-navigation';
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'course-mobile-menu';
    menu.textContent = 'Menu';
    menu.setAttribute('aria-controls', nav.id);
    menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', () => {
      const expanded = header.toggleAttribute('data-menu-open');
      menu.setAttribute('aria-expanded', String(expanded));
    });
    nav.before(menu);
    header.setAttribute('data-menu-ready', '');
    // Handbill switches to its stacked navigation at tablet widths.
    const handbill = document.querySelector('link[href*="handbill.css?v=r5ed9f7cd9013"]');
    const mobile = matchMedia(handbill ? '(max-width:1100px)' : '(max-width:650px)');
    // Let an open submenu handle the first Escape, including the account menu.
    header.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !mobile.matches || !header.hasAttribute('data-menu-open')) return;
      if (event.target !== menu && !nav.contains(event.target)) return;
      if (event.target.closest('details[open]')) return;
      event.preventDefault();
      header.removeAttribute('data-menu-open');
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }, true);
    const placeSearch = button => {
      const place = () => mobile.matches ? menu.before(button) : nav.insertBefore(button, nav.querySelector('.home-lesson-menu, .preview-exit, .school-progress, .student-account'));
      mobile.addEventListener('change', place);
      place();
    };
    header.addEventListener('course-search-ready', event => placeSearch(event.detail));
  }
  for (const trigger of document.querySelectorAll('[data-project-diagram]')) {
    const source = document.getElementById(trigger.dataset.projectDiagram);
    if (!source) continue;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'course-projection';
      dialog.setAttribute('aria-label', source.getAttribute('aria-label') || 'Projector View');
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Close Projector View';
      close.addEventListener('click', () => dialog.close());
      const copy = source.cloneNode(true);
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      dialog.append(close, copy);
      dialog.addEventListener('close', () => {dialog.remove();trigger.focus();});
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  const searchScript = document.createElement('script');
  searchScript.src = new URL('course-search.js?v=quick-ra0c2cfabe6d9',root).href;
  document.head.appendChild(searchScript);
  // The landing page has no resource tiles, lesson returns or reading navigation.
  if (!document.querySelector('.home-opening')) {
    const resourceScript = document.createElement('script');
    resourceScript.src = new URL('resource-navigation.js?v=shared-1218-r9260e09a9c97',root).href;
    document.head.appendChild(resourceScript);
  }
  const routes = {'index.html':'Home','units.html':'Units','unit1.html':'Units','unit2.html':'Units','lesson-2-2.html':'Current lesson','lesson-2-1.html':'Lesson'};
  const filename = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.preview-nav a').forEach(link => {
    if ((routes[filename] === 'Units' || /^(?:lesson-[1-5]-\d+|unit[1-5](?:-synthesis)?)\.html$/.test(filename)) && new URL(link.href,location.href).pathname.endsWith('/units.html')) link.setAttribute('aria-current','page');
  });
  try {
    const settings = await window.loadCourseSettings();
    const ticketOpen = typeof settings.exitQuestion === 'string' && settings.exitQuestion.trim().length > 0;
    // The account module and course settings can finish in either order.
    const account = nav?.querySelector('.school-progress, .student-account');
    let exit = null;
    if (ticketOpen && nav) {
      exit = document.createElement('a');
      exit.className = 'preview-exit';
      exit.href = new URL('exit-ticket.html',root).href;
      exit.dataset.ticketState = 'open';
      exit.textContent = 'Exit Ticket';
      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden','true');
      exit.appendChild(arrow);
      nav.insertBefore(exit, account);
    }
    if (!nav) return;
    const units = window.COURSE_DATA?.units || [];
    const openUnits = ['gov-1', 'gov-2', 'gov-3', 'gov-4', 'gov-5'].flatMap(id => {
      const unit = units.find(item => item.id === id);
      return unit && (id === settings.currentUnit || settings.unitUnlocks?.[id]) ? [unit] : [];
    });
    if (!openUnits.length) return;

    function unitLink(label, destination) {
      const link = document.createElement('a');
      link.href = new URL(destination, root).href;
      link.textContent = label;
      if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
      return link;
    }

    for (const unit of openUnits) {
      const unitNumber = unit.id.split('-').at(-1);
      const links = [unitLink(unit.number + ' Overview', 'unit' + unitNumber + '.html')];
      for (const [id, title] of unit.lessonTitles ?? []) {
        if (!unit.lessonResources?.[id]?.length) continue;
        links.push(unitLink(id + ' · ' + title, 'lesson-' + id.replace('.', '-') + '.html'));
      }
      if (unit.synthesis?.route) links.push(unitLink(unit.number + ' Synthesis', unit.synthesis.route));
      const dropdown = groupLinks(unit.number, links, null, 'Lesson');
      dropdown.classList.add('home-lesson-menu');
      nav.insertBefore(dropdown, exit || account);
    }
    header.querySelector('.preview-current')?.remove();
  } catch (_) { /* Static navigation remains available. */ }
})();
