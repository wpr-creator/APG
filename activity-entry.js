import {getStudentSession, openStudentCheckIn} from './student-check-in.js?v=activity-rc5bd3b7dec85';

// Carry a guest choice through the Review and lesson pickers for one navigation.
const nextKey = 'apg-guest-destination';
function followedGuestLink() {
  try {
    const next = sessionStorage.getItem(nextKey);
    sessionStorage.removeItem(nextKey);
    return next === location.href && document.referrer.startsWith(location.origin + '/');
  } catch { return false; }
}

async function chooseIdentity() {
  const linkedGuest = followedGuestLink();
  if (getStudentSession()) return false;
  if (!linkedGuest) {
    const dialog = openStudentCheckIn({activity: true});
    await new Promise(resolve => dialog.addEventListener('close', resolve, {once:true}));
    if (getStudentSession()) return false;
  }
  if (/\/(review|reflecting-pool)\.html$/.test(location.pathname)) {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || link.target) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || !/\/(reflecting-pool|rotunda|harrison-briefing)\.html$/.test(url.pathname)) return;
      try { sessionStorage.setItem(nextKey, url.href); } catch {}
    });
  }
  return true;
}

export const activityGuest = window.parent === window && await chooseIdentity();
