(function(root){'use strict';
// Keep successive tasks in the same room while reframing for different speakers.
const places={
 hall:{name:'Office corridor',x:50,y:60,zoom:1},
 mailroom:{name:'Public-service mailroom',x:51,y:50,zoom:1.3},
 budget:{name:'Budget office',x:35,y:57,zoom:1.3},
 legal:{name:'Legal counsel office',x:65,y:57,zoom:1.3},
 personnel:{name:'Personnel office',x:30,y:56,zoom:1.32},
 lab:{name:'Research laboratory',x:67,y:57,zoom:1.3},
 publication:{name:'Rulemaking office',x:36,y:56,zoom:1.3},
 public:{name:'Public-comment room',x:72,y:48,zoom:1.34},
 company:{name:'Company office',x:62,y:57,zoom:1.3},
 hearing:{name:'Congressional hearing room',x:52,y:67,zoom:1.3},
 president:{name:'Executive office',x:51,y:58,zoom:1.3},
 inspection:{name:'Inspection room',x:59,y:58,zoom:1.32},
 triangle:{name:'Policy meeting',x:53,y:59,zoom:1.32},
 meeting:{name:'Public policy meeting',x:50,y:61,zoom:1.3},
 court:{name:'Federal courtroom',x:49,y:61,zoom:1.3}
};
const focus={continuity:{x:47,y:54},organization:{x:76,y:54},commission:{x:83,y:51},research:{x:39,y:58},retest:{x:62,y:58},newNotice:{x:70,y:57},final:{x:44,y:55},dates:{x:79,y:56},hearingLimit:{x:72,y:50},funding:{x:30,y:54},mission:{x:62,y:55},finding:{x:76,y:55},coalition:{x:29,y:55},influence:{x:73,y:56}};
function view(room){return {...places[room.art],...focus[room.id],...room.view};}
const api={places,view};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRooms=api;
})(typeof window==='undefined'?globalThis:window);
