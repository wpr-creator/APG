(() => {
  'use strict';
  const root = new URL('./',document.currentScript.src);
  const nav = document.querySelector('.preview-nav');
  if (!nav || document.getElementById('course-search')) return;
  const button = document.createElement('button');
  button.className = 'course-search-button'; button.type = 'button';
  button.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg><span>SEARCH</span>';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-keyshortcuts','/');
  nav.insertBefore(button,nav.querySelector('.preview-exit'));
  nav.closest('.preview-header')?.dispatchEvent(new CustomEvent('course-search-ready', {detail:button}));
  const dialog = document.createElement('dialog'); dialog.id = 'course-search';
  dialog.setAttribute('aria-labelledby','course-search-title');
  dialog.innerHTML = `<div class="search-heading"><h2 id="course-search-title">Find your materials.</h2><button type="button" class="search-close" aria-label="Close search">Close <kbd>Esc</kbd></button></div><label for="course-search-input">Search lessons, materials, cases, documents, and terms</label><input id="course-search-input" type="search" autocomplete="off" placeholder="Try 2.2, Federalist, or federalism"><div class="search-filters" role="group" aria-label="Search category"><button type="button" data-search-type="All" aria-pressed="true">All</button><button type="button" data-search-type="Lesson" aria-pressed="false">Lessons</button><button type="button" data-search-type="Resource" aria-pressed="false">Materials</button><button type="button" data-search-type="Case" aria-pressed="false">Cases</button><button type="button" data-search-type="Document" aria-pressed="false">Documents</button><button type="button" data-search-type="Term" aria-pressed="false">Terms</button></div><p class="search-status" role="status" aria-live="polite"></p><div class="search-results"></div><p class="search-help">↑ ↓ Move through results · Enter to open · Esc to close</p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.search-results');
  const status = dialog.querySelector('.search-status');
  let index, settings, request, opener, active = -1;
  let category='All';
  let engineRequest;
  function loadEngine(){
    if(window.APG_SEARCH)return Promise.resolve();
    return engineRequest ||= new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('search-engine.js?v=syn-routes',root);script.onload=resolve;script.onerror=reject;document.head.append(script);}).catch(error=>{engineRequest=null;throw error;});
  }
  function highlight(element,text,terms){
    if(!terms.length){element.textContent=text;return;}
    const lower=text.toLowerCase();let position=0;
    while(position<text.length){let next=-1,word='';for(const term of terms){const found=lower.indexOf(term.toLowerCase(),position);if(found>=0&&(next<0||found<next)){next=found;word=term;}}
      if(next<0){element.append(document.createTextNode(text.slice(position)));break;}
      element.append(document.createTextNode(text.slice(position,next)));const mark=document.createElement('mark');mark.textContent=text.slice(next,next+word.length);element.append(mark);position=next+word.length;
    }
  }
  const recentKey = 'apg-recent-materials';
  function readRecent() {
    try { return JSON.parse(localStorage.getItem(recentKey) || '[]'); }
    catch { return []; }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-recent-resource], .primary-materials a[href], .search-results a[href]');
    if (!link?.href) return;
    const label = link.dataset.recentResource || link.querySelector('.material-title, strong')?.textContent || link.textContent;
    const item = {label:label.trim(), url:link.href};
    try { localStorage.setItem(recentKey, JSON.stringify([item,...readRecent().filter(row => row.url !== item.url)].slice(0,5))); } catch {}
  });
  let shortcuts = [];
  function renderSuggestions(label, items) {
    if (!items.length) return;
    const title = document.createElement('h3');
    title.textContent = label;
    results.append(title);
    for (const item of items) {
      let destination;
      try { destination = new URL(item.url, root); } catch { continue; }
      if (!['http:', 'https:'].includes(destination.protocol)) continue;
      const link = document.createElement('a');
      // Old browser history may still hold the former lesson URLs or labels.
      const legacy = destination.origin === root.origin &&
        destination.pathname.match(/\/lesson-([12])-6\.html$/);
      if (legacy) destination.pathname = new URL('unit'+legacy[1]+'-synthesis.html',root).pathname;
      link.href = destination.href;
      const name = document.createElement('strong');
      const unit = destination.pathname.match(/\/unit([12])-synthesis\.html$/)?.[1];
      const label = String(item.label || '')
        .replace(/\bLesson\s+([12])\.0?6\b/gi,'Unit $1 Synthesis')
        .replace(/^([12])\.0?6\b/,'Unit $1 Synthesis');
      const oldUnit = item.lesson?.match?.(/^([12])\.0?6$/)?.[1];
      const suffix = oldUnit ? 'Unit '+oldUnit+' Synthesis' :
        item.lesson === 'SYN' ? 'Unit '+settings.currentUnit.split('-').pop()+' Synthesis' :
        item.lesson ? 'Lesson '+item.lesson : '';
      name.textContent = unit ? 'Unit '+unit+' Synthesis' :
        suffix && !label.includes(suffix) ? label+' · '+suffix : label;
      link.append(name);
      results.append(link);
    }
  }
  function render() {
    results.replaceChildren(); active = -1;
    if (!index || !settings) return;
    if(!window.APG_SEARCH)return;
    const query=input.value.trim();
    if(!query&&category==='All'){status.textContent='';renderSuggestions(settings.currentLesson==='SYN'?'Current synthesis':'Current lesson',shortcuts);renderSuggestions('Recently opened',readRecent().filter(item=>!shortcuts.some(row=>row.url===item.url)));return;}
    const matches=window.APG_SEARCH.search(window.APG_SEARCH.availableEntries(index,settings),query,category);
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'search-more';
    more.textContent = 'Show more results';
    const approximate = matches.some(item=>item.approximate);
    function appendBatch() {
      more.remove();
      const start = results.childElementCount;
      for (const {entry,terms} of matches.slice(start,start+30)) {
        const link = document.createElement('a'); link.href = new URL(entry.url,root).href;
        const type = document.createElement('span'); type.className='search-type'; type.textContent=entry.type==='Resource' ? (/guided notes/i.test(entry.title)?'Guided Notes':/slides/i.test(entry.title)?'Slides':/concept practice/i.test(entry.title)?'Practice':'Material') : entry.type;
        const title=document.createElement('strong');highlight(title,entry.title,terms);
        const detail=document.createElement('span');detail.className='search-detail';highlight(detail,entry.detail,terms);
        if(new URL(link.href).origin!==location.origin){link.target='_blank';link.rel='noopener';}
        link.append(type,title,detail);results.append(link);
      }
      const shown = results.childElementCount;
      const count = shown < matches.length ? `Showing ${shown} of ${matches.length} results` : `${shown} result${shown===1?'':'s'}`;
      status.textContent = shown ? count + (approximate ? ' · includes close spelling matches' : '') : 'No matches. Try a shorter title or another concept.';
      if (shown < matches.length) results.append(more);
      if (start) results.children[start].focus();
    }
    more.addEventListener('click', appendBatch);
    appendBatch();
  }
  function loadShortcuts() {
    if (window.APG_LESSON_SHORTCUTS) return Promise.resolve();
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = new URL('lesson-shortcuts.js?v=20261127',root);
      script.onload = script.onerror = resolve;
      document.head.append(script);
    });
  }
  async function open() {
    if (dialog.open) return;
    opener=document.activeElement===document.body?button:document.activeElement;dialog.showModal();input.focus();
    settings=null;results.replaceChildren();status.textContent='Loading search…';
    try {
      request ||= fetch(new URL('search-index.json?v=unit2-synthesis-label',root),{cache:'no-store'}).then(response=>{if(!response.ok)throw Error();return response.json();});
      [index,settings]=await Promise.all([request,window.loadCourseSettings(),loadEngine(),loadShortcuts()]);shortcuts=await window.APG_LESSON_SHORTCUTS?.(settings) || [];render();
    } catch (_) {request=null;status.textContent='Search could not load. Close and reopen to retry, or use Units, Library, and Glossary in the navigation.';}
  }
  button.addEventListener('click',open);
  dialog.querySelector('.search-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>opener?.focus());
  input.addEventListener('input',render);
  dialog.querySelectorAll('[data-search-type]').forEach(filter=>filter.addEventListener('click',()=>{category=filter.dataset.searchType;dialog.querySelectorAll('[data-search-type]').forEach(item=>item.setAttribute('aria-pressed',String(item===filter)));render();}));
  dialog.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();dialog.close();return;}
    if (!['ArrowDown','ArrowUp','Enter'].includes(event.key))return;
    const links=[...results.querySelectorAll('a,button')];
    if(event.key==='Enter') {
      if(document.activeElement===input && links.length){event.preventDefault();links[0].click();} return;
    }
    if(!links.length)return;
    event.preventDefault(); const focused=links.indexOf(document.activeElement);
    active=event.key==='ArrowDown'?(focused+1)%links.length:focused<=0?links.length-1:focused-1;
    links[active].focus();
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || dialog.open)return;
    const target=event.target;
    if(target instanceof Element && target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]'))return;
    if(document.querySelector('dialog[open]'))return;
    event.preventDefault();open();
  });
})();
