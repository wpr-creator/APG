(function (root) {
  'use strict';

  const length=480000;
  const incidentNotes={
    sam:'You backed into the filing cabinet when you saw the figure in the doorway. Minor bruise.',
    eagle:'You caught an edge of the routing slip when you ducked. Paper cut.',
    liberty:'The light down the hall startled you. You dropped the open folder.',
    washington:'The terminal rebooted without warning. Verify that the dispatch draft is still in the outbox.',
    glass:'A figure appeared behind the records-room glass. Log the room number for Facilities.',
    stamp:'You snatched your hand away from the stamp and bumped your wrist.'
  };

  function initial(){
    return {files:[],orders:[],routines:0,incidents:[],scares:0,lunchRequired:true,lunchDone:false,closed:false};
  }

  function encounter(day,type){
    const scares=day.scares+1;
    const pending=day.incidents.filter(item=>!item.filed).length;
    const incidents=scares%2===1&&pending<2
      ? [...day.incidents,{id:scares,note:incidentNotes[type],filed:false}]
      : day.incidents;
    return {...day,scares,incidents};
  }

  function report(day,id,now){
    return {...day,incidents:day.incidents.map(item=>{
      if(item.id!==id||item.filed)return item;
      if(item.since===undefined)return {...item,since:now};
      if(now>=item.since+5000)return {...item,filed:true};
      return item;
    })};
  }

  function progress(day,now){
    const checks={
      time:now>=length,
      file:day.files.length>0,
      orders:day.orders.length>=3,
      fax:day.orders.some(order=>order.channel==='fax'),
      routine:day.routines>=1,
      reports:day.incidents.every(item=>item.filed),
      lunch:!day.lunchRequired||day.lunchDone===true
    };
    return {checks,ready:Object.values(checks).every(Boolean)};
  }

  function advanceClock(now,delta,onLunch=false){return now+delta/(onLunch?3:1);}
  function lunchSeconds(remaining){return Math.max(0,Math.ceil(remaining*60/1000));}
  const api={length,initial,encounter,report,progress,advanceClock,lunchSeconds};
  if(typeof module!=='undefined')module.exports=api;
  else root.NightShift=api;
})(typeof window==='undefined'?globalThis:window);
