(function (root) {
  'use strict';

  function roll(seed,round,salt,min,max) {
    const mixed=Math.imul((seed^Math.imul(round+1,0x9e3779b1)^salt)>>>0,0x45d9f3b);
    return min+((mixed^(mixed>>>16))>>>0)%(max-min+1);
  }

  const mundane=['fax','footsteps','pipe','power','drawer','deadLine','paperBurst','intercom'];
  const deskFaults=['deskPhone','deskPrinter','deskPower','deskFax','deskIntercom'];
  const supernatural=['sam','liberty','eagle','washington','glass'];

  function peakRisk(state,now) {
    return state.seed!==undefined&&now>=state.supernaturalAfter&&(state.pressure||0)+3>=9;
  }

  // Office apparitions are part of the shift, even when every warning is handled.
  // Keep their clock separate from faults, which can occupy the desk for a while.
  function surprise(state,now) {
    if(state.seed===undefined||now>=480000)return {state};
    if(state.surpriseDue===undefined)return {state:{...state,surpriseDue:now+roll(state.seed,0,11,20000,35000)}};
    if(now<state.surpriseDue||now-(state.lastScareAt??-60000)<55000)return {state};
    const round=state.surpriseRound||0;
    const pool=supernatural.filter(event=>event!==state.lastSupernatural);
    const encounter=pool[roll(state.seed,round,12,0,pool.length-1)];
    return {state:{...state,surpriseRound:round+1,lastScareAt:now,lastSupernatural:encounter,
      surpriseDue:now+roll(state.seed,round,13,70000,95000),supernaturalAfter:now+65000},cue:'encounter',encounter};
  }

  function initial(now,seed) {
    if(seed!==undefined)return {seed,phase:'clear',due:now+roll(seed,0,1,11000,15500),ambientDue:now+5200,ambientRound:0,round:0,activity:null,pressure:0,surpriseDue:now+roll(seed,0,11,45000,65000),surpriseRound:0,supernaturalAfter:now+75000};
    return {phase: 'clear', due: now + 41000, ambientDue: now + 22000, ambientRound: 0, round: 0, activity: null};
  }

  function advance(state, now, action) {
    if(state.seed!==undefined&&['check','reset','stop'].includes(action)){
      if(!['signal','near'].includes(state.phase))return {state};
      if(now>=state.due&&state.phase==='near')return advance(state,now,'tick');
      if(action!==state.response)return {state:{...state,phase:'near',due:Math.min(state.due,now+1600)},cue:'wrong'};
      const due=now+roll(state.seed,state.round,2,12500,18500);
      return {state:{...state,phase:'clear',due,round:state.round+1,lastResponse:state.response,response:null,pressure:Math.max(0,(state.pressure||0)-(state.phase==='signal'?1:0))},cue:'cleared'};
    }
    if (action === 'check' && ['signal', 'near'].includes(state.phase)) {
      return {state: {...state, phase: 'clear', due: now + 62000, round: state.round + 1}, cue: 'cleared'};
    }
    if (['phone', 'paper', 'monitor', 'door'].includes(action)) {
      return {state: {...state, activity: action}};
    }
    const working=action==='working',holding=action==='holding';
    if(action!=='tick'&&!working&&!holding)return {state};
    if(holding&&state.phase==='clear')return {
      state:{...state,phase:'signal',response:'check',due:now+5700},
      cue:'signal'
    };
    const until=state.due-(working&&state.seed!==undefined&&state.phase==='clear'?4200:0);
    if (state.phase === 'clear' && now >= state.ambientDue && now < until - (working?1400:2600)) {
      const available=mundane.filter(event=>event!==state.lastAmbient);
      const activeRound=(state.activeRound||0)+(working?1:0);
      const interrupt=working&&activeRound%2===1&&state.seed!==undefined;
      const event=interrupt?deskFaults[Math.floor(activeRound/2)%deskFaults.length]:state.seed===undefined?(state.ambientRound%2===0?'pipe':'washington'):
        available[roll(state.seed,state.ambientRound,3,0,available.length-1)];
      return {
        state: {...state, ambientDue: now + (state.seed===undefined?78000+(state.ambientRound%3)*7000:roll(state.seed,state.ambientRound,7,working?4400:7700,working?8300:12300)),
          ambientRound: state.ambientRound + 1,lastAmbient:event,activeRound},
        cue: 'ambient',
        encounter: event
      };
    }
    if(now<until)return {state};
    if (state.phase === 'clear') {
      const responses=['check','reset','stop'].filter(value=>value!==state.lastResponse);
      const response=state.seed===undefined?'check':responses[roll(state.seed,state.round,4,0,responses.length-1)];
      return {state: {...state, phase: 'signal', response, due: now + (state.seed===undefined?5200:4300)}, cue: 'signal'};
    }
    if (state.phase === 'signal') {
      return {state: {...state, phase: 'near', pressure:(state.pressure||0)+1, due: now + (state.seed===undefined?6900:Math.max(2900,4300-state.round*120))}, cue: 'near'};
    }
    if(state.seed!==undefined){
      const pressure=(state.pressure||0)+3;
      const peak=peakRisk(state,now);
      const pool=supernatural.filter(event=>event!==state.lastSupernatural);
      const ordinary={reset:'power',stop:'paperBurst',check:'drawer'};
      const encounter=peak?pool[roll(state.seed,state.round,5,0,pool.length-1)]:ordinary[state.response];
      return {
        state:{...state,phase:'clear',due:now+roll(state.seed,state.round,6,13000,20000),
          round:state.round+1,lastResponse:state.response,response:null,activity:null,
          pressure:peak?0:Math.min(14,pressure),supernaturalAfter:peak?now+65000:state.supernaturalAfter,
          lastScareAt:peak?now:state.lastScareAt,lastSupernatural:peak?encounter:state.lastSupernatural},
        cue:peak?'encounter':'fault',
        encounter
      };
    }
    const routes = {phone: 'eagle', paper: 'stamp', monitor: 'sam', door: 'liberty'};
    const rotation = ['sam', 'liberty', 'eagle', 'stamp'];
    const preferred = state.response==='reset'&&state.seed!==undefined?'washington':state.response==='stop'?'stamp':routes[state.activity] || rotation[state.seed===undefined?state.round%rotation.length:roll(state.seed,state.round,5,0,rotation.length-1)];
    const encounter = preferred === state.last
      ? rotation[(rotation.indexOf(preferred) + 1) % rotation.length]
      : preferred;
    return {
      state: {...state, phase: 'clear', due: now + (state.seed===undefined?68000+state.round%3*12000:roll(state.seed,state.round,6,14000,22000)),
        round: state.round + 1, activity: null, last: encounter,lastResponse:state.response,response:null},
      cue: 'encounter',
      encounter
    };
  }

  const api = {initial, advance, peakRisk, surprise};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightWatch = api;
})(typeof window === 'undefined' ? globalThis : window);
