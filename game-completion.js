// Optional APG game hook. Public play keeps working without a classroom wrapper.
const guestPlay = typeof location !== 'undefined' && new URLSearchParams(location.search).get('guest') === '1';
let classroom;
let completed = false;

function notifyCompletion() {
  if (guestPlay || !completed || !classroom) return;
  window.parent.postMessage({
    type: 'apg-game-complete',
    nonce: classroom.nonce
  }, classroom.origin);
}

if (!guestPlay && window.parent !== window) {
  window.addEventListener('message', event => {
    if (event.source !== window.parent ||
        !/^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/.test(event.origin) ||
        event.data?.type !== 'apg-game-start' ||
        !/^[0-9a-f-]{36}$/i.test(event.data.nonce || '')) return;
    classroom = {origin: event.origin, nonce: event.data.nonce};
    notifyCompletion();
  });
}

export function recordClassroomCompletion() {
  completed = true;
  notifyCompletion();
}
