(function(root){'use strict';
const model=typeof module!=='undefined'?require('./process.js'):root.DiscretionProcess;
const startOf=stage=>model.rooms.findIndex(room=>room.stage===stage);
const stops=model.stages.map((term,i)=>({label:(i+1)+'. '+model.stageActions[i],term,start:startOf(i)}));
stops.push({label:'Who guides and checks?',start:startOf(model.stages.length)},{label:'Notebook',start:model.rooms.length});
function markers(s){
 const current=stops.findLastIndex(stop=>s.index>=stop.start);
 return stops.map((stop,i)=>{
  const done=i<current||s.complete;
  return {...stop,label:done&&stop.term?(i+1)+'. '+stop.term:stop.label,state:done?'done':i===current?'current':'ahead'};
 });
}
function position(s,fraction=0){if(s.complete)return 100;let i=0;for(let j=0;j<stops.length;j++)if(s.index>=stops[j].start)i=j;if(i===stops.length-1)return 100;const end=stops[i+1].start,base=stops[i].start,within=Math.max(0,Math.min(1,(s.index+Math.max(0,Math.min(1,fraction))-base)/(end-base)));return (i+within)/(stops.length-1)*100;}
function pinPercent(s,fraction=0){
 return (50+position(s,fraction)*(stops.length-1))/stops.length;
}
const api={stops,markers,position,pinPercent};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRoute=api;
})(typeof window==='undefined'?globalThis:window);
