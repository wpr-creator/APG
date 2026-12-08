(function(root){
  'use strict';
  const extensions=['0412','0931','0714','0642'];

  function start(kind,now,serial){
    return {kind,phase:'initial',opened:now,extension:extensions[serial%extensions.length]};
  }

  function act(fault,action,value){
    if(!fault)return {ok:false,fault};
    if(fault.kind==='phone'){
      if(fault.phase==='initial'&&action==='answer')
        return {ok:true,fault:{...fault,phase:'routing'}};
      if(fault.phase==='routing'&&action==='route'&&value===fault.extension)
        return {ok:true,fault:null};
      return {ok:false,fault,message:'Use the callback extension the caller gave you.'};
    }
    const next={
      initial:['stop','clear'],
      clear:['pull','restart'],
      restart:['resume',null]
    }[fault.phase];
    if(!next||action!==next[0])return {ok:false,fault,message:'Clear the jam before restarting the feed.'};
    return {ok:true,fault:next[1]?{...fault,phase:next[1]}:null};
  }

  const api={start,act,extensions};
  if(typeof module!=='undefined')module.exports=api;
  else root.DeskInterruptions=api;
})(typeof window==='undefined'?globalThis:window);
