(function(root){'use strict';
const phases=Object.freeze({
 entry:{art:'hall',kind:'door',action:'Turn the FDA entrance doorknob',hint:'Gold marks things you can use.',next:'long'},
 long:{art:'hall-long',kind:'walk',action:'Walk down the hallway',hint:'Follow the gold path.',next:'near'},
 near:{art:'hall-near',kind:'turn',action:'Turn toward the FDA office',hint:'The FDA office is on your right.',next:'office'},
 office:{art:'hall-near',kind:'door',action:'Open the FDA office door',hint:'Turn the gold doorknob.',next:'inside'},
 inside:{art:'personnel',kind:'file',action:'Pick up your FDA assignment',hint:'The gold file is yours.',next:null}
});
function current(s){return s.index===0&&!s.solved.length?phases[s.arrival]||null:null;}
function begin(s){return {...s,arrival:'entry'};}
function advance(s){const p=current(s);if(!p)return s;const next={...s};if(p.next)next.arrival=p.next;else delete next.arrival;return next;}
const api={phases,current,begin,advance};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionJourney=api;
})(typeof window==='undefined'?globalThis:window);
