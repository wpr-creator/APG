(function(root){
  'use strict';
  const extensions=['0412','0931','0714','0642'];

  const faxTrays=['Records','Payroll','Facilities'];
  const intercomWords=['Desk','Copy','Hold'];

  function start(kind,now,serial){
    const fault={kind,phase:'initial',opened:now};
    if(kind==='phone')fault.extension=extensions[serial%extensions.length];
    if(kind==='fax')fault.tray=faxTrays[serial%faxTrays.length];
    if(kind==='intercom'){
      fault.code=intercomWords.map((_,i)=>intercomWords[(i+serial)%intercomWords.length]);
      if(serial%2)fault.code.reverse();
      fault.readBack=0;
    }
    return fault;
  }

  function act(fault,action,value,now=0){
    if(!fault)return {ok:false,fault};
    if(fault.kind==='phone'){
      if(fault.phase==='initial'&&action==='answer')
        return {ok:true,fault:{...fault,phase:'routing'}};
      if(fault.phase==='routing'&&action==='route'&&value===fault.extension)
        return {ok:true,fault:null};
      return {ok:false,fault,message:'Use the callback extension the caller gave you.'};
    }
    if(fault.kind==='power'){
      if(fault.phase==='initial'&&action==='switch')
        return {ok:true,fault:{...fault,phase:'boot',readyAt:now+4200}};
      if(fault.phase==='boot'&&action==='restore'&&now>=fault.readyAt)return {ok:true,fault:null};
      return {ok:false,fault,message:'Wait for the terminal to finish booting.'};
    }
    if(fault.kind==='fax'){
      if(fault.phase==='initial'&&action==='read')return {ok:true,fault:{...fault,phase:'route'}};
      if(fault.phase==='route'&&action==='file'&&value===fault.tray)return {ok:true,fault:null};
      return {ok:false,fault,message:'Match the cover sheet to its destination tray.'};
    }
    if(fault.kind==='intercom'){
      if(action==='repeat')return {ok:true,fault:{...fault,phase:'initial',readBack:0}};
      if(fault.phase==='initial'&&action==='listen')return {ok:true,fault:{...fault,phase:'readback'}};
      if(fault.phase!=='readback'||action!=='readback'||value!==fault.code[fault.readBack])
        return {ok:false,fault,message:'That is not the next word. Replay the announcement if needed.'};
      const readBack=fault.readBack+1;
      return {ok:true,fault:readBack===fault.code.length?null:{...fault,readBack}};
    }
    const next={
      initial:['stop','clear'],
      clear:['pull','restart'],
      restart:['resume',null]
    }[fault.phase];
    if(!next||action!==next[0])return {ok:false,fault,message:'Clear the jam before restarting the feed.'};
    return {ok:true,fault:next[1]?{...fault,phase:next[1]}:null};
  }

  const api={start,act,extensions,faxTrays,intercomWords};
  if(typeof module!=='undefined')module.exports=api;
  else root.DeskInterruptions=api;
})(typeof window==='undefined'?globalThis:window);
