(function(root){'use strict';
const stops=[
 {label:'1. Pass the law',start:0},
 {label:'2. Draft the rule',start:5},
 {label:'3. Hear & revise',start:8},
 {label:'4. Put into practice',start:11},
 {label:'5. Check & correct',start:20},
 {label:'Notebook',start:29}
];
function markers(s){let current=0;for(let i=0;i<stops.length;i++)if(s.index>=stops[i].start)current=i;return stops.map((stop,i)=>({...stop,state:i<current||s.complete?'done':i===current?'current':'ahead'}));}
function position(s,fraction=0){if(s.complete)return 100;let i=0;for(let j=0;j<stops.length;j++)if(s.index>=stops[j].start)i=j;if(i===stops.length-1)return 100;const end=stops[i+1].start,base=stops[i].start,within=Math.max(0,Math.min(1,(s.index+Math.max(0,Math.min(1,fraction))-base)/(end-base)));return (i+within)/(stops.length-1)*100;}
const api={stops,markers,position};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRoute=api;
})(typeof window==='undefined'?globalThis:window);
