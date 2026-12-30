const schoolApp = 'https://script.google.com/a/macros/ofarrellschool.org/s/AKfycbxe0PTlbUmknXmDPXtomBEqjmgMKTyNNequyUt--G22KtJXyZ7BjmLWe-oywSdR6eS0/exec';

// The school frame can start an activity session. It never authorizes My Progress.
const signedOutKey = 'apg-student-signed-out';
let lookup, stopLookup, manual = false;
// Read before activity-entry consumes the single-use guest navigation.
try {
  manual = sessionStorage.getItem('apg-guest-destination') === location.href
    && document.referrer.startsWith(location.origin + '/');
} catch {}
// A private Blue Book visit may reuse a session, but never creates one implicitly.
const privateBook = document.documentElement?.hasAttribute?.('data-private-book');
let teacherPass;
export async function bookTeacherPass(popup=false) {
  if (!privateBook) return null;
  if (popup) {
    const label = await schoolCheck(true);
    if (label && teacherPass) window.dispatchEvent(new CustomEvent('apg-book-owner',{detail:label}));
  } else if (!teacherPass) await schoolCheck();
  return teacherPass || null;
}
function mayConnect() {
  if (privateBook) return false;
  try {
    return !manual && !getStudentSession() && !localStorage.getItem(signedOutKey);
  } catch { return false; }
}

function schoolCheck(popup=false) {
  if (location.origin !== 'https://wpr-creator.github.io' || self !== top ||
      !location.pathname.startsWith('/APG/')) return Promise.resolve(null);
  if (lookup) return lookup;
  const run = () => new Promise(resolve => {
    const connect = mayConnect();
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2,'0')).join('');
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.title = 'School account';
    frame.setAttribute('aria-hidden','true');
    frame.style.display = 'none';
    frame.referrerPolicy = 'no-referrer';
    frame.src = schoolApp + (privateBook ? '?bookCheck=1' : connect ? '?apgCheck=1' : '?headerRole=1') + '&challenge=' + nonce;
    const windowRef = popup ? window.open(frame.src+'&popup=1','_blank','popup,width=540,height=640') : null;
    if (popup && !windowRef) return resolve(null);
    let sender, poll;
    function finish(label = null) {
      clearTimeout(timer);
      clearInterval(poll);
      if (windowRef && !windowRef.closed) windowRef.close();
      window.removeEventListener('message', receive);
      window.removeEventListener('pagehide', cancel);
      frame.remove();
      stopLookup = null;
      resolve(label);
    }
    function cancel() { finish(); }
    function receive(event) {
      const msg = event.data;
      if (msg?.nonce !== nonce ||
          !/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin)) return;
      let source = event.source;
      for (let i=0; source && i<5; i++, source=source.parent) {
        if (source !== (windowRef || frame.contentWindow)) continue;
        if (msg.type === 'apg-header') {
          if (privateBook) {
            // Never trust the label as authorization. The book service verifies the signed pass.
            teacherPass = msg.teacher === true && typeof msg.bookPass === 'string'
              && msg.bookPass.split('.')[2] === nonce ? msg.bookPass : null;
          }
          finish(msg.teacher === true && typeof msg.label === 'string' ? msg.label : null);
          return;
        }
        if (!connect || !mayConnect()) return finish();
        if (msg.type === 'apg-ready' && !sender) {
          sender = event.source;
          clearTimeout(timer);
          timer = setTimeout(cancel, 12500);
          sender.postMessage({type:'apg-connect', nonce}, event.origin);
        } else if (msg.type === 'apg-session' && sender === event.source) {
          const {token, period, display, expires} = msg;
          if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}\.[a-f0-9-]{72}$/i.test(token)
              && typeof display === 'string' && display && typeof period === 'string' && period
              && Number.isFinite(expires) && expires > Date.now()) {
            try {
              localStorage.setItem(storageKey, JSON.stringify({token, period, display, expires}));
              window.dispatchEvent(new Event('apg-student-session'));
            } catch {}
          }
          finish();
        }
        return;
      }
    }
    let timer = setTimeout(cancel, popup ? 90000 : privateBook ? 6500 : connect ? 5500 : 9500);
    stopLookup = cancel;
    window.addEventListener('message', receive);
    window.addEventListener('pagehide', cancel);
    if (windowRef) poll = setInterval(()=>{if (windowRef.closed) cancel()},400);
    else {
      if (privateBook) frame.addEventListener('error',cancel,{once:true});
      document.body.append(frame);
    }
  });
  // A second tab must not replace a session being created in the first.
  lookup = (navigator.locks && mayConnect()
    ? navigator.locks.request('apg-school-check', {ifAvailable:true}, lock => lock ? run() : null)
    : run()).catch(() => null).finally(() => { lookup = null; });
  return lookup;
}
