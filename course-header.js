(async () => {
  'use strict';
  const root = new URL('./', document.currentScript.src);
  let header = document.querySelector('.preview-header');
  if (!header) {
    document.querySelectorAll('body > header, body > nav, body > .course-header').forEach(element => {
      if (element.matches('nav, .site-header, .course-header, .course-shell, .page-header') || element.querySelector('.header-brand, .header-inner')) element.classList.add('course-header-replaced');
    });
    header = document.createElement('header');
    header.className = 'preview-header';
    header.innerHTML = `<div class="preview-header-inner"><a class="preview-brand" href="${new URL('index.html',root)}"><img src="${new URL('assets/capitol-mark.svg',root)}" width="38" height="38" alt=""><span><strong>Mr. Rogers</strong><small>AP Government &amp; Politics</small></span></a><a class="preview-current" hidden><small>CURRENT LESSON</small><span></span></a><nav class="preview-nav" aria-label="Course navigation"><a href="${new URL('units.html',root)}">UNITS</a><a href="${new URL('index.html#foundations',root)}">LIBRARY</a><a href="${new URL('index.html#words',root)}">GLOSSARY</a><a href="${new URL('review.html',root)}">REVIEW</a><a href="${new URL('rotunda.html',root)}">ROTUNDA</a><a class="preview-exit" href="${new URL('exit-ticket.html',root)}">EXIT TICKET <span aria-hidden="true">↗</span></a></nav></div>`;
    document.body.prepend(header);
    const skip = document.querySelector('.skip-link, .skip');
    if (skip) document.body.prepend(skip);
  }
  const nav = header.querySelector?.('.preview-nav');
  const review = nav?.querySelector(':scope > a[href*="review.html"], :scope > a[href*="reflecting-pool.html"]');
  if (review) review.href = new URL('review.html',root).href;
  const menuIcons = {
    Resources: 'M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v14',
    Review: 'M20 11v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11M8 11l4 4 9-9',
    Lesson: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7'
  };
  function groupLinks(title, links, first = links[0], iconKey = title) {
    const disclosure = document.createElement('details');
    disclosure.className = 'course-nav-dropdown';
    const summary = document.createElement('summary');
    if (Object.hasOwn(menuIcons, iconKey)) {
      const ns = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(ns, 'svg');
      const path = document.createElementNS(ns, 'path');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      icon.classList.add('course-nav-icon');
      path.setAttribute('d', menuIcons[iconKey]);
      icon.append(path);
      summary.append(icon);
    }
    summary.append(title);
    const options = document.createElement('div');
    options.className = 'course-nav-options';
    disclosure.append(summary, options);
    first.replaceWith(disclosure);
    options.append(...links);
    document.addEventListener('click', event => {
      if (!disclosure.contains(event.target)) disclosure.open = false;
    });
    disclosure.addEventListener('keydown', event => {
      if (event.key === 'Escape' && disclosure.open) {
        disclosure.open = false;
        summary.focus();
      }
    });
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
    const choices = [['Rotunda', 'rotunda.html'], ['Recall', 'harrison-briefing.html'], ['Concept Practice', 'reflecting-pool.html']].map(([label, file]) => {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = new URL(file, root).href;
      return link;
    });
    groupLinks('Review', choices, review);
    standalone?.remove();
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
    const mobile = matchMedia('(max-width:650px)');
    const placeSearch = button => {
      const place = () => mobile.matches ? menu.before(button) : nav.insertBefore(button, nav.querySelector('.home-lesson-menu, .preview-exit'));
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
      dialog.setAttribute('aria-label', source.getAttribute('aria-label') || 'Projector view');
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Close projector view';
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
  searchScript.src = new URL('course-search.js?v=20261127-class',root).href;
  document.head.appendChild(searchScript);
  const resourceScript = document.createElement('script');
  resourceScript.src = new URL('resource-navigation.js?v=unit-menu',root).href;
  document.head.appendChild(resourceScript);
  header.querySelectorAll('.preview-exit').forEach(link => {
    link.href = new URL('exit-ticket.html',root).href;
    link.dataset.ticketState = 'unknown';
    link.textContent = 'EXIT TICKET';
  });
  const routes = {'index.html':'Home','units.html':'Units','unit1.html':'Units','unit2.html':'Units','lesson-2-2.html':'Current lesson','lesson-2-1.html':'Lesson'};
  const filename = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.preview-nav a').forEach(link => {
    if ((routes[filename] === 'Units' || /^lesson-[12]-\d\.html$/.test(filename)) && new URL(link.href,location.href).pathname.endsWith('/units.html')) link.setAttribute('aria-current','page');
  });
  try {
    if (document.readyState === 'loading') await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
    const response = await fetch(new URL('site-content.json',root), {cache:'no-store'});
    if (!response.ok) return;
    const settings = await response.json();
    const ticketOpen = typeof settings.exitQuestion === 'string' && settings.exitQuestion.trim().length > 0;
    header.querySelectorAll('.preview-exit').forEach(link => {
      link.dataset.ticketState = ticketOpen ? 'open' : 'closed';
      link.textContent = ticketOpen ? 'EXIT TICKET' : 'EXIT TICKET CLOSED';
      link.setAttribute('aria-label', ticketOpen ? 'Exit ticket: open' : 'Exit ticket: closed');
      if (ticketOpen) {
        const arrow = document.createElement('span');
        arrow.textContent = '→'; arrow.setAttribute('aria-hidden','true');
        link.appendChild(arrow);
      }
    });
    let unit = window.COURSE_DATA?.units.find(item => item.id === settings.currentUnit);
    let lesson = unit?.lessonTitles?.find(item => item[0] === settings.currentLesson);
    const currentLesson = lesson;
    const currentUnit = unit;
    let contextDestination = null;
    let contextLabel = 'CURRENT LESSON';
    try {
      const saved = JSON.parse(sessionStorage.getItem('apg-return-lesson') || 'null');
      if (saved?.destination === location.pathname && /^gov-[0-5]$/.test(saved.unit)) {
        const sourceUnit = window.COURSE_DATA?.units.find(item => item.id === saved.unit);
        const number = saved.unit === 'gov-1' && /^lesson-u1-10[1-5]-/.test(saved.lesson) ? '1.' + saved.lesson.match(/^lesson-u1-10([1-5])-/)[1] : saved.lesson === 'unit2-concept-practice' ? '2.1' : saved.lesson?.replace(/^lesson-/, '');
        const sourceLesson = sourceUnit?.lessonTitles?.find(item => item[0] === number);
        const sourceResource = sourceUnit?.resources?.find(item => 'lesson-' + item.id === saved.lesson);
        if (sourceLesson || sourceResource) {
          unit = sourceUnit; lesson = sourceLesson || [saved.lesson,sourceResource.lesson];
          contextLabel = 'BACK TO LESSON';
          contextDestination = sourceUnit.id === 'gov-1' && sourceLesson ? 'lesson-' + sourceLesson[0].replace('.', '-') + '.html' : sourceLesson?.[0] === '2.1' ? 'lesson-2-1.html' : sourceLesson?.[0] === '2.2' ? 'lesson-2-2.html' : sourceLesson?.[0] === '2.3' ? 'lesson-2-3.html' : sourceLesson?.[0] === '2.4' ? 'lesson-2-4.html' : 'index.html?lesson=' + encodeURIComponent(saved.lesson) + '#' + saved.unit;
        }
      }
    } catch (_) {}
    const current = document.querySelector('.preview-current');
    if (!current) return;
    const exit = nav?.querySelector('.preview-exit');
    const pageUnit = filename.match(/^(?:unit([12])|lesson-([12])-\d)\.html$/);
    if (pageUnit && exit) {
      const number = pageUnit[1] || pageUnit[2];
      const page = window.COURSE_DATA?.units.find(item => item.id === 'gov-' + number);
      if (page) {
        const overview = document.createElement('a');
        overview.href = new URL('unit' + number + '.html', root).href;
        overview.textContent = 'Unit ' + number + ' overview';
        const links = [overview];
        for (const [id, title] of page.lessonTitles) {
          if (!page.lessonResources?.[id]?.length) continue;
          const link = document.createElement('a');
          link.href = new URL('lesson-' + id.replace('.', '-') + '.html', root).href;
          link.textContent = id + ' · ' + title;
          links.push(link);
        }
        for (const link of links) {
          if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page');
        }
        const dropdown = groupLinks('Unit ' + number, links, current, 'Lesson');
        dropdown.classList.add('home-lesson-menu');
        exit.before(dropdown);
        return;
      }
    }
    if (!lesson) { current.hidden = true; return; }
    current.querySelector('small').textContent = contextLabel;
    const destination = contextDestination || (unit.id === 'gov-1' ? 'lesson-' + lesson[0].replace('.', '-') + '.html' : lesson[0] === '2.2' ? 'lesson-2-2.html' : lesson[0] === '2.1' ? 'lesson-2-1.html' : lesson[0] === '2.3' ? 'lesson-2-3.html' : lesson[0] === '2.4' ? 'lesson-2-4.html' : 'course-tools.html?lesson=' + encodeURIComponent('lesson-' + lesson[0]) + '#' + unit.id);
    current.href = new URL(destination,root).href;
    current.hidden = false;
    const title = current.querySelector('span'); title.textContent = (lesson[0].startsWith('lesson-') ? lesson[1] : lesson[0] + ' · ' + lesson[1]);const arrow=document.createElement('span');arrow.textContent=contextLabel === 'BACK TO LESSON' ? '←' : '→';arrow.setAttribute('aria-hidden','true');title.appendChild(arrow);
    if (filename === 'lesson-' + lesson[0].replace('.', '-') + '.html') current.setAttribute('aria-current','page');
    if (currentLesson && exit) {
      const number = currentLesson[0];
      const currentPage = /^1\.[1-5]$|^2\.[1-4]$/.test(number)
        ? 'lesson-' + number.replace('.', '-') + '.html'
        : 'course-tools.html?lesson=' + encodeURIComponent('lesson-' + number) + '#' + currentUnit.id;
      const lessonLink = document.createElement('a');
      lessonLink.href = new URL(currentPage, root).href;
      lessonLink.textContent = currentLesson[1];
      if (lessonLink.pathname === location.pathname) lessonLink.setAttribute('aria-current', 'page');
      const dropdown = groupLinks('Lesson ' + number, [lessonLink], current, 'Lesson');
      dropdown.classList.add('home-lesson-menu');
      exit.before(dropdown);
      if (contextDestination && current.href !== lessonLink.href) {
        const back = document.createElement('a');
        back.href = current.href;
        back.textContent = 'Back to ' + lesson[1];
        lessonLink.after(back);
      }
      if (!window.APG_LESSON_SHORTCUTS) {
        await new Promise(resolve => {
          const script = document.createElement('script');
          script.src = new URL('lesson-shortcuts.js?v=current-lesson', root).href;
          script.onload = script.onerror = resolve;
          document.head.append(script);
        });
      }
      if (window.APG_LESSON_SHORTCUTS) {
        const materials = await window.APG_LESSON_SHORTCUTS(settings);
        const labels = {'Guided Notes':'Notes', 'Slides':'Slides', 'Concept Practice':'Practice', 'Recall':'Recall'};
        for (const material of materials) {
          const link = document.createElement('a');
          link.href = material.url;
          link.textContent = labels[material.label];
          link.setAttribute('aria-label', material.label + ' for Lesson ' + material.lesson);
          link.dataset.recentResource = material.label + ' · Lesson ' + material.lesson;
          lessonLink.parentElement.append(link);
        }
      }
    }
  } catch (_) { /* Static navigation remains available. */ }
})();
