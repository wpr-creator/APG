(function (root) {
  'use strict';

  // Keep the six original IDs so a notebook already in progress can be resumed.
  const steps = Object.freeze([
    ['📜', 'Delegation', 'Congress passes a law giving FDA the job and setting its limits.'],
    ['📝', 'Proposed rule', 'FDA researches the issue and publishes a draft requirement.'],
    ['✉', 'Public comment', 'People and organizations submit evidence, objections, or suggestions.'],
    ['🗞', 'Final rule', 'FDA considers the record, explains its decision, and publishes the final requirement.'],
    ['⚙', 'Implementation', 'FDA plans how to carry out the rule and companies make the required changes.'],
    ['🔍', 'Compliance and enforcement', 'FDA inspects products and follows up when it finds violations.'],
    ['📊', 'Public problem', 'Survey data and store displays put youth vaping on the public agenda.'],
    ['🧾', 'Civil fine', 'FDA issues a fine where authorized after documenting a violation and giving the company a chance to respond.']
  ]);
  const clues = Object.freeze([
    'Congress assigns the job',
    'FDA publishes a draft',
    'People send evidence',
    'FDA publishes requirements',
    'Put the rule to work',
    'Inspect and follow up',
    'Youth vaping raises concern',
    'A confirmed violation costs'
  ]);
  function sequence(state) {
    const order = [6, 0, 1, 2, 3, 4, 5];
    if (state.story.case.penalty) order.push(7);
    return order;
  }

  function shuffled(state, draw) {
    const order = sequence(state);
    for (let index = order.length - 1; index > 0; index--) {
      const swap = draw(state, 'final-order:' + index, 0, index);
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    if (correct(order, state)) order.push(order.shift());
    return order;
  }

  function correct(order, state) {
    const expected = sequence(state);
    return order.length === expected.length && expected.every((id, index) => order[index] === id);
  }

  function pending(state) {
    return state.story.node === 'end' && state.finalOrderRequired && !state.finalOrderPassed;
  }

  const api = {steps, clues, sequence, shuffled, correct, pending};
  if (typeof module !== 'undefined') module.exports = api;
  else root.FinalOrder = api;
})(typeof window === 'undefined' ? globalThis : window);
