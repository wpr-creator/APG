(function (root) {
  'use strict';

  function initial(now) {
    return {phase: 'clear', due: now + 14000, round: 0, activity: null};
  }

  function advance(state, now, action) {
    if (action === 'check' && ['signal', 'near'].includes(state.phase)) {
      return {state: {...state, phase: 'clear', due: now + 30000, round: state.round + 1}, cue: 'cleared'};
    }
    if (['phone', 'paper', 'monitor', 'door'].includes(action)) {
      return {state: {...state, activity: action}};
    }
    if (action !== 'tick' || now < state.due) return {state};
    if (state.phase === 'clear') {
      return {state: {...state, phase: 'signal', due: now + 3800}, cue: 'signal'};
    }
    if (state.phase === 'signal') {
      return {state: {...state, phase: 'near', due: now + 4700}, cue: 'near'};
    }
    const routes = {phone: 'eagle', paper: 'stamp', monitor: 'sam', door: 'liberty'};
    const rotation = ['sam', 'liberty', 'eagle', 'stamp'];
    const preferred = routes[state.activity] || rotation[state.round % rotation.length];
    const encounter = preferred === state.last
      ? rotation[(rotation.indexOf(preferred) + 1) % rotation.length]
      : preferred;
    return {
      state: {...state, phase: 'clear', due: now + 26000 + state.round % 3 * 5000,
        round: state.round + 1, activity: null, last: encounter},
      cue: 'encounter',
      encounter
    };
  }

  const api = {initial, advance};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightWatch = api;
})(typeof window === 'undefined' ? globalThis : window);
