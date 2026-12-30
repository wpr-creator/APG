/* Preserve the existing APG hash URLs while promoting the new course entry pages. */
(() => {
  const url = new URL(location.href);
  const route = url.hash.slice(1);
  const lesson = url.searchParams.get('lesson');
  const homeAnchors = new Set(['', 'home', 'main', 'semester-notice']);
  let destination;
  if (route === 'skills') destination = new URL('review.html', url);
  else if (route === 'election-2026') destination = new URL('election-results-2026.html', url);
  else if (route === 'units') destination = new URL('units.html', url);
  else if (/^gov-[123]$/.test(route)) {
    const unit = route.at(-1);
    const match = lesson?.match(/^lesson-([123])\.0?([1-7])$/) || lesson?.match(/^lesson-u([123])-\1[0]([1-7])-/);
    const number = match?.[1] === unit ? match[2] : unit === '2' && lesson === 'unit2-concept-practice' ? '1' : null;
    if (!lesson) destination = new URL(`unit${unit}.html`, url);
    else if (number && (unit === '3' || number !== '7')) destination = new URL(['1.6','2.6'].includes(unit+'.'+number) ? `unit${unit}-synthesis.html` : `lesson-${unit}-${number}.html`, url);
  }
  if (!destination && !homeAnchors.has(route)) destination = new URL('course-tools.html' + url.search + url.hash, url);
  if (destination) location.replace(destination.href);
  addEventListener('hashchange', () => { if (!homeAnchors.has(location.hash.slice(1))) location.reload(); });
})();
