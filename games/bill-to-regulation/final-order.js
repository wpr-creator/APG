(function (root) {
  'use strict';

  // Stable representative IDs let old notebooks migrate without resetting the case.
  const steps = Object.freeze([
    ['📜', 'Pass the law', 'Congress passes the law and grants DELEGATED AUTHORITY. FDA uses DISCRETIONARY AUTHORITY within that law.'],
    ['📝', 'Draft the rule', 'FDA researches the problem and publishes a PROPOSED RULE.'],
    ['✉', 'Hear feedback and revise', 'PUBLIC COMMENTS bring evidence and problems. FDA considers them, revises or explains what it keeps. Comments are not votes.'],
    ['⚙', 'Finalize and put into practice', 'FDA publishes the final REGULATION. IMPLEMENTATION prepares FDA and companies to follow it. The effective date and company compliance deadline have different jobs.'],
    null,
    ['🔍', 'Check and correct', 'COMPLIANCE MONITORING checks the requirements. ENFORCEMENT addresses actual violations and checks the fix. A FINE applies only when justified and authorized.']
  ]);
  const clues = Object.freeze([
    'Congress gives FDA its assignment', 'Research and publish a PROPOSED RULE',
    'Consider PUBLIC COMMENTS and explain changes', 'Publish the REGULATION and carry it out', null,
    'Check the rule and correct actual violations'
  ]);
  function sequence(){return [0,1,2,3,5];}

  function shuffled(state, draw) {
    const order = sequence(state);
    for (let index = order.length - 1; index > 0; index--) {
      const swap = draw(state, 'final-order:' + index, 0, index);
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    if (correct(order, state)) order.push(order.shift());
    return order;
  }

  function alphabetical(state){return sequence(state).slice().sort((a,b)=>steps[a][1].localeCompare(steps[b][1]));}

  function slots(state){
    const ids=sequence(state),saved=state.finalOrder||[];
    if(state.finalOrderVersion===2)return ids.map((_,i)=>ids.includes(saved[i])&&saved.indexOf(saved[i])===i?saved[i]:null);
    const mapped=[];for(const id of saved){const next=({0:0,1:1,2:2,3:3,4:3,5:5,7:5})[id];if(next!==undefined&&!mapped.includes(next))mapped.push(next);}
    return ids.map((_,i)=>mapped[i]??null);
  }
  function place(state,id,index){
    const order=slots(state);if(!sequence(state).includes(id))return order;
    const old=order.indexOf(id),target=Number.isInteger(index)?index:(old>=0?old:order.indexOf(null));
    if(target<0||target>=order.length||old===target)return order;
    const displaced=order[target];order[target]=id;if(old>=0)order[old]=displaced;return order;
  }
  function remove(state,id){return slots(state).map(step=>step===id?null:step);}
  function move(state,id,direction){const index=slots(state).indexOf(id);return index<0?slots(state):place(state,id,index+direction);}

  function correct(order, state) {
    const expected = sequence(state);
    return order.length === expected.length && expected.every((id, index) => order[index] === id);
  }

  function pending(state) {
    return state.story.node === 'end' && state.finalOrderRequired && !state.finalOrderPassed;
  }

  const api = {steps, clues, sequence, shuffled, alphabetical, slots, place, remove, move, correct, pending};
  if (typeof module !== 'undefined') module.exports = api;
  else root.FinalOrder = api;
})(typeof window === 'undefined' ? globalThis : window);
