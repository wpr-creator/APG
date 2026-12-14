(async () => {
  'use strict';
  try {
    const response = await fetch('site-content.json', {cache:'no-store'});
    if (!response.ok) return;
    const settings = await response.json();
    const unitId = document.body.dataset.unit || 'gov-2';
    if (settings.currentUnit !== unitId && !settings.unitUnlocks?.[unitId]) { location.replace('units.html'); return; }
    if (unitId === 'gov-1') {
      if (['concepts','documents','amendments','examguide','frq'].includes(location.hash.slice(1))) { location.replace('unit1-reference.html' + location.hash); return; }
    }
    const unit = window.COURSE_DATA.units.find(item => item.id === unitId);
    const current = document.getElementById('unit-current-lesson');
    const active = settings.currentUnit === unitId &&
      unit.lessonTitles?.find(([number]) => number === settings.currentLesson);
    if (current && active && unit.lessonResources?.[active[0]]?.length) {
      const [number, title] = active;
      const link = current.querySelector('#unit-current-link');
      link.href = 'lesson-' + number.replace('.', '-') + '.html';
      link.textContent = (number.endsWith('.6') ? unit.number + ' Synthesis' : number) + ' · ' + title;
      if (number === '2.6') {
        current.querySelector('.label').textContent = 'Current focus';
        current.querySelector('nav').setAttribute('aria-label','Unit 2 Synthesis materials');
      }
      current.hidden = false;
      if (window.APG_RENDER_LESSON_SHORTCUTS) {
        void window.APG_RENDER_LESSON_SHORTCUTS(current, settings);
      }
    }
    document.querySelectorAll('[data-resource-id]').forEach(link => {
      const id = link.dataset.resourceId;
      const resource = unit.resources.find(item => item.id === id);
      const scheduled = Date.parse(settings.assignmentUnlockAt?.[id] || '');
      const unlocked = settings.assignmentUnlocks?.[id] || (Number.isFinite(scheduled) && scheduled <= Date.now());
      const url = settings.assignmentUrls?.[id] ?? resource?.url;
      if (url && unlocked) {
        link.href = url;
        link.removeAttribute('aria-disabled');
        if (id === 'u1-synthesis-slides') {
          const action = document.createElement('span');
          action.className = 'material-action';
          action.textContent = 'Open ↗';
          link.append(action);
        }
      }
      else { link.removeAttribute('href');link.setAttribute('aria-disabled','true'); }
    });
    const index = document.querySelector('.lesson-index');
    if (!index) return;
    const synthesis = index.querySelector('[data-unit-synthesis]');
    index.querySelectorAll('.lesson-row:not([data-unit-synthesis]),.upcoming').forEach(item => item.remove());
    const upcoming = [];
    const orderedLessons = unitId === 'gov-2' ? unit.lessonTitles : [...unit.lessonTitles].sort(([a],[b]) => Number(settings.currentUnit === unitId && b === settings.currentLesson) - Number(settings.currentUnit === unitId && a === settings.currentLesson));
    orderedLessons.forEach(([number,title]) => {
      if (number === synthesis?.dataset.unitSynthesis) return;
      const resources = unit.lessonResources?.[number] || [];
      if (!resources.length) { upcoming.push([number,title]); return; }
      const link = document.createElement('a');
      link.className = 'lesson-row' + (settings.currentUnit === unitId && settings.currentLesson === number ? ' available' : '');
      link.href = 'lesson-' + number.replace('.', '-') + '.html';
      const label = document.createElement('span'); label.className='lesson-no'; label.textContent=number;
      const copy = document.createElement('div'); const heading=document.createElement('h3');heading.textContent=title;
      const count=document.createElement('p');
      const labels=[];
      if(resources.some(r=>/notes|handout/i.test(r.title)))labels.push('Notes');
      if(resources.some(r=>/slides/i.test(r.title)))labels.push('Slides');
      if(resources.some(r=>/docs\/|cases\//.test(r.url||'')))labels.push('Readings');
      if(resources.some(r=>/practice|frq/i.test(r.title)))labels.push('Practice');
      count.textContent=labels.join(' · ') || 'Lesson materials';copy.append(heading,count);
      if(settings.currentUnit===unitId && settings.currentLesson===number){const badge=document.createElement('span');badge.className='lesson-current-badge';badge.textContent='CURRENT LESSON';copy.prepend(badge);}
      const action=document.createElement('span');action.className='open-label';action.textContent='OPEN LESSON →';copy.appendChild(action);
      const arrow=document.createElement('span');arrow.className='lesson-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';link.append(label,copy,arrow);index.appendChild(link);
    });
    if (synthesis) index.appendChild(synthesis);
    if (upcoming.length && unitId !== 'gov-2') {
      const details=document.createElement('details');details.className='upcoming';const summary=document.createElement('summary');summary.textContent='Coming later in '+unit.number+' · '+upcoming.length+' lessons';details.appendChild(summary);
      const list=document.createElement('ol');upcoming.forEach(([number,title])=>{const item=document.createElement('li');const label=document.createElement('span');label.textContent=number;item.append(label,document.createTextNode(title));list.appendChild(item);});details.appendChild(list);index.appendChild(details);
    }
  } catch (_) { /* The static lesson list remains usable. */ }
})();
