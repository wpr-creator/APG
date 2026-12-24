/* Shared by the browser and search regression checks. */
(function (root) {
  'use strict';
  const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9.]+/g,' ').trim();
  function near(a,b) {
    if(a===b)return true;
    if(a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false;
    if(a.length===b.length){const differences=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])differences.push(i);return differences.length===1 || differences.length===2 && differences[1]===differences[0]+1 && a[differences[0]]===b[differences[1]] && a[differences[1]]===b[differences[0]];}
    if(a.length>b.length)[a,b]=[b,a];
    let i=0,j=0,skipped=false;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;}else{if(skipped)return false;skipped=true;j++;}}return true;
  }
  // Cache text only. Availability and destination overrides stay live.
  const prepared = new WeakMap();
  function prepare(entry) {
    let data=prepared.get(entry);
    if (!data || data.rawTitle!==entry.title || data.rawDetail!==entry.detail) {
      const title=normalize(entry.title);
      data={rawTitle:entry.title,rawDetail:entry.detail,title,all:title+' '+normalize(entry.detail),words:title.split(' ')};
      prepared.set(entry,data);
    }
    return data;
  }
  function search(entries,raw,type='All') {
    let query=normalize(raw),scope=null;
    if(/\bscotus\b/.test(query)){scope='Case';query=query.replace(/\bscotus\b/g,'').trim();}
    query=query.replace(/\bpotus\b/g,'president').replace(/\bbor\b/g,'bill of rights').replace(/\bfed(?:eralist)?\.?\s*(\d+)\b/g,'federalist $1');
    const tokens=query.split(' ').filter(Boolean);
    if(!tokens.length&&!scope&&type==='All')return [];
    return entries.filter(entry=>(type==='All'||entry.type===type)&&(!scope||entry.type===scope)).map(entry=>{
      const {title,all,words}=prepare(entry),terms=[];let approximate=false;
      for(const token of tokens){if(all.includes(token)){terms.push(token);continue;}const correction=words.find(word=>near(token,word));if(!correction)return null;terms.push(correction);approximate=true;}
      const rankedQuery=approximate?terms.join(' '):query;
      const score=(title===rankedQuery?100:title.startsWith(rankedQuery)&&rankedQuery?60:title.includes(rankedQuery)&&rankedQuery?40:10)-(approximate?8:0)+(((entry.type==='Lesson'&&/^\d\.\d$/.test(query))||(entry.type==='Page'&&/^unit [1-5] synthesis$/.test(query)))&&title.startsWith(query+' ')?20:0);
      return {entry,score,approximate,terms};
    }).filter(Boolean).sort((a,b)=>b.score-a.score||a.entry.title.localeCompare(b.entry.title));
  }
  // Resolve releases and teacher URL overrides when the search is opened.
  function availableEntries(entries,settings,now=Date.now()) {
    return entries.flatMap(entry=>{
      if(entry.type!=='Resource')return [entry];
      if(settings.currentUnit!==entry.unitId&&!settings.unitUnlocks?.[entry.unitId])return [];
      const scheduled=Date.parse(settings.assignmentUnlockAt?.[entry.resourceId]||'');
      if(entry.releaseControlled&&!settings.assignmentUnlocks?.[entry.resourceId]&&!(Number.isFinite(scheduled)&&scheduled<=now))return [];
      const url=settings.assignmentUrls?.[entry.resourceId]??entry.url;
      return url ? [url===entry.url ? entry : {...entry,url}] : [];
    });
  }
  root.APG_SEARCH={search,normalize,availableEntries};
  if(typeof module!=='undefined')module.exports=root.APG_SEARCH;
})(typeof window!=='undefined'?window:globalThis);
