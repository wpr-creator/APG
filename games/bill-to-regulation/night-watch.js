(function (root) {
  'use strict';

  function roll(seed,round,salt,min,max) {
    const mixed=Math.imul((seed^Math.imul(round+1,0x9e3779b1)^salt)>>>0,0x45d9f3b);
    return min+((mixed^(mixed>>>16))>>>0)%(max-min+1);
  }

  function initial(now,seed) {
    if(seed!==undefined)return {seed,phase:'clear',due:now+roll(seed,0,1,11000,15500),ambientDue:now+5200,ambientRound:0,round:0,activity:null};
    return {phase: 'clear', due: now + 41000, ambientDue: now + 22000, ambientRound: 0, round: 0, activity: null};
  }

  function advance(state, now, action) {
    if(state.seed!==undefined&&['check','reset','stop'].includes(action)){
      if(!['signal','near'].includes(state.phase))return {state};
      if(now>=state.due&&state.phase==='near')return advance(state,now,'tick');
      if(action!==state.response)return {state:{...state,phase:'near',due:Math.min(state.due,now+1600)},cue:'wrong'};
      const due=now+roll(state.seed,state.round,2,12500,18500);
      return {state:{...state,phase:'clear',due,round:state.round+1,lastResponse:state.response,response:null},cue:'cleared'};
    }
    if (action === 'check' && ['signal', 'near'].includes(state.phase)) {
      return {state: {...state, phase: 'clear', due: now + 62000, round: state.round + 1}, cue: 'cleared'};
    }
    if (['phone', 'paper', 'monitor', 'door'].includes(action)) {
      return {state: {...state, activity: action}};
    }
    const working=action==='working';
    if(action!=='tick'&&!working)return {state};
    const until=state.due-(working&&state.seed!==undefined&&state.phase==='clear'?4200:0);
    if (state.phase === 'clear' && now >= state.ambientDue && now < until - (working?1400:2600)) {
      const ambient=['eagleCall','glass','footsteps','washington','pipe','power','fax'];
      const available=ambient.filter(event=>event!==state.lastAmbient);
      const event=state.seed===undefined?(state.ambientRound%2===0?'pipe':'washington'):
        available[roll(state.seed,state.ambientRound,3,0,available.length-1)];
      return {
        state: {...state, ambientDue: now + (state.seed===undefined?78000+(state.ambientRound%3)*7000:roll(state.seed,state.ambientRound,7,working?6400:12500,working?10500:18500)),
          ambientRound: state.ambientRound + 1,lastAmbient:event},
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
      return {state: {...state, phase: 'near', due: now + (state.seed===undefined?6900:Math.max(2900,4300-state.round*120))}, cue: 'near'};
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

  const api = {initial, advance};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightWatch = api;
})(typeof window === 'undefined' ? globalThis : window);
