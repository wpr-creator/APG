(function(root){'use strict';
function valid(s){return !!s&&s.schema===1&&!!s.story&&typeof s.story.node==='string';}
function choose(saved,active,newLaunch){const available=valid(saved)?saved:null;return{resumeNow:!!available&&active&&!newLaunch,saved:available};}
const api={valid,choose};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GameLaunch=api;
})(typeof window==='undefined'?globalThis:window);
