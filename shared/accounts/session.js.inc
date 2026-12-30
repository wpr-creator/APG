export const scoreEndpoint = 'https://script.google.com/macros/s/AKfycbyPbD_iSjdjtKO48jc2QDsMysiGl4j_K0ZzKlJeWlRVGgZJ8LSINO6iFWwPjd6a9gfe6w/exec';

const storageKey = 'apg-student-session-v1';
let availability;
export function studentCheckInAvailable() {
  availability ??= fetch(scoreEndpoint + '?type=student-check-in-health', {
    cache: 'no-store', signal: AbortSignal.timeout(8000)
  }).then(response => response.ok ? response.json() : null)
    .then(result => result?.studentCheckIn === true).catch(() => false)
    .then(ok => {
      if (!ok) availability = undefined;
      return ok;
    });
  return availability;
}

export function getStudentSession() {
  try {
    const session = JSON.parse(localStorage.getItem(storageKey));
    if (session?.token && session.expires > Date.now()) return session;
    localStorage.removeItem(storageKey);
  } catch {}
  return null;
}

class CheckInError extends Error {}

async function request(data) {
  const response = await fetch(scoreEndpoint, {
    method: 'POST', body: JSON.stringify(data), signal: AbortSignal.timeout(12000)
  });
  const unavailable = 'Check-in is unavailable. Try again later.';
  if (!response.ok) throw new CheckInError(unavailable);
  const result = await response.json();
  if (result?.result !== 'success') {
    const validation = 'Check your student number or ask your teacher.';
    throw new CheckInError(result?.message === validation ? validation : unavailable);
  }
  return result;
}
