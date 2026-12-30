import {getStudentSession} from './student-check-in.js?v=activity-rc2e312ced905';

// Only the signed-in student's own school service response belongs in selectors.
export async function fetchCourseRoster() {
  const session = getStudentSession();
  return session?.display && session.period
    ? [{id: session.period, label: 'Period ' + session.period, students: [session.display]}]
    : [];
}
