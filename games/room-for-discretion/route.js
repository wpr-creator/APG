(function(root){'use strict';
const stops=[
 {label:'1. Law signed',start:0},
 {label:'2. Draft the rule',start:2},
 {label:'3. Hear & revise',start:8},
 {label:'4. Publish & apply',start:10},
 {label:'5. Check & correct',start:14},
 {label:'Who guides & checks?',start:16},
 {label:'Notebook',start:22}
];
function markers(s){let current=0;for(let i=0;i<stops.length;i++)if(s.index>=stops[i].start)current=i;return stops.map((stop,i)=>({...stop,state:i<current||s.complete?'done':i===current?'current':'ahead'}));}
function position(s,fraction=0){if(s.complete)return 100;let i=0;for(let j=0;j<stops.length;j++)if(s.index>=stops[j].start)i=j;if(i===stops.length-1)return 100;const end=stops[i+1].start,base=stops[i].start,within=Math.max(0,Math.min(1,(s.index+Math.max(0,Math.min(1,fraction))-base)/(end-base)));return (i+within)/(stops.length-1)*100;}
function pinPercent(s,fraction=0){
 return (50+position(s,fraction)*(stops.length-1))/stops.length;
}
const api={stops,markers,position,pinPercent};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRoute=api;
})(typeof window==='undefined'?globalThis:window);
