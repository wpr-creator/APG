(() => {
  'use strict';
  const lessonNumber = document.body.dataset.lesson || '2.2';
  document.querySelectorAll('main a[href]').forEach(link => {
    const destination = new URL(link.href, location.href);
    if (!/(?:lesson-\d-\d|unit\d|units)\.html$/.test(destination.pathname) && destination.origin === location.origin && !link.getAttribute('href').startsWith('#') && !destination.pathname.endsWith('index.html')) {
      link.addEventListener('click', () => {
        try { const current = new URL(link.href, location.href); if (current.origin === location.origin) sessionStorage.setItem('apg-return-lesson', JSON.stringify({unit:document.body.dataset.unit || 'gov-2', lesson:lessonNumber === '2.1' ? 'unit2-concept-practice' : 'lesson-' + lessonNumber, destination:current.pathname})); } catch (_) {}
      });
    }
  });
})();
(async () => {
  try {
    if (document.readyState === 'loading') await new Promise(resolve => document.addEventListener('DOMContentLoaded',resolve,{once:true}));
    const settings = await window.loadCourseSettings();
    const lessonNumber = document.body.dataset.lesson || '2.2';
    const unitId = document.body.dataset.unit || 'gov-2';
    if (settings.currentUnit !== unitId && !settings.unitUnlocks?.[unitId]) { location.replace('units.html'); return; }
    const unit = window.COURSE_DATA.units.find(unit => unit.id === unitId);
    const resources = unitId === 'gov-1' ? unit.resources : unit.lessonResources[lessonNumber];
    document.querySelectorAll('[data-resource-id]').forEach(link => {
      const id = link.dataset.resourceId;
      const resource = resources.find(item => item.id === id);
      const url = settings.assignmentUrls?.[id] ?? resource?.url;
      const scheduled = Date.parse(settings.assignmentUnlockAt?.[id] || '');
      const unlocked = unitId === 'gov-1' ? Boolean(settings.assignmentUnlocks?.[id] || (Number.isFinite(scheduled) && scheduled <= Date.now())) : !(resource?.category === 'concept-practice' || id === 'u2-21-22-concept-practice') || settings.assignmentUnlocks?.[id] || (Number.isFinite(scheduled) && scheduled <= Date.now());
      if (url && unlocked) {
        const target = new URL(url, location.href);
        if (target.origin === location.origin && /\/(cases|docs)\//.test(target.pathname)) target.searchParams.set('lesson', lessonNumber);
        link.href = target.href;
      }
      else { link.removeAttribute('href');link.setAttribute('aria-disabled','true');const note=link.querySelector('p');if(note)note.textContent='Not open yet';const action=link.querySelector('.material-action');if(action){action.textContent='Not open yet';action.removeAttribute('aria-hidden');} }
    });
  } catch (_) { /* Supplied lesson links remain accessible. */ }
})();
