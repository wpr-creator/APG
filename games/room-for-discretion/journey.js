(function(root){'use strict';
const phases=Object.freeze({
 entry:{art:'hall',kind:'door',action:'Enter the bureaucracy',hint:'',next:'long'},
 long:{art:'hall-long',kind:'walk',action:'Find the FDA office',hint:'',next:'near'},
 near:{art:'hall-near',kind:'turn',action:'FDA office',hint:'',next:'office'},
 office:{art:'hall-near',kind:'door',action:'FDA office',hint:'',next:'inside'},
 inside:{art:'personnel',kind:'file',action:'Your assignment',hint:'',next:null}
});
function current(s){return s.index===0&&!s.solved.length?phases[s.arrival]||null:null;}
function begin(s){return {...s,arrival:'entry'};}
function advance(s){const p=current(s);if(!p)return s;const next={...s};if(p.next)next.arrival=p.next;else delete next.arrival;return next;}
const api={phases,current,begin,advance};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionJourney=api;
})(typeof window==='undefined'?globalThis:window);
