(function(root){'use strict';const C=typeof module!=='undefined'&&module.exports?require('./section-cards.js'):root.SectionCards;
function settle(old){let s=old,receipt=null;for(let i=0;i<8;i++){if(s.pendingRecap){receipt=s.pendingRecap.text;s=s.pendingRecap.nextState;continue;}if(C.needsIntro(s)){s={...s,openSectionKey:C.key(s)};continue;}break;}return{state:s,receipt};}
function automatic(s,B){return s.edition===2&&s.mode==='gate'&&!C.isCard(s)&&!['entrance','problem','congress','record','collection','end'].includes(s.story.node)&&!!B.progress(s)&&B.ready(s);}
const api={settle,automatic};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TaskFlow=api;
})(typeof window==='undefined'?globalThis:window);
