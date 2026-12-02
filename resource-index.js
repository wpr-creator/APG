(() => {
  const index = document.querySelector('.resource-index');
  const isCases = index.dataset.index === 'cases';
  const entries = isCases ? REQUIRED_CASES : REQUIRED_DOCS;
  const list = index.querySelector('.resource-index-entries');

  for (const entry of [...entries].sort((a, b) => Number(a.year) - Number(b.year))) {
    const link = document.createElement('a');
    link.className = 'lesson-row';
    link.href = entry.file;

    const year = document.createElement('span');
    year.className = 'lesson-no';
    year.textContent = entry.year;

    const copy = document.createElement('div');
    const title = document.createElement('h2');
    title.textContent = entry.title;
    const detail = document.createElement('p');
    detail.textContent = isCases ? entry.tag : entry.author;
    copy.append(title, detail);

    const arrow = document.createElement('span');
    arrow.className = 'lesson-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    link.append(year, copy, arrow);
    list.append(link);
  }
})();
