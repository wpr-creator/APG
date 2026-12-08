(function(root){'use strict';const C=typeof module!=='undefined'&&module.exports?require('./section-cards.js'):root.SectionCards;
function settle(old){let s=old,receipt=null,milestone=null;for(let i=0;i<8;i++){if(s.pendingRecap){const recap=s.pendingRecap;receipt=recap.text;milestone={title:recap.title,text:recap.text};s=recap.nextState;continue;}if(C.needsIntro(s)){s={...s,openSectionKey:C.key(s)};continue;}break;}return{state:s,receipt,milestone};}
function automatic(s,B){const puzzles=typeof module!=='undefined'&&module.exports?require('./office-puzzles.js'):root.OfficePuzzles;return !puzzles.playerFork(s)&& s.edition===2&&s.mode==='gate'&&!C.isCard(s)&&!['entrance','problem','congress','record','collection','end'].includes(s.story.node)&&!!B.progress(s)&&B.ready(s);}
const api={settle,automatic};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TaskFlow=api;
})(typeof window==='undefined'?globalThis:window);
