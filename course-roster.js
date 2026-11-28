const preferredRosterNames = new Map([
  ['1A:Agustin, Joseph T.', 'Agustin, Joshie'],
  ['1A:Alvarez, Amaya M.', 'Alvarez, Aiden'],
  ['2B:Guiao, Caeden Homer C.', 'Guiao, Julianne']
]);

export function rosterDisplayName(period, name) {
  const preferred = preferredRosterNames.get(`${period}:${name}`);
  if (preferred) return preferred;
  const [surname, givenNames] = name.split(/,\s*/, 2);
  if (!givenNames) return name;
  const [first, ...middleNames] = givenNames.trim().split(/\s+/);
  return `${surname}, ${[first, ...middleNames.filter(part => !/^\p{L}\.?$/u.test(part))].join(' ')}`;
}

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
