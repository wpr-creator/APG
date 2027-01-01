(() => {
  'use strict';
  const root = new URL('./',document.currentScript.src);
  const nav = document.querySelector('.preview-nav');
  if (!nav || document.getElementById('course-search')) return;
  const button = document.createElement('button');
  button.className = 'course-search-button'; button.type = 'button';
  button.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg><span>Search</span>';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-keyshortcuts','/');
  nav.insertBefore(button,nav.querySelector('.preview-exit'));
  nav.closest('.preview-header')?.dispatchEvent(new CustomEvent('course-search-ready', {detail:button}));
  const dialog = document.createElement('dialog'); dialog.id = 'course-search';
  dialog.setAttribute('aria-labelledby','course-search-title');
  dialog.innerHTML = `<div class="search-heading"><h2 id="course-search-title">Course Search</h2><button type="button" class="search-close" aria-label="Close Search">Close <kbd>Esc</kbd></button></div><input aria-labelledby="course-search-title" id="course-search-input" type="search" autocomplete="off" placeholder="Try 2.2, Federalist, or federalism"><div class="search-filters" role="group" aria-label="Search category"><button type="button" data-search-type="All" aria-pressed="true">All</button><button type="button" data-search-type="Lesson" aria-pressed="false">Lessons</button><button type="button" data-search-type="Resource" aria-pressed="false">Materials</button><button type="button" data-search-type="Case" aria-pressed="false">Cases</button><button type="button" data-search-type="Document" aria-pressed="false">Documents</button><button type="button" data-search-type="Term" aria-pressed="false">Terms</button></div><p class="search-status" role="status" aria-live="polite"></p><div class="search-results"></div><p class="search-help" hidden>↑ ↓ to move, Enter to open.</p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.search-results');
  const status = dialog.querySelector('.search-status');
  const help = dialog.querySelector('.search-help');
  let request, opener, revision = 0;
  let category='All';
  let engineRequest, shortcutRequest;
  function loadEngine(){
    if(window.APG_SEARCH)return Promise.resolve();
    return engineRequest ||= new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('search-engine.js?v=prepared-r45b4a7322b2b',root);script.onload=resolve;script.onerror=reject;document.head.append(script);}).catch(error=>{engineRequest=null;throw error;});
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
  async function currentLinks(config) {
    if (config.currentLesson === 'SYN') {
      const unit = window.COURSE_DATA?.units.find(item => item.id === config.currentUnit);
      if (!unit?.synthesis?.route) return [];
      return [{url:new URL(unit.synthesis.route,root).href,label:unit.synthesis.title,heading:unit.number+' Synthesis'}];
    }
    if (!config.currentLesson) return [];
    await loadShortcuts();
    return await window.APG_LESSON_SHORTCUTS?.(config) || [];
  }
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
      const unit = destination.pathname.match(/\/unit([1-5])-synthesis\.html$/)?.[1];
      const label = String(item.label || '')
        .replace(/\bLesson\s+([12])\.0?6\b/gi,'Unit $1 Synthesis')
        .replace(/^([12])\.0?6\b/,'Unit $1 Synthesis');
      // The heading already identifies the current lesson.
      name.textContent = !item.heading && unit ? 'Unit '+unit+' Synthesis' : label;
      // Keep the lesson number when this shortcut appears outside its group.
      if (item.lesson) link.dataset.recentResource = 'Lesson '+item.lesson+' '+label;
      link.append(name);
      results.append(link);
    }
  }
  // Only a query or a category needs the full index. Ignore obsolete async renders.
  async function render() {
    if (!dialog.open) return;
    const ticket = ++revision;
    const current = () => dialog.open && ticket === revision;
    const query = input.value.trim();
    const suggestions = !query && category === 'All';
    results.replaceChildren();
    help.hidden = true;
    status.textContent = 'Loading search…';
    let entries;
    try {
      const settings = window.loadCourseSettings();
      if (suggestions) {
        const config = await settings;
        if (!current()) return;
        const shortcuts = await currentLinks(config).catch(() => []);
        if (!current()) return;
        status.textContent = '';
        const title = shortcuts[0]?.heading || 'Current lesson ' + config.currentLesson;
        renderSuggestions(title,shortcuts);
        renderSuggestions('Recently opened',readRecent().filter(item=>!shortcuts.some(row=>row.url===item.url)));
        help.hidden = !results.querySelector('a');
        return;
      }
      request ||= fetch(new URL('search-index.json?v=rdcae10ac1a9a',root),{cache:'no-store'})
        .then(response=>{if(!response.ok)throw Error();return response.json();})
        .catch(error=>{request=null;throw error;});
      const [catalog,config] = await Promise.all([request,settings,loadEngine()]);
      if (!current()) return;
      entries = window.APG_SEARCH.availableEntries(catalog,config);
    } catch {
      if (!current()) return;
      status.textContent = 'Search couldn’t load.';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'search-more';
      retry.textContent = 'Retry Search';
      retry.addEventListener('click', () => {
        input.focus();
        render();
      }, {once:true});
      results.append(retry);
      return;
    }
    const matches=window.APG_SEARCH.search(entries,query,category);
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'search-more';
    more.textContent = 'Show More Results';
    const approximate = matches.some(item=>item.approximate);
    function appendBatch() {
      more.remove();
      const start = results.childElementCount;
      for (const {entry,terms} of matches.slice(start,start+30)) {
        const link = document.createElement('a'); link.href = new URL(entry.url,root).href;
        if (link.origin!==location.origin) {link.target='_blank';link.rel='noopener';}
        if (category==='All') {
          const type=document.createElement('span');
          type.className='search-type';
          type.textContent=entry.type==='Resource' ? 'Material' : entry.type;
          link.append(type);
        }
        const title=document.createElement('strong');
        highlight(title,entry.title,terms);
        link.append(title);
        if (entry.detail && !(category==='Case' && entry.detail==='Supreme Court case guide')) {
          const detail=document.createElement('span');
          detail.className='search-detail';
          highlight(detail,entry.detail,terms);
          link.append(detail);
        }
        results.append(link);
      }
      const shown = results.childElementCount;
      help.hidden = !shown;
      const count = shown < matches.length ? `Showing ${shown} of ${matches.length} results` : `${shown} result${shown===1?'':'s'}`;
      status.textContent = shown ? count + (approximate ? ' including close spelling matches' : '') : 'No matches. Try a shorter title or another concept.';
      if (shown < matches.length) results.append(more);
      if (start) results.children[start].focus();
    }
    more.addEventListener('click', appendBatch);
    appendBatch();
  }
  function loadShortcuts() {
    if (window.APG_LESSON_SHORTCUTS) return Promise.resolve();
    return shortcutRequest ||= new Promise(resolve => {
      const script = document.createElement('script');
      script.src = new URL('lesson-shortcuts.js?v=rd57007ca589b',root);
      script.onload = resolve;
      script.onerror = () => {shortcutRequest=null;resolve();};
      document.head.append(script);
    });
  }
  function open() {
    if (dialog.open) return;
    opener=document.activeElement===document.body?button:document.activeElement;dialog.showModal();input.focus();
    render();
  }
  button.addEventListener('click',open);
  function close() {
    revision++;
    dialog.close();
    opener?.focus();
  }
  dialog.querySelector('.search-close').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  input.addEventListener('input',render);
  dialog.querySelectorAll('[data-search-type]').forEach(filter=>filter.addEventListener('click',()=>{if(category===filter.dataset.searchType)return;category=filter.dataset.searchType;dialog.querySelectorAll('[data-search-type]').forEach(item=>item.setAttribute('aria-pressed',String(item===filter)));render();}));
  dialog.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();close();return;}
    if (!['ArrowDown','ArrowUp','Enter'].includes(event.key))return;
    const links=[...results.querySelectorAll('a,button')];
    if(event.key==='Enter') {
      if(document.activeElement===input && links.length){event.preventDefault();links[0].click();} return;
    }
    if(!links.length)return;
    event.preventDefault(); const focused=links.indexOf(document.activeElement);
    const active=event.key==='ArrowDown'?(focused+1)%links.length:focused<=0?links.length-1:focused-1;
    links[active].focus();
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || dialog.open)return;
    const target=event.target;
    if(target instanceof Element && target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]'))return;
    if(document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([hidden])'))return;
    event.preventDefault();open();
  });
})();
