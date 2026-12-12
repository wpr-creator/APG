(function(root){'use strict';
// A location has a doorway, a wide view and a conversation position.
const places={
 hall:{name:'Office corridor',action:'Office doors',x:50,y:60,zoom:1},
 mailroom:{name:'Public-service mailroom',action:'Postal counter',x:51,y:50,zoom:1.3},
 budget:{name:'Budget office',action:'Budget desk',x:35,y:57,zoom:1.3},
 legal:{name:'Legal counsel office',action:'Counsel’s desk',x:65,y:57,zoom:1.3},
 personnel:{name:'Personnel office',action:'Walk to the clerk’s desk',x:30,y:56,zoom:1.32},
 lab:{name:'Research laboratory',action:'Walk up to the research bench',x:67,y:57,zoom:1.3},
 publication:{name:'Rulemaking office',action:'Walk to the publication desk',x:36,y:56,zoom:1.3},
 public:{name:'Public-comment room',action:'Walk to the comment counter',x:72,y:48,zoom:1.34},
 company:{name:'Company office',action:'Move up to the product desk',x:62,y:57,zoom:1.3},
 hearing:{name:'Congressional hearing room',action:'Take the witness seat',x:52,y:67,zoom:1.3,seat:true},
 president:{name:'Executive office',action:'Walk to the department leader’s desk',x:51,y:58,zoom:1.3},
 inspection:{name:'Inspection room',action:'Step up to the inspection table',x:59,y:58,zoom:1.32},
 triangle:{name:'Policy meeting',action:'Join the three partners at the table',x:53,y:59,zoom:1.32,seat:true},
 meeting:{name:'Public policy meeting',action:'Take a seat at the conference table',x:50,y:61,zoom:1.3,seat:true},
 court:{name:'Federal courtroom',action:'Walk to the agency lawyer',x:49,y:61,zoom:1.3}
};
const focus={continuity:{x:47,y:54,action:'Walk over to the career researcher'},organization:{x:76,y:54,action:'Go to the directory clerk'},commission:{x:83,y:51,action:'Look at the other offices'},research:{x:39,y:58,action:'Join the researcher at the bench'},retest:{x:62,y:58,action:'Return to the research bench'},newNotice:{x:70,y:57,action:'Bring the new proposal to publication'},final:{x:44,y:55,action:'Move to the final-rule desk'},dates:{x:79,y:56,action:'Look at the company’s calendar'},hearingLimit:{x:72,y:50,action:'Turn toward the committee chair'},funding:{x:30,y:54,action:'Go to the budget clerk'},mission:{x:62,y:55,action:'Move closer to the department leader'},finding:{x:76,y:55,action:'Look at the inspector’s findings'},coalition:{x:29,y:55,action:'Turn toward the researcher'},influence:{x:73,y:56,action:'Hear from the interest-group representative'}};
function view(room){const v={...places[room.art],...focus[room.id],...room.view};v.action=v.action.replace(/^(Walk to |Walk up to |Walk over to |Walk to the |Go to |Go to the |Move up to |Move to |Move closer to |Turn toward |Hear from |Join |Take a seat at |Take |Step up to |Look at |Bring the new proposal to |Return to )/,'');v.action=v.action.charAt(0).toUpperCase()+v.action.slice(1);return v;}
function ready(s,room){return room.kind==='doors'||s.solved.includes(room.id)||(s.roomVisit?.id===room.id&&s.roomVisit.phase==='ready');}
function begin(s,room,previous){if(ready(s,room))return s;if(s.roomVisit?.id===room.id)return s;return {...s,roomVisit:{id:room.id,art:room.art,phase:!previous||previous.art===room.art?'approach':'door'}};}
function advance(s,room){if(s.roomVisit?.id!==room.id)return s;const phase=s.roomVisit.phase;if(phase==='ready')return s;return {...s,roomVisit:{...s.roomVisit,id:room.id,art:room.art,phase:phase==='door'?'approach':'ready'}};}
const api={places,view,ready,begin,advance};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRooms=api;
})(typeof window==='undefined'?globalThis:window);
