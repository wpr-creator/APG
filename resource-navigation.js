/* Location cues and resource destinations; no student state is stored. */
(() => {
  'use strict';
  const root = new URL('./',document.currentScript.src);
  const filename = location.pathname.split('/').pop() || 'index.html';
  if((/^unit[3-5]\.html$/.test(filename)&&!document.body.hasAttribute('data-unit-overview'))||/^unit[12]-reference\.html$/.test(filename)||['agenda.html','extensions.html','presidential-library.html','presidential-yearbook.html'].includes(filename)) document.body.classList.add('course-reference-page');
  const main = document.querySelector('main,.doc-page');
  const lessonMatch = filename.match(/^lesson-([12])-(\d)\.html$/);
  const reader = document.body.hasAttribute('data-library-reader');
  if(reader){const source=document.createElement('p');source.className='reader-print-source';source.textContent='Mr. Rogers · AP Government & Politics · '+new URL(location.pathname,location.origin).href;main.append(source);}

  if(reader && !main.querySelector('.document-contents,.case-reader-nav,.reader-nav,.route')){
    const headings=[...main.querySelectorAll('h2[id],section[id]>h2,section[id]>h3,.doc-section[id]>h2,section.amendment>h3')].filter(h=>!/(?:source|context|before you read)/i.test(h.textContent));
    if(headings.length>=3){const contents=document.createElement('nav');contents.className='document-contents';contents.setAttribute('aria-label','On this page');
      headings.slice(0,12).forEach((h,number)=>{let id=h.id||h.parentElement.id;if(!id){id='reader-section-'+(number+1);while(document.getElementById(id))id+='-reading';h.id=id;}const link=document.createElement('a');link.href='#'+id;link.textContent=h.parentElement.querySelector('.amendment-number')?.textContent.trim()||h.textContent.trim();contents.append(link);});
      const hero=main.querySelector('.doc-hero,.page-hero,.document-hero,.reader-hero,.case-hero');if(hero)hero.after(contents);
    }
  }
  async function addLessonReturns() {
    if (reader && main.querySelector('.course-breadcrumb')) return;
    let lessons = document.body.dataset.resourceLessons?.split(' ') ?? [];
    if (filename === 'reflecting-pool.html' || filename === 'harrison-briefing.html') {
      const params = new URLSearchParams(location.search);
      const assigned = params.get('lesson') || params.get('practice');
      if (!assigned) return;
      try {
        const response = await fetch(new URL('pool-lessons.json', root));
        const catalog = await response.json();
        lessons = catalog.filter(entry => entry.id === assigned || entry.practice === assigned)
          .map(entry => entry.id);
      } catch (_) { return; }
    }
    const referrer = document.referrer ? new URL(document.referrer) : null;
    const links = lessons.flatMap(lesson => {
      if (!/^[012]\.[1-6]$/.test(lesson) || lesson === '2.5' || lesson === '2.6') return [];
      const href = lesson.startsWith('0.')
        ? new URL('index.html#gov-0', root)
        : new URL('lesson-' + lesson.replace('.', '-') + '.html', root);
      const link = document.createElement('a');
      link.href = href;
      link.textContent = lesson.startsWith('0.') ? 'Unit 0 · First Bell' : 'Lesson ' + lesson;
      return [link];
    });
    if (!links.length) return;
    const match = links.find(link => referrer?.origin === link.origin && referrer.pathname === link.pathname);
    const returns = document.createElement('nav');
    returns.className = 'resource-lesson-return';
    returns.setAttribute('aria-label', 'Back to lesson');
    const arrow = document.createElement('span');
    arrow.textContent = '←';
    arrow.setAttribute('aria-hidden', 'true');
    returns.append(arrow, ...(match ? [match] : links));
    document.querySelector('.preview-header')?.after(returns);
  }
  addLessonReturns();
  if (!main) return;

  if ((lessonMatch || reader || filename === 'units.html') && !main.querySelector('.course-breadcrumb')) {
    const breadcrumb=document.createElement('nav');breadcrumb.className='course-breadcrumb';breadcrumb.setAttribute('aria-label','Breadcrumb');
    const list=document.createElement('ol');
    const add=(label,path)=>{const li=document.createElement('li');if(path){const a=document.createElement('a');a.href=new URL(path,root).href;a.textContent=label;li.append(a);}else{const span=document.createElement('span');span.textContent=label;span.setAttribute('aria-current','page');li.append(span);}list.append(li);};
    add('Course','index.html');
    if (lessonMatch) {
      add('Units', 'units.html');
      const unit = lessonMatch[1];
      add('Unit ' + unit, 'unit' + unit + '.html' + (unit === '2' ? '?overview=1' : ''));
      add(lessonMatch[2] === '6' ? (unit === '2' ? 'Unit 2 Synthesis' : 'Synthesis') : 'Lesson ' + unit + '.' + lessonMatch[2]);
    }
    else if(reader){add('Library','course-tools.html#foundations');const title=main.querySelector('h1');add(title?.textContent.trim()||'Reading');}
    else add('Units');
    breadcrumb.append(list);main.prepend(breadcrumb);
  }
  if (lessonMatch) {
    const primary = main.querySelector('.primary-materials');
    if (primary) primary.id ||= 'lesson-materials';
  }
  const selector='body[data-lesson] .material,body[data-lesson] .activity-links>a,body[data-lesson] .case-links>a';
  function decorate(link){
    let meta=link.querySelector('.resource-destination');
    const disabled=link.getAttribute('aria-disabled')==='true'||!link.hasAttribute('href');
    if(disabled){
      if(!meta){
        meta=document.createElement('span');
        meta.className='resource-destination';
        meta.textContent='Not open yet';
        const action=link.querySelector('.material-action');
        if(action)action.before(meta);else link.append(meta);
      }
    }else{
      meta?.remove();
      if(new URL(link.href,location.href).origin!==location.origin){
        link.target='_blank';
        link.rel='noopener';
      }else if(link.hasAttribute('target')){
        link.removeAttribute('target');
      }
    }
    link.classList.toggle('resource-unavailable',disabled);
  }
  main.querySelectorAll(selector).forEach(decorate);
  new MutationObserver(records=>{
    const links=new Set();
    records.forEach(record=>{
      if(record.type==='attributes'&&record.target.matches(selector))links.add(record.target);
      if(record.type==='childList')record.addedNodes.forEach(node=>{if(node instanceof Element){if(node.matches(selector))links.add(node);node.querySelectorAll(selector).forEach(link=>links.add(link));}});
    });links.forEach(decorate);
  }).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['href','aria-disabled']});
})();
