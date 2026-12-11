(() => {
  const index = document.querySelector('.resource-index');
  const isCases = index.dataset.index === 'cases';
  const entries = isCases ? REQUIRED_CASES : REQUIRED_DOCS;
  const list = index.querySelector('.resource-index-entries');

  function resourceLink(entry) {
    const link = document.createElement('a');
    link.className = 'lesson-row';
    link.href = entry.file;

    const year = document.createElement('span');
    year.className = 'lesson-no';
    year.textContent = entry.year;

    const copy = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = entry.title;
    const detail = document.createElement('p');
    detail.textContent = isCases ? entry.tag : [entry.author, entry.tag].filter(Boolean).join(" · ");
    copy.append(title, detail);

    const arrow = document.createElement('span');
    arrow.className = 'lesson-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    link.append(year, copy, arrow);
    return link;
  }

  const jump = document.createElement('nav');
  jump.className = 'resource-index-jump';
  jump.setAttribute('aria-label', 'Jump to a unit');
  list.before(jump);
  const ordered = [...entries].sort((a, b) => Number(a.year) - Number(b.year));

  for (const unit of window.COURSE_DATA.units) {
    const number = Number(unit.id.split('-').at(-1));
    const readings = ordered.filter(entry => entry.unit === number || entry.additionalUnits?.includes(number));
    if (!readings.length) continue;

    const section = document.createElement('section');
    section.id = 'unit-' + number;
    const heading = document.createElement('h2');
    heading.id = section.id + '-heading';
    heading.textContent = unit.number + ' · ' + unit.title;
    section.setAttribute('aria-labelledby', heading.id);
    section.append(heading, ...readings.map(resourceLink));
    list.append(section);

    const shortcut = document.createElement('a');
    shortcut.href = '#' + section.id;
    shortcut.textContent = unit.number;
    jump.append(shortcut);
  }
})();
