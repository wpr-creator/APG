/* Preserve the existing APG hash URLs while promoting the new course entry pages. */
(() => {
  const url = new URL(location.href);
  const route = url.hash.slice(1);
  const lesson = url.searchParams.get('lesson');
  const homeAnchors = new Set(['', 'home', 'main', 'semester-notice']);
  let destination;
  if (route === 'units') destination = new URL('units.html', url);
  else if (/^gov-[12]$/.test(route)) {
    const unit = route.at(-1);
    const match = lesson?.match(/^lesson-([12])\.0?([1-6])$/) || lesson?.match(/^lesson-u([12])-\1[0]([1-5])-/);
    const number = match?.[1] === unit ? match[2] : unit === '2' && lesson === 'unit2-concept-practice' ? '1' : null;
    if (!lesson) destination = new URL(`unit${unit}.html`, url);
    else if (number) destination = new URL(number === '6' ? `unit${unit}-synthesis.html` : `lesson-${unit}-${number}.html`, url);
  }
  if (!destination && !homeAnchors.has(route)) destination = new URL('course-tools.html' + url.search + url.hash, url);
  if (destination) location.replace(destination.href);
  addEventListener('hashchange', () => { if (!homeAnchors.has(location.hash.slice(1))) location.reload(); });
})();
