(() => {
  const figures = {
    iron: ['Iron Triangle', 'Three groups exchange resources and influence in the same policy area.', [
      ['Congressional committee', 'Writes laws and controls funding.', 'A committee can authorize programs, set budgets, and oversee the agency. The agency gives lawmakers technical expertise and reports on implementation.'],
      ['Federal agency', 'Carries out policy and writes rules.', 'Agency officials implement laws and may consult groups with practical knowledge. Their decisions determine how a program works in practice.'],
      ['Interest group', 'Provides expertise and political support.', 'An organized group can supply information and mobilize supporters. It seeks access to lawmakers and influence over decisions by the agency.']
    ], 'iron'],
    network: ['Issue Network', 'Many participants come together around a policy problem.', [
      ['Government', 'Legislators and agencies make policy.', 'Committee members, agency officials, and officials from different levels of government can participate.'],
      ['Policy debate', 'Participants can disagree and change over time.', 'Unlike an iron triangle, an issue network has many participants and no fixed set of three partners.'],
      ['Outside voices', 'Groups and researchers bring evidence and demands.', 'Advocates, businesses, researchers, and journalists may enter or leave as the issue changes.']
    ], 'network'],
    federalism: ['Division of Powers', 'Federalism divides authority between the national and state governments.', [
      ['National government', 'Enumerated and implied powers', 'Congress can regulate interstate commerce, coin money, and establish post offices. The Necessary and Proper Clause allows Congress to choose means for carrying out its enumerated powers.'],
      ['Shared powers', 'Concurrent powers', 'Both levels can collect taxes, borrow money, and operate courts. Under the Supremacy Clause, valid federal law takes precedence over conflicting state law.'],
      ['State governments', 'Reserved powers', 'States administer elections, provide public education, and license professions. The Tenth Amendment reserves undelegated powers to the states or to the people, unless the Constitution prohibits states from exercising them.']
    ], 'venn'],
    checks: ['Checks and Balances', 'Each branch has ways to limit another branch’s exercise of power.', [
      ['Congress', 'Override, confirm, fund, or remove.', 'Congress can override a veto with two-thirds of each chamber. The Senate considers judicial nominations. The House can impeach federal judges and the Senate can convict and remove them. Congress controls agency appropriations.'],
      ['President', 'Veto bills and nominate judges.', 'A president can veto a bill passed by Congress and nominates federal judges with the advice and consent of the Senate.'],
      ['Federal courts', 'Review laws and executive actions.', 'When a case is properly before them, federal courts can review whether statutes and executive actions comply with the Constitution.']
    ], 'triangle'],
    executive: ['The Executive Branch', 'The president leads the executive branch, which carries out federal law.', [
      ['President', 'Directs the executive branch.', 'The president appoints many executive officials with Senate consent and can direct executive policy within constitutional and statutory limits.'],
      ['Executive Office', 'Supports presidential decisions.', 'The Executive Office of the President includes organizations such as the Office of Management and Budget, which helps prepare the president’s budget.'],
      ['Departments and agencies', 'Put laws and programs into practice.', 'Fifteen executive departments administer major policy areas. Examples include Treasury, Defense, and Education. Other federal agencies also carry out specialized work.']
    ], 'tree'],
    chambers: ['Congress: Structure and Powers', 'Congress is bicameral. Its two chambers represent people differently.', [
      ['House', 'Seats are apportioned by population.', 'Members serve two-year terms. The House originates revenue bills and has the sole power of impeachment.'],
      ['Shared powers', 'Both chambers make laws.', 'Both chambers ordinarily must pass the same bill before it goes to the president. Congress taxes, appropriates, and regulates interstate commerce.'],
      ['Senate', 'Every state has two senators.', 'Senators serve six-year terms. The Senate tries impeachments and gives advice and consent on treaties and specified appointments.']
    ], 'compare'],
    leadership: ['Congressional Leadership and Committees', 'Party leaders organize the chambers. Committees do much of the legislative work.', [
      ['House leadership', 'The Speaker presides over the House.', 'Party leaders organize their caucuses. Whips count votes and build support. The Rules Committee shapes how many bills reach the House floor.'],
      ['Senate leadership', 'The majority leader coordinates the floor agenda.', 'The vice president is president of the Senate and can break ties. Party leaders and whips organize their parties’ work.'],
      ['Committees', 'Specialize, investigate, and revise bills.', 'Standing committees handle continuing policy areas. Conference committees can resolve differences between House and Senate versions of a bill.']
    ], 'compare'],
    bill: ['How a Bill Becomes a Law', 'A bill must pass both chambers in identical form before it goes to the president.', [
      ['Introduction and committee', 'A member introduces the bill.', 'The bill is referred to committee. The committee may hold hearings, revise the text, and vote to report it to the chamber.'],
      ['House and Senate', 'Both chambers consider and vote.', 'The chambers must agree on the same text. They can resolve differences through amendments or a conference committee.'],
      ['President', 'Sign or veto the bill.', 'The president can sign the bill into law or veto it. Congress can override a veto with two-thirds of each chamber.']
    ], 'flow'],
    budget: ['The Federal Budget Process', 'The president proposes a budget. Congress controls federal spending through law.', [
      ['President proposes', 'The administration sends a budget request.', 'The Office of Management and Budget coordinates agency requests and helps assemble the president’s proposal.'],
      ['Congress sets priorities', 'Budget and appropriations serve different purposes.', 'A budget resolution sets a congressional framework. Appropriations laws provide budget authority for discretionary programs.'],
      ['Agencies implement', 'Agencies spend within legal limits.', 'Agencies carry out programs under appropriations and other spending laws. Congress oversees how funds are used.']
    ], 'flow'],
    counties: ['Tennessee Representation by County', 'Eligible voters per Tennessee House seat in the 1950 figures cited in Baker v. Carr.', [
      ['Moore County', '2,340 eligible voters per seat', 'Moore County had 2,340 eligible voters and one seat in the Tennessee House.'],
      ['Shelby County', 'About 39,043 eligible voters per seat', 'Shelby County had 312,345 eligible voters and eight seats. Divide the number of eligible voters by eight.'],
      ['What the comparison shows', 'About 17 times as many voters per seat', 'Each Shelby County representative served about 17 times as many eligible voters as Moore County’s representative.']
    ], 'compare'],
    seats: ['Voters and Tennessee House Seats', 'The voters who sued compared a group of districts’ share of voters with their share of seats.', [
      ['About 40% of eligible voters', 'Share of the voting population', 'This figure describes the eligible voting population in the districts the plaintiffs grouped together.'],
      ['About 64% of House seats', '63 of 99 seats', 'The same districts could elect 63 members of the Tennessee House, according to the figures cited in the dissent.'],
      ['What the comparison shows', 'Seat share exceeded voter share', 'This example illustrates malapportionment. The Court held that federal courts could hear the equal protection challenge.']
    ], 'compare'],
    district: ['North Carolina’s District 12 in 1992', 'The district followed a long, narrow route through several counties.', [
      ['Read the map', 'District 12 follows the I-85 corridor.', 'The highlighted district ran from the Gastonia area toward Durham. Its boundaries widened in some areas and narrowed to thin connections in others.'],
      ['What the shape shows', 'The district links communities over a long distance.', 'The map shows where the lines ran. The shape alone cannot establish the state’s reasons for drawing them.'],
      ['The legal question', 'Did race predominate in drawing the lines?', 'Shaw v. Reno allowed an equal protection challenge to proceed. The Court considered what the district’s unusual shape could suggest about the way it was drawn.']
    ], 'map'],
    amendment: ['Amending the Constitution', 'Article V requires broad agreement to change the Constitution.', [
      ['Propose', 'Two-thirds of both chambers can propose an amendment.', 'Alternatively, Congress calls a proposing convention on application of the legislatures of two-thirds of the states.'],
      ['Ratify', 'Three-fourths of the states must approve.', 'Congress selects ratification by state legislatures or by state conventions.'],
      ['Amend', 'Ratification makes the change part of the Constitution.', 'The president does not sign or veto a constitutional amendment.']
    ], 'flow']
  };

  const ironExchanges = [
    ['Funding and authority', 'Congressional committee → Federal agency', 'The committee recommends funding and proposes laws that give the agency authority to carry out a program.'],
    ['Reports and expertise', 'Federal agency → Congressional committee', 'The agency shares implementation data, reports, and expert advice. Congress can use that information to revise a program or conduct oversight.'],
    ['Hearings and access', 'Congressional committee → Interest group', 'A committee can invite the group to testify or consider its policy proposals.'],
    ['Lobbying and support', 'Interest group → Congressional committee', 'The group presses for policies it favors and may mobilize supporters.'],
    ['Rules and enforcement', 'Federal agency → Interest group', 'The agency writes and enforces rules that affect the people or organizations represented by the group.'],
    ['Data and comments', 'Interest group → Federal agency', 'The group provides technical or community information and may comment on proposed rules.']
  ];

  const ironArtwork = `<svg class="td-plate-art" viewBox="0 0 924 420" aria-hidden="true">
    <defs>
      <marker id="td-iron-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#53382b"/></marker>
    </defs>
    <path d="M462 25 95 334H829Z" fill="#d8bb7f" opacity=".68"/>
    <path d="M462 25 95 334H552Z" fill="#627754" opacity=".51"/>
    <path d="M462 25 365 334H829Z" fill="#a8492a" opacity=".53"/>
    <path d="M462 25 259 334H660Z" fill="#f0d899" opacity=".36"/>
    <g fill="none" stroke="#53382b" stroke-width="3" marker-start="url(#td-iron-tip)" marker-end="url(#td-iron-tip)">
      <path d="M383 81 136 292"/><path d="M541 81 788 292"/><path d="M224 334H700"/>
    </g>
  </svg>`;

  const vennArtwork = `<svg class="td-plate-art" viewBox="0 0 924 420" aria-hidden="true">
    <defs><clipPath id="td-venn-left"><circle cx="368" cy="202" r="185"/></clipPath></defs>
    <circle cx="368" cy="202" r="185" fill="#85916d" fill-opacity=".66" stroke="#506044" stroke-width="2"/>
    <circle cx="556" cy="202" r="185" fill="#c57950" fill-opacity=".56" stroke="#87482d" stroke-width="2"/>
    <circle cx="556" cy="202" r="185" fill="#c7a257" clip-path="url(#td-venn-left)"/>
    <circle cx="368" cy="202" r="185" fill="none" stroke="#506044" stroke-width="2"/>
    <circle cx="556" cy="202" r="185" fill="none" stroke="#87482d" stroke-width="2"/>
  </svg>`;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  const plateImages = {
    iron: 'iron-triangles/school-meal.jpg',
    network: 'iron-triangles/ev-charging.jpg',
    federalism: 'history-lesson/06-compromises.jpg',
    checks: 'rotunda/capitol-rotunda-dome.jpg',
    executive: 'presidents/george-washington.jpg',
    chambers: 'rotunda/capitol-west-front.jpg',
    leadership: 'rotunda/capitol-rotunda-interior.jpg',
    bill: 'history-lesson/09-debate.jpg',
    budget: 'rotunda/capitol-west-front.jpg',
    amendment: 'history-lesson/10-rights.jpg'
  };

  function open(trigger, key) {
    const [title, subtitle, sections, layout] = figures[key];
    const lesson = window.teacherDiagramLessons[key];
    const dialog = element('dialog', 'teacher-diagram');
    dialog.setAttribute('aria-label', title + ' projector view');
    const toolbar = element('div', 'td-toolbar');
    const controls = element('div', 'td-controls');
    const heading = element('h2', '', title);
    const viewport = element('div', 'td-viewport');
    viewport.tabIndex = 0;
    viewport.setAttribute('aria-label', 'Diagram. Drag or use arrow keys to move. Plus and minus zoom.');
    const sheet = element('div', 'td-sheet td-' + layout);
    sheet.dataset.figure = key;
    const art = plateImages[key];
    if (art) sheet.style.setProperty('--plate-image', 'url("assets/' + art + '")');
    const cards = element('div', 'td-cards');
    const detail = element('article', 'td-detail');
    const detailTitle = element('h3', '');
    const detailText = element('p', '');
    detail.hidden = true;
    const example = element('p', '');
    const prompt = element('p', '');
    const exampleBlock = element('section', 'td-teaching-example');
    const questionBlock = element('section', 'td-teaching-question');
    exampleBlock.append(element('h4', '', 'Worked example'), example);
    questionBlock.append(element('h4', '', 'Ask the class'), prompt);
    const source = element('a', 'td-teaching-source', 'Open the original course resource ↗');
    source.href = lesson.source;
    source.target = '_blank';
    source.rel = 'noopener';
    detail.append(detailTitle, detailText, exampleBlock, questionBlock, source);
    const annotation = element('aside', 'td-zoom-note');
    const annotationTitle = element('h3', '');
    const annotationText = element('p', '');
    annotation.hidden = true;
    annotation.append(annotationTitle, annotationText);
    const anchors = new Map();
    let activeAnchor, zoomPoint;
    const intro = element('p', 'td-intro', subtitle);
    sheet.append(intro);
    if (layout === 'map') {
      const map = document.createElement('img');
      map.src = 'assets/shaw-district-12-1992.svg?v=20261112-labels';
      map.alt = 'North Carolina District 12, highlighted along the I-85 corridor from the Gastonia area toward Durham.';
      sheet.append(map);
    }
    sheet.append(cards);
    viewport.append(sheet, annotation, detail);
    toolbar.append(heading, controls);
    dialog.append(toolbar, viewport);
    let x = 0, y = 0, scale = 1, fitted = 1, drag, suppressClick = false;
    function draw() {
      sheet.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      readout.textContent = Math.round(scale / fitted * 100) + '%';
      updateAnnotation();
    }
    function updateAnnotation() {
      if (!detail.hidden || scale / fitted < 1.48 || !anchors.size) {
        annotation.hidden = true;
        return;
      }
      const bounds = viewport.getBoundingClientRect();
      const [cx, cy] = zoomPoint || [bounds.width / 2, bounds.height / 2];
      let nearest, distance = Infinity;
      for (const [control, data] of anchors) {
        const rect = control.getBoundingClientRect();
        if (rect.right < bounds.left || rect.left > bounds.right || rect.bottom < bounds.top || rect.top > bounds.bottom) continue;
        const d = Math.hypot(rect.left + rect.width / 2 - bounds.left - cx, rect.top + rect.height / 2 - bounds.top - cy);
        if (d < distance) { nearest = data; distance = d; }
      }
      activeAnchor = nearest;
      annotation.hidden = !nearest;
      if (nearest) {
        annotationTitle.textContent = nearest.name;
        annotationText.textContent = nearest.explanation;
      }
    }
    function fit() {
      fitted = Math.min((viewport.clientWidth - 24) / sheet.offsetWidth, (viewport.clientHeight - 24) / sheet.offsetHeight);
      if (fitted <= 0) return;
      zoomPoint = undefined;
      scale = fitted;
      x = (viewport.clientWidth - sheet.offsetWidth * scale) / 2;
      y = (viewport.clientHeight - sheet.offsetHeight * scale) / 2;
      draw();
    }
    function zoom(factor, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) {
      zoomPoint = [cx, cy];
      const next = Math.max(fitted * .7, Math.min(fitted * 5, scale * factor));
      x = cx - (cx - x) * next / scale;
      y = cy - (cy - y) * next / scale;
      scale = next;
      draw();
    }
    function overview() {
      detail.hidden = true;
      sheet.classList.remove('td-sheet-hidden');
      fit();
      viewport.focus();
    }
    function button(text, action, label = text) {
      const node = element('button', '', text);
      node.type = 'button';
      node.setAttribute('aria-label', label);
      node.addEventListener('click', action);
      return node;
    }
    function showDetail({ name, summary, explanation, index }) {
      detailTitle.textContent = name;
      detailText.textContent = explanation;
      detailSummary.textContent = summary;
      [example.textContent, prompt.textContent] = lesson.sections[index];
      sheet.classList.add('td-sheet-hidden');
      annotation.hidden = true;
      detail.hidden = false;
      detail.scrollTop = 0;
      detail.focus();
    }
    annotation.append(button('Open teaching notes', () => { if (activeAnchor) showDetail(activeAnchor); }));
    function sectionButton([name, summary, explanation], index, className, showSummary = true) {
      const data = { name, summary, explanation, index };
      const card = button('', event => {
        if (suppressClick && event.detail !== 0) return;
        showDetail(data);
      });
      anchors.set(card, data);
      card.className = className;
      card.removeAttribute('aria-label');
      card.append(element('strong', '', name));
      if (showSummary) card.append(element('span', '', summary));
      return card;
    }
    const detailSummary = element('p', 'td-detail-summary');
    detailText.before(detailSummary);
    if (layout === 'iron' || layout === 'venn') {
      cards.insertAdjacentHTML('afterbegin', layout === 'iron' ? ironArtwork : vennArtwork);
      const actors = element('div', 'td-plate-actors');
      sections.forEach((section, index) => actors.append(sectionButton(section, index, 'td-plate-actor', layout === 'venn')));
      cards.append(actors);
      if (layout === 'iron') {
        for (let index = 0; index < ironExchanges.length; index += 2) {
          const edge = element('div', 'td-plate-edge');
          ironExchanges.slice(index, index + 2).forEach((exchange, offset) => {
            const control = sectionButton(exchange, sections.length + index + offset, 'td-edge-label', false);
            control.setAttribute('aria-label', exchange[0] + ', ' + exchange[1]);
            edge.append(control);
          });
          cards.append(edge);
        }
      }
    } else if (key === 'counties' || key === 'seats') {
      cards.classList.add('td-evidence');
      const values = key === 'counties' ? [2340 / 39043 * 100, 100] : [40, 64];
      sections.forEach((section, index) => {
        const control = sectionButton(section, index, 'td-evidence-row');
        if (index < 2) {
          const chart = element('span', key === 'counties' ? 'td-metric-bar' : 'td-unit-grid');
          chart.setAttribute('aria-hidden', 'true');
          if (key === 'counties') chart.style.setProperty('--share', values[index] + '%');
          else for (let cell = 0; cell < 100; cell++) chart.append(element('i', cell < values[index] ? 'td-unit-filled' : ''));
          control.append(chart);
        }
        cards.append(control);
      });
    } else {
      if (art) cards.classList.add('td-illustrated');
      sections.forEach((section, index) => cards.append(sectionButton(section, index, 'td-card')));
    }
    detail.tabIndex = -1;
    const readout = element('output', 'td-readout', '100%');
    const fullscreenTarget = document.documentElement;
    let ownsFullscreen = false;
    const fullscreen = button('Full screen', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else {
          await fullscreenTarget.requestFullscreen();
          ownsFullscreen = true;
        }
      } catch {
        fullscreen.hidden = true;
      }
    });
    fullscreen.hidden = !document.fullscreenEnabled;
    const fullscreenChanged = () => {
      fullscreen.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
      fullscreen.setAttribute('aria-label', fullscreen.textContent);
    };
    controls.append(button('Overview', overview), button('−', () => { if (detail.hidden) zoom(1 / 1.25); }, 'Zoom out'), readout,
      button('+', () => { if (detail.hidden) zoom(1.25); }, 'Zoom in'), fullscreen, button('Close', () => dialog.close()));
    viewport.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (!detail.hidden || event.button !== 0 || annotation.contains(event.target)) return;
      drag = { id: event.pointerId, cx: event.clientX, cy: event.clientY, x, y };
    });
    viewport.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.cx, dy = event.clientY - drag.cy;
      if (!suppressClick && Math.hypot(dx, dy) < 5) return;
      suppressClick = true;
      viewport.setPointerCapture(event.pointerId);
      zoomPoint = undefined;
      x = drag.x + dx;
      y = drag.y + dy;
      draw();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
      viewport.addEventListener(type, () => { drag = undefined; });
    }
    viewport.addEventListener('wheel', event => {
      if (!detail.hidden || event.ctrlKey || event.metaKey || annotation.contains(event.target)) return;
      event.preventDefault();
      const bounds = viewport.getBoundingClientRect();
      zoom(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - bounds.left, event.clientY - bounds.top);
    }, { passive: false });
    viewport.addEventListener('keydown', event => {
      if (event.target !== viewport || !detail.hidden) return;
      const directions = { ArrowLeft: [48, 0], ArrowRight: [-48, 0], ArrowUp: [0, 48], ArrowDown: [0, -48] };
      if (directions[event.key]) {
        const [dx, dy] = directions[event.key];
        zoomPoint = undefined;
        x += dx;
        y += dy;
        draw();
      } else if (event.key === '+' || event.key === '=') zoom(1.25);
      else if (event.key === '-') zoom(1 / 1.25);
      else if (event.key === '0') fit();
      else return;
      event.preventDefault();
    });
    const observer = new ResizeObserver(() => { if (detail.hidden) fit(); });
    dialog.addEventListener('close', () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', fullscreenChanged);
      if (ownsFullscreen && document.fullscreenElement === fullscreenTarget) document.exitFullscreen().catch(() => {});
      dialog.remove();
      trigger.focus();
    }, { once: true });
    document.addEventListener('fullscreenchange', fullscreenChanged);
    fullscreenChanged();
    document.body.append(dialog);
    dialog.showModal();
    fit();
    observer.observe(viewport);
    viewport.focus();
  }

  for (const group of document.querySelectorAll('[data-figures]')) {
    for (const key of group.dataset.figures.split(/\s+/)) {
      const figure = figures[key];
      if (!figure) continue;
      const trigger = element('button', 'td-index-entry');
      trigger.type = 'button';
      trigger.append(element('span', 'td-mini td-mini-' + figure[3]), element('strong', '', figure[0]), element('span', 'td-index-arrow', '↗'));
      trigger.firstElementChild.setAttribute('aria-hidden', 'true');
      trigger.lastElementChild.setAttribute('aria-hidden', 'true');
      trigger.addEventListener('click', () => open(trigger, key));
      group.append(trigger);
    }
  }
})();
