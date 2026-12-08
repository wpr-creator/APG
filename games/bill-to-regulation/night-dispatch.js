(function (root) {
  'use strict';

  const assignments = Object.freeze({
    safety: ['Records Desk', 'Case FSA-004: Keep the signed assignment with the working file.'],
    weather: ['Forecast Lead', 'Weather Desk: Retain both radar returns and the spotter report.'],
    water: ['Compliance Supervisor', 'Permit E-04: File the custody record with the retained sample.'],
    passport: ['Records Desk', 'Passport Services: Return the original records in a separate envelope.']
  });

  function ready(ticket, now, handoff = false) {
    return !ticket.sent && (handoff || now >= ticket.arrives);
  }

  function submit(ticket, expected, reply, checker) {
    if (ticket.sent) return {ticket, ok: true};
    const verdict = checker(expected, reply);
    if (!verdict.ok) return {...verdict, ticket: {...ticket, draft: reply}};
    return {ok: true, ticket: {...ticket, draft: '', sent: true}};
  }

  const api = {assignments, ready, submit};
  if (typeof module !== 'undefined') module.exports = api;
  else root.NightDispatch = api;
})(typeof window === 'undefined' ? globalThis : window);
