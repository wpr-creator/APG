const menus = [
  ['Resources', [
    ['Units', 'units.html'], ['Notebook Maps', 'notebook-maps.html'], ['Foundational Documents', 'foundational-documents.html'],
    ['Landmark Cases', 'landmark-cases.html'], ['Glossary', 'index.html#words']
  ]],
  ['Review', [
    ['Review home', 'review.html'], ['Concept Practice', 'reflecting-pool.html'],
    ['Recall', 'harrison-briefing.html'], ['Retakes', 'retakes.html']
  ]]
];
const icons = {
  Resources: 'M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v14',
  Review: 'M20 11v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14'
};

function courseHeader(prefix) {
  const items = menus.map(([label, links]) => `<details class="course-nav-dropdown">
      <summary><svg class="course-nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[label]}"></path></svg>${label}</summary>
      <div class="course-nav-options">${links.map(([text, route]) => `<a href="${prefix}${route}">${text}</a>`).join('')}</div>
    </details>`).join('\n    ');
  return `<header class="preview-header" data-static-course-header>
  <div class="preview-header-inner">
    <a class="preview-brand" href="${prefix}index.html"><img src="${prefix}assets/capitol-mark.svg" width="38" height="38" alt=""><span><strong>Mr. Rogers</strong><small>AP Government &amp; Politics</small></span></a>
    <nav class="preview-nav" id="course-primary-navigation" aria-label="Course navigation">
    ${items}
    <a href="${prefix}rotunda.html"><svg class="course-nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v3M5 12a7 7 0 0 1 14 0M3 12h18M5 15v4m5-4v4m4-4v4m5-4v4M2 22h20"></path></svg>ROTUNDA</a>
    </nav>
  </div>
</header>`;
}

module.exports = courseHeader;
