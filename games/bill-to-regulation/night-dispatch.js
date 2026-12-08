(function (root) {
  'use strict';

  const assignments = Object.freeze({
    safety: ['Records Desk', 'Case FSA-004: Keep the signed assignment with the working file.'],
    weather: ['Forecast Lead', 'Weather Desk: Retain both radar returns and the spotter report.'],
    water: ['Compliance Supervisor', 'Permit E-04: File the custody record with the retained sample.'],
    passport: ['Records Desk', 'Passport Services: Return the original records in a separate envelope.']
  });

  const extensions={safety:'0412',weather:'0931',water:'0714',passport:'0642'};
  const followups={
    safety:'Case FSA-004: Retain the dated test report and the signed transmittal.',
    weather:'Weather Desk: Add the observation time to the retained bulletin.',
    water:'Permit E-04: Keep the control reading with the field results.',
    passport:'Passport Services: Log the mailroom receipt before closing the file.'
  };

  function ready(ticket, now, handoff = false) {
    return !ticket.sent && ((handoff && !ticket.round) || now >= ticket.arrives);
  }

  function advance(ticket, now, allowOvertime=false){
    if(ticket.sent&&ticket.nextArrival===undefined)return {...ticket,nextArrival:now+48000};
    if(ticket.sent&&now>=ticket.nextArrival&&(now<480000||allowOvertime)){
      return {round:(ticket.round||0)+1,arrives:now,draft:'',sent:false};
    }
    if(ticket.faxUntil&&now>=ticket.faxUntil){
      return {...ticket,faxUntil:null,faxPhase:ticket.faxPhase==='sending'||ticket.faxPhase==='receiving'?'receipt':'retry'};
    }
    return ticket;
  }

  function openReply(ticket,now){
    if(ticket.replyBy!==undefined)return ticket;
    return {...ticket,replyBy:now+Math.min(60000,32000+(ticket.reopens||0)*8000)};
  }

  function reopenReply(ticket,now){
    if(now<ticket.replyBy)return ticket;
    return openReply({...ticket,replyBy:undefined,reopens:(ticket.reopens||0)+1},now);
  }

  function workOrder(id,ticket){
    const round=ticket.round||0;
    if(round%2)return {channel:'fax',sender:assignments[id][0],extension:extensions[id],incoming:round%4===3};
    return {channel:'email',sender:assignments[id][0],line:round%4===0?assignments[id][1]:followups[id]};
  }

  function finish(ticket,now){
    return {...ticket,draft:'',sent:true,nextArrival:now+46000};
  }

  function fax(ticket,extension,action,number,now){
    if(action==='file'&&ticket.faxPhase==='receipt')return {ok:true,ticket:finish(ticket,now)};
    if(ticket.faxUntil||ticket.faxPhase==='receipt')return {ok:false,ticket};
    if(number!==extension)return {ok:false,ticket:{...ticket,draft:number},message:'Use the extension on the routing slip.'};
    const first=!ticket.faxPhase;
    return {ok:true,ticket:{...ticket,draft:number,faxPhase:first?'busy':'sending',faxUntil:now+(first?7000:4500)}};
  }

  function submit(ticket, expected, reply, checker, now=0) {
    if (ticket.sent) return {ticket, ok: true};
    if(ticket.replyBy!==undefined&&now>=ticket.replyBy)return {ok:false,expired:true,ticket:{...ticket,draft:reply},message:'Transmission window closed. Reconnect the terminal to send this draft.'};
    const verdict = checker(expected, reply);
    if (!verdict.ok) return {...verdict, ticket: {...ticket, draft: reply}};
    return {ok: true, ticket: finish(ticket, now)};
  }

  const api = {assignments, ready, submit, advance, workOrder, fax, openReply, reopenReply};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightDispatch = api;
})(typeof window === 'undefined' ? globalThis : window);
