export async function fetchCourseRoster() {
  const response = await fetch('content.json', {cache: 'no-store'});
  if (!response.ok) throw Error('Roster unavailable');
  const content = await response.json();
  const roster = Array.isArray(content.periods)
    ? content.periods.filter(period => typeof period.id === 'string' && Array.isArray(period.students) &&
        period.students.length > 0 && period.students.every(name => typeof name === 'string' && name.trim()))
    : [];
  if (!roster.length) throw Error('Roster unavailable');
  return roster;
}
