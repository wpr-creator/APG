(function (root) {
  'use strict';

  const steps = Object.freeze([
    'Congress passes a law directing FDA to act.',
    'FDA researches the problem and publishes a proposed rule.',
    'The public comments on the proposal.',
    'FDA weighs the evidence and publishes a final rule.',
    'FDA puts the rule into effect and companies update their products.',
    'FDA inspects products and follows up on violations it finds.'
  ]);

  function shuffled(state, draw) {
    const order = Array.from(steps.keys());
    for (let index = order.length - 1; index > 0; index--) {
      const swap = draw(state, 'final-order:' + index, 0, index);
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    if (correct(order)) order.push(order.shift());
    return order;
  }

  function correct(order) {
    return order.length === steps.length && steps.every((_, index) => order[index] === index);
  }

  function pending(state) {
    return state.story.node === 'end' && state.finalOrderRequired && !state.finalOrderPassed;
  }

  const api = {steps, shuffled, correct, pending};
  if (typeof module !== 'undefined') module.exports = api;
  else root.FinalOrder = api;
})(typeof window === 'undefined' ? globalThis : window);
