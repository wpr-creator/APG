(function(root){'use strict';
const stops=[{label:'Offices',start:0},{label:'Congress',start:4},{label:'Research',start:5},{label:'Comments',start:9},{label:'In practice',start:12},{label:'Oversight',start:15},{label:'Inspect',start:21},{label:'Policy debate',start:24},{label:'Court',start:29},{label:'Apply it',start:30},{label:'Notebook',start:32}];
function markers(s){let current=0;for(let i=0;i<stops.length;i++)if(s.index>=stops[i].start)current=i;return stops.map((stop,i)=>({...stop,state:i<current||s.complete?'done':i===current?'current':'ahead'}));}
function position(s,fraction=0){if(s.complete)return 100;let i=0;for(let j=0;j<stops.length;j++)if(s.index>=stops[j].start)i=j;if(i===stops.length-1)return 100;const end=stops[i+1].start,base=stops[i].start,within=Math.max(0,Math.min(1,(s.index+Math.max(0,Math.min(1,fraction))-base)/(end-base)));return (i+within)/(stops.length-1)*100;}
const api={stops,markers,position};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionRoute=api;
})(typeof window==='undefined'?globalThis:window);
