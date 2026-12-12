const fs = require('node:fs');
const path = require('node:path');

const unitTwoLessons = Array.from({length: 6}, (_, index) => ({
  route: `lesson-2-${index + 1}.html`,
  label: index === 5 ? 'Synthesis' : `Lesson 2.${index + 1}`,
  trail: [['Units', 'units.html'], ['Unit 2', 'unit2.html?overview=1']]
}));

const pages = [
  ...unitTwoLessons,
  { route: 'review.html', label: 'Review', trail: [] },
  { route: 'reflecting-pool.html', label: 'Reflecting Pool' },
  { route: 'docs/federalist-78.html', label: 'Federalist No. 78', trail: [['Units', 'units.html'], ['Unit 2', 'unit2.html?overview=1'], ['Lesson 2.5', 'lesson-2-5.html']] },
  { route: 'cases/marbury-v-madison.html', label: 'Marbury v. Madison', trail: [['Units', 'units.html'], ['Unit 2', 'unit2.html?overview=1'], ['Lesson 2.5', 'lesson-2-5.html']] }
];
const menus = [
  ['Resources', [
    ['Units', 'units.html'], ['Foundational Documents', 'foundational-documents.html'],
    ['Landmark Cases', 'landmark-cases.html'], ['Glossary', 'index.html#words']
  ]],
  ['Review', [
    ['Review home', 'review.html'], ['Concept Practice', 'reflecting-pool.html'],
    ['Rotunda', 'rotunda.html'], ['Recall', 'harrison-briefing.html']
  ]]
];
const icons = {
  Resources: 'M12 6c-2-2-5-3-9-2v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v14',
  Review: 'M20 11v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14'
};
const root = path.resolve(__dirname, '../..');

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
    </nav>
  </div>
</header>`;
}

function breadcrumb(page, prefix) {
  const trail = [['Course', 'index.html'], ...page.trail].map(([label, route]) =>
    `<li><a href="${prefix}${route}">${label}</a></li>`
  ).join('');
  return `<nav class="course-breadcrumb" aria-label="Breadcrumb"><ol>${trail}<li><span aria-current="page">${page.label}</span></li></ol></nav>`;
}

// The current public pages own their teaching copy. Generate only the pilot shell.
function replaceOnce(html, pattern, replacement, route) {
  if (!pattern.test(html)) throw new Error('Expected layout marker missing from ' + route);
  return html.replace(pattern, replacement);
}

module.exports = class Pilot {
  data() {
    return {
      pilotPages: pages,
      pagination: { data: 'pilotPages', size: 1, alias: 'pilot' },
      permalink: data => data.pilot.route,
      eleventyExcludeFromCollections: true
    };
  }

  render({pilot}, sourceHtml) {
    const prefix = pilot.route.includes('/') ? '../' : '';
    let html = sourceHtml ?? fs.readFileSync(path.join(root, pilot.route), 'utf8');
    html = html.replace(/<link rel="stylesheet" href="resource-navigation\.css\?v=winter-pilot">\n/g, '');
    html = replaceOnce(html, /<\/head>/, `<link rel="stylesheet" href="${prefix}resource-navigation.css?v=winter-pilot">\n</head>`, pilot.route);
    html = replaceOnce(html, /course-header\.js\?v=[^"]+/, 'course-header.js?v=winter-pilot', pilot.route);
    const header = courseHeader(prefix);
    if (pilot.route === 'reflecting-pool.html') {
      return replaceOnce(html, /<header class="pool-header">/, header + '\n<header class="pool-header">', pilot.route);
    }
    const trail = breadcrumb(pilot, prefix);
    if (pilot.route === 'review.html') {
      return replaceOnce(html, /(<main class="review-main" id="main">)/,
        header + '\n$1\n' + trail, pilot.route);
    }
    if (!prefix) {
      // Legacy lesson pages already have a header. Released lessons can be rendered again.
      html = replaceOnce(html, /(<a class="skip" href="#main">Skip to lesson<\/a>)\s*(?:<header class="preview-header"[^>]*>[\s\S]*?<\/header>\s*)?(<main id="main">)(?:\s*<nav class="course-breadcrumb"[\s\S]*?<\/nav>)?/,
        `$1\n${header}\n$2\n${trail}`, pilot.route);
    } else {
      html = replaceOnce(html, /(<body[^>]*>)[\s\S]*?<script>renderNav\([\s\S]*?<\/script>/,
        `$1\n<a class="skip-link" href="#main">Skip to reading</a>\n${header}`, pilot.route);
      html = replaceOnce(html, /(?:<div class="doc-page">|<main class="case-page case-reader">)/,
        opening => opening.replace('>', ' id="main">') + '\n' + trail, pilot.route);
    }
    return html;
  }
};

module.exports.unitTwoLessons = unitTwoLessons;
