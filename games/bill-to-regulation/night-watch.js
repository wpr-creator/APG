(function (root) {
  'use strict';

  function roll(seed,round,salt,min,max) {
    const mixed=Math.imul((seed^Math.imul(round+1,0x9e3779b1)^salt)>>>0,0x45d9f3b);
    return min+((mixed^(mixed>>>16))>>>0)%(max-min+1);
  }

  function initial(now,seed) {
    if(seed!==undefined)return {seed,phase:'clear',due:now+roll(seed,0,1,17000,24000),ambientDue:now+9000,ambientRound:0,round:0,activity:null};
    return {phase: 'clear', due: now + 41000, ambientDue: now + 22000, ambientRound: 0, round: 0, activity: null};
  }

  function advance(state, now, action) {
    if(state.seed!==undefined&&['check','reset','stop'].includes(action)){
      if(!['signal','near'].includes(state.phase))return {state};
      if(now>=state.due&&state.phase==='near')return advance(state,now,'tick');
      if(action!==state.response)return {state:{...state,phase:'near',due:Math.min(state.due,now+1600)},cue:'wrong'};
      const due=now+roll(state.seed,state.round,2,18000,36000);
      return {state:{...state,phase:'clear',due,round:state.round+1,lastResponse:state.response,response:null},cue:'cleared'};
    }
    if (action === 'check' && ['signal', 'near'].includes(state.phase)) {
      return {state: {...state, phase: 'clear', due: now + 62000, round: state.round + 1}, cue: 'cleared'};
    }
    if (['phone', 'paper', 'monitor', 'door'].includes(action)) {
      return {state: {...state, activity: action}};
    }
    if (action !== 'tick') return {state};
    if (state.phase === 'clear' && now >= state.ambientDue && now < state.due - 4500) {
      const event = state.ambientRound % 2 === 0 ? 'pipe' : 'washington';
      return {
        state: {...state, ambientDue: now + (state.seed===undefined?78000+(state.ambientRound%3)*7000:roll(state.seed,state.ambientRound,3,23000,47000)),
          ambientRound: state.ambientRound + 1},
        cue: 'ambient',
        encounter: event
      };
    }
    if (now < state.due) return {state};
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
      state: {...state, phase: 'clear', due: now + (state.seed===undefined?68000+state.round%3*12000:roll(state.seed,state.round,6,21000,39000)),
        round: state.round + 1, activity: null, last: encounter,lastResponse:state.response,response:null},
      cue: 'encounter',
      encounter
    };
  }

  const api = {initial, advance};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightWatch = api;
})(typeof window === 'undefined' ? globalThis : window);
