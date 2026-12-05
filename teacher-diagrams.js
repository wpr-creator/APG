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
    checks: ['Checks and Balances', 'The branches have separate jobs, and each can limit how the others exercise power.', [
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
      ['Introduction', 'A member introduces the bill.', 'A representative or senator introduces a bill in their chamber. Revenue bills must originate in the House.'],
      ['Committee review', 'A committee may hold hearings and mark up the bill.', 'Committee members can hear testimony, amend the text during markup, and vote to report the bill to the full chamber. A bill may stop in committee.'],
      ['First chamber', 'Members debate, amend, and vote.', 'If the bill passes, it goes to the other chamber. The House and Senate each apply their own rules for debate and amendments.'],
      ['Other chamber', 'The second chamber considers the bill.', 'If it passes the identical text, Congress can send it to the president. If it passes a different version, the chambers must resolve their differences.'],
      ['Resolve differences', 'The chambers agree on one version.', 'A conference committee can negotiate a compromise. The chambers can also exchange amendments to resolve differences.'],
      ['Final approval', 'Both chambers approve identical text.', 'If a compromise changes the bill, both chambers must approve the resulting text before it can go to the president.'],
      ['President', 'The president can sign or veto.', 'Congress can override a regular veto with two-thirds of each chamber. The ten-day rule, excluding Sundays, governs when an unsigned bill becomes law or a pocket veto occurs.']
    ], 'flow'],
    budget: ['The Federal Budget Process', 'The president proposes a budget. Congress controls federal spending through law.', [
      ['President proposes', 'The administration sends a budget request.', 'The Office of Management and Budget coordinates agency requests and helps assemble the president’s proposal.'],
      ['Congress sets priorities', 'Budget and appropriations serve different purposes.', 'A budget resolution sets a congressional framework. Appropriations laws provide budget authority for discretionary programs.'],
      ['Agencies implement', 'Agencies spend within legal limits.', 'Agencies carry out programs under appropriations and other spending laws. Congress oversees how funds are used.']
    ], 'flow'],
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
      <pattern id="td-iron-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0v9" stroke="#777" stroke-width="1"/></pattern>
      <marker id="td-iron-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#242424"/></marker>
    </defs>
    <path d="M462 25 95 334H829Z" fill="url(#td-iron-hatch)" opacity=".32"/>
    <g fill="none" stroke="#242424" stroke-width="3" marker-start="url(#td-iron-tip)" marker-end="url(#td-iron-tip)">
      <path d="M383 81 136 292" marker-end="url(#td-iron-tip)"/><path d="M541 81 788 292" marker-end="url(#td-iron-tip)"/><path d="M224 334H700" marker-end="url(#td-iron-tip)"/>
    </g>
  </svg>`;

  const vennArtwork = `<svg class="td-plate-art" viewBox="0 0 924 420" aria-hidden="true">
    <defs>
      <clipPath id="td-venn-left"><circle cx="368" cy="202" r="185"/></clipPath>
      <mask id="td-venn-only-left"><circle cx="368" cy="202" r="185" fill="#fff"/><circle cx="556" cy="202" r="185" fill="#000"/></mask>
      <mask id="td-venn-only-right"><circle cx="556" cy="202" r="185" fill="#fff"/><circle cx="368" cy="202" r="185" fill="#000"/></mask>
      <pattern id="td-venn-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v8" stroke="#5e5e5e" stroke-width="1"/></pattern>
      <pattern id="td-venn-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="#676767"/></pattern>
    </defs>
    <circle cx="368" cy="202" r="185" fill="url(#td-venn-hatch)" opacity=".45"/>
    <circle cx="556" cy="202" r="185" fill="url(#td-venn-dots)" opacity=".55"/>
    <circle cx="556" cy="202" r="185" fill="#dedede" clip-path="url(#td-venn-left)"/>
    <circle class="td-venn-spot td-venn-spot-national" cx="368" cy="202" r="185" mask="url(#td-venn-only-left)"/>
    <circle class="td-venn-spot td-venn-spot-shared" cx="556" cy="202" r="185" clip-path="url(#td-venn-left)"/>
    <circle class="td-venn-spot td-venn-spot-state" cx="556" cy="202" r="185" mask="url(#td-venn-only-right)"/>
    <circle cx="368" cy="202" r="185" fill="none" stroke="#222" stroke-width="2.5"/>
    <circle cx="556" cy="202" r="185" fill="none" stroke="#222" stroke-width="2.5"/>
  </svg>`;

  function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  // Positions share the same 924 × 420 coordinates as the arrows and labels.
  const conceptMaps = {
    checks: {
      nodes: [[170, 315], [462, 72], [754, 315]],
      paths: ['M224 263L363 116', 'M560 116L700 263', 'M295 315H627'],
      labels: [[462, 20, 'Article II · Executive'], [170, 383, 'Article I · Legislative'], [754, 383, 'Article III · Judicial'], [218, 163, 'President vetoes · Congress can override'], [699, 158, 'President nominates · courts review executive actions'], [463, 272, 'Senate confirms · courts review laws']]
    },
    executive: {
      nodes: [[462, 72], [230, 312], [694, 312]],
      paths: ['M462 119V183H230V250', 'M462 119V183H694V250'],
      labels: [[462, 20, 'Article II · Executive power'], [230, 210, 'Advice and coordination'], [694, 210, 'Administration and enforcement'], [230, 385, 'White House Office · OMB'], [694, 402, '15 departments plus other agencies']]
    },
    network: {
      nodes: [[145, 205], [462, 205], [779, 205]],
      paths: ['M267 186Q332 103 390 156', 'M389 247Q325 302 267 237', 'M657 186Q589 103 534 156', 'M535 247Q592 302 657 237'],
      labels: [[244, 73, 'Agencies · lawmakers · states'], [682, 73, 'Advocates · experts · industry'],
        [462, 360, 'Participants and alliances can change']]
    },
    chambers: {
      nodes: [[230, 95], [462, 314], [694, 95]],
      paths: ['M230 147V235H397V261', 'M694 147V235H527V261'],
      labels: [[230, 192, 'Population-based seats'], [694, 192, 'Equal state representation'],
        [462, 374, 'Same text passes both chambers']]
    },
    leadership: {
      nodes: [[230, 94], [694, 94], [462, 314]],
      paths: ['M230 145V246H393V264', 'M694 145V246H531V264'],
      labels: [[230, 194, 'Speaker · party leaders · whips'], [694, 194, 'Floor leaders · whips'],
        [462, 373, 'Hearings · revision · oversight']]
    },
    bill: {
      nodes: [[115, 94], [346, 94], [577, 94], [808, 94], [808, 300], [577, 300], [346, 300]],
      paths: ['M216 94H239', 'M447 94H470', 'M678 94H701',
        'M808 138V250', 'M707 300H686', 'M476 300H455', 'M707 134V217H346V249'],
      labels: [[802, 190, 'Different texts'], [495, 214, 'Identical text → presentment'],
        [115, 300, 'Override a veto: 2/3 in each chamber']]
    },
    budget: {
      nodes: [[145, 117], [462, 117], [779, 117]],
      paths: ['M275 117H327', 'M592 117H644', 'M779 174V295H145V175'],
      labels: [[145, 215, 'Budget request'], [462, 215, 'Resolution → appropriations'],
        [779, 215, 'Spend under law'], [462, 319, 'Oversight informs the next budget']]
    },
    amendment: {
      nodes: [[146, 205], [462, 205], [779, 205]],
      paths: ['M276 191C312 53 345 53 383 155', 'M276 220C312 354 344 354 383 255',
        'M541 155C580 53 610 53 648 191', 'M541 255C580 354 611 354 648 220'],
      labels: [[333, 67, '2/3 of both houses'], [330, 348, 'Convention on 2/3 of states’ applications'],
        [590, 67, '3/4 of state legislatures'], [602, 379, '3/4 of state conventions']]
    }
  };
  // Connector order follows the paths in each map. Each step can light up multiple routes.
  const traceRoutes = {
    iron: [[0, 1], [0, 2], [1, 2], [0], [0], [1], [1], [2], [2]],
    checks: [[0, 2], [0, 1], [1, 2]],
    executive: [[0, 1], [0], [1]],
    network: [[0, 1], [0, 1, 2, 3], [2, 3]],
    chambers: [[0], [0, 1], [1]],
    leadership: [[0], [1], [0, 1]],
    bill: [[0], [1], [2], [3, 6], [4], [5], []],
    budget: [[0], [1], [2]],
    amendment: [[0, 1], [2, 3], [2, 3]]
  };
  const processFigures = new Set(['bill', 'budget', 'amendment']);

  function open(trigger, key) {
    const [title, subtitle, sections, layout] = figures[key];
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
    const cards = element('div', 'td-cards');
    const detail = element('aside', 'td-detail td-inline-notes');
    detail.setAttribute('aria-label', 'Teaching details');
    const detailTitle = element('h3', '');
    const detailText = element('ul', 'td-region-labels');
    detail.hidden = true;
    detail.append(detailTitle, detailText);
    const anchors = new Map();
    let zoomPoint, detailAnchor, selectedAnchor, dismissed = false;
    const intro = element('p', 'td-intro', subtitle);
    sheet.append(intro);
    sheet.append(cards);
    const world = element('div', 'td-world');
    const leader = element('div', 'td-note-leader');
    leader.hidden = true;
    leader.setAttribute('aria-hidden', 'true');
    world.append(sheet, leader, detail);
    viewport.append(world);
    toolbar.append(heading, controls);
    const traceFooter = element('div', 'td-trace-footer');
    const traceCaption = element('p', 'td-trace-caption');
    traceCaption.setAttribute('aria-live', 'polite');
    traceFooter.append(traceCaption);
    traceFooter.hidden = true;
    dialog.append(toolbar, viewport, traceFooter);
    let x = 0, y = 0, scale = 1, fitted = 1, drag, suppressClick = false;
    function positionWorld() {
      world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    }
    let gestureTimer, frame, camera;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function draw(reveal = false, animate = false) {
      if (frame) cancelAnimationFrame(frame);
      frame = undefined;
      const prior = animate && !motion.matches ? getComputedStyle(world).transform : '';
      camera?.cancel();
      camera = undefined;
      if (reveal) {
        positionWorld();
        updateAnnotation(true);
      }
      // Keep a strip of the diagram or its connected notes within reach.
      const margin = Math.min(72, viewport.clientWidth / 4, viewport.clientHeight / 4);
      const minX = detail.hidden ? 0 : Math.min(0, detail.offsetLeft);
      const minY = detail.hidden ? 0 : Math.min(0, detail.offsetTop);
      const maxX = detail.hidden ? sheet.offsetWidth : Math.max(sheet.offsetWidth, detail.offsetLeft + detail.offsetWidth);
      const maxY = detail.hidden ? sheet.offsetHeight : Math.max(sheet.offsetHeight, detail.offsetTop + detail.offsetHeight);
      x = Math.max(margin - maxX * scale, Math.min(viewport.clientWidth - margin - minX * scale, x));
      y = Math.max(margin - maxY * scale, Math.min(viewport.clientHeight - margin - minY * scale, y));
      positionWorld();
      readout.textContent = Math.round(scale / fitted * 100) + '%';
      if (prior && prior !== 'none' && world.animate) {
        camera = world.animate([{ transform: prior }, { transform: world.style.transform }], {
          duration: 180, easing: 'cubic-bezier(.22,.61,.36,1)'
        });
      }
    }
    function drawGesture() {
      if (!frame) frame = requestAnimationFrame(() => draw());
    }
    function settleGesture() {
      clearTimeout(gestureTimer);
      gestureTimer = setTimeout(() => draw(true, true), 125);
    }
    function updateAnnotation(reveal = false) {
      const bounds = viewport.getBoundingClientRect();
      const [cx, cy] = zoomPoint || [bounds.width / 2, bounds.height / 2];
      let nearest = !dismissed && (selectedAnchor || detailAnchor);
      if (!dismissed && !selectedAnchor && scale / fitted < 1.24) nearest = undefined;
      else if (reveal && !dismissed && !selectedAnchor) {
        let distance = Infinity;
        for (const control of anchors.keys()) {
          const rect = control.getBoundingClientRect();
          if (rect.right < bounds.left || rect.left > bounds.right || rect.bottom < bounds.top || rect.top > bounds.bottom) continue;
          const dx = Math.max(rect.left - bounds.left - cx, cx - (rect.right - bounds.left), 0);
          const dy = Math.max(rect.top - bounds.top - cy, cy - (rect.bottom - bounds.top), 0);
          const d = Math.hypot(dx, dy);
          if (d < distance) { nearest = control; distance = d; }
        }
      }
      if (!nearest) {
        detail.hidden = leader.hidden = true;
        detailAnchor?.classList.remove('td-note-anchor');
        detailAnchor = undefined;
        return;
      }
      const changed = detailAnchor !== nearest;
      if (changed) {
        detailAnchor?.classList.remove('td-note-anchor');
        detailAnchor = nearest;
        nearest.classList.add('td-note-anchor');
        const { name, summary, explanation } = anchors.get(nearest);
        detailTitle.textContent = name;
        const labels = explanation.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [explanation];
        detailText.replaceChildren(...Array.from(labels, part => element('li', '', part.trim())));
        detailSummary.textContent = summary;
      }
      detail.hidden = leader.hidden = false;
      const region = nearest.getBoundingClientRect();
      const canvas = world.getBoundingClientRect();
      const ax = ((region.left + region.right) / 2 - canvas.left) / scale;
      const ay = ((region.top + region.bottom) / 2 - canvas.top) / scale;
      const vertical = bounds.width < 740;
      const left = ax < sheet.offsetWidth / 2;
      const gap = 26;
      const outerEdge = left ? region.right - canvas.left : canvas.left + sheet.offsetWidth * scale - region.left;
      const distanceToEdge = outerEdge / scale + gap;
      const screenWidth = vertical ? bounds.width - 32 :
        Math.min(bounds.width * .39, 880, Math.max(320, bounds.width - distanceToEdge * scale - 42));
      const screenFont = Math.max(15, Math.min(screenWidth / 27, bounds.height / 39, 34));
      const width = screenWidth / scale;
      detail.style.width = width + 'px';
      detail.style.fontSize = screenFont / scale + 'px';
      const height = detail.offsetHeight;
      const noteX = vertical ? ax - width / 2 : left ? -width - gap : sheet.offsetWidth + gap;
      const noteY = vertical ? sheet.offsetHeight + gap : ay - Math.min(40, height / 2);
      detail.style.left = noteX + 'px';
      detail.style.top = noteY + 'px';
      // Run the leader behind the diagram so it never strikes through a label.
      leader.style.left = (vertical ? ax : Math.min(ax, left ? noteX + width : noteX)) + 'px';
      leader.style.top = ay + 'px';
      leader.style.width = (vertical ? 1 : Math.abs(ax - (left ? noteX + width : noteX))) + 'px';
      leader.style.height = (vertical ? noteY - ay : 1) + 'px';
      if (reveal && changed) {
        const padding = 16;
        if (x + (noteX + width) * scale > bounds.width - padding) x = bounds.width - padding - (noteX + width) * scale;
        if (x + noteX * scale < padding) x = padding - noteX * scale;
        if (y + noteY * scale < padding) y = padding - noteY * scale;
        if (y + (noteY + height) * scale > bounds.height - padding) {
          y = Math.max(padding - noteY * scale, bounds.height - padding - (noteY + height) * scale);
        }
      }
    }
    function clearSelection() {
      selectedAnchor = undefined;
      dismissed = false;
    }
    function fit() {
      clearTimeout(gestureTimer);
      fitted = Math.min((viewport.clientWidth - 24) / sheet.offsetWidth, (viewport.clientHeight - 24) / sheet.offsetHeight);
      if (fitted <= 0) return;
      clearSelection();
      detailAnchor?.classList.remove('td-note-anchor');
      detailAnchor = undefined;
      detail.hidden = leader.hidden = true;
      zoomPoint = undefined;
      scale = fitted;
      x = (viewport.clientWidth - sheet.offsetWidth * scale) / 2;
      y = (viewport.clientHeight - sheet.offsetHeight * scale) / 2;
      draw();
    }
    function zoom(factor, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2, continuous = false) {
      clearSelection();
      zoomPoint = [cx, cy];
      const next = Math.max(fitted * .7, Math.min(fitted * 5, scale * factor));
      x = cx - (cx - x) * next / scale;
      y = cy - (cy - y) * next / scale;
      scale = next;
      if (continuous) {
        drawGesture();
        settleGesture();
      } else {
        clearTimeout(gestureTimer);
        draw(true, true);
      }
    }
    function overview() {
      clearTrace();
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
    let traceIndex = -1;
    function traceStep(index, animate = true) {
      const targets = [...anchors.keys()];
      if (index < 0 || index >= targets.length) return;
      traceIndex = index;
      const current = targets[index];
      const { name, summary } = anchors.get(current);
      dismissed = true;
      selectedAnchor = undefined;
      clearTimeout(gestureTimer);
      draw(true);
      targets.forEach((target, i) => target.setAttribute('aria-pressed', String(i === index)));
      sheet.classList.add('td-tracing');
      sheet.dataset.trace = index;
      const paths = [...sheet.querySelectorAll(key === 'iron' ? '.td-plate-art g > path' : '.td-plate-art > path[marker-end]')];
      paths.forEach((path, j) => {
        const active = traceRoutes[key]?.[index]?.includes(j) ?? false;
        path.classList.toggle('td-trace-active', active);
        path.getAnimations?.().forEach(animation => animation.cancel());
        if (active && animate && !motion.matches && path.animate) {
          const length = path.getTotalLength();
          path.animate([
            { strokeDasharray: length + ' ' + length, strokeDashoffset: length },
            { strokeDasharray: length + ' ' + length, strokeDashoffset: 0 }
          ], { duration: 420, easing: 'ease-out' });
        }
      });
      traceCaption.textContent = name + ' · ' + summary;
      traceFooter.hidden = false;
      if (processFigures.has(key)) {
        tracePrevious.disabled = index === 0;
        traceNext.textContent = index === targets.length - 1 ? 'Start over ↺' : 'Next →';
      }
    }
    function clearTrace() {
      traceIndex = -1;
      delete sheet.dataset.trace;
      sheet.classList.remove('td-tracing');
      for (const target of anchors.keys()) target.setAttribute('aria-pressed', 'false');
      traceFooter.hidden = true;
      if (processFigures.has(key)) traceNext.textContent = 'Start steps';
    }
    function sectionButton([name, summary, explanation], className, showSummary = true) {
      const data = { name, summary, explanation };
      const card = button('', event => {
        if (suppressClick && event.detail !== 0) return;
        traceStep([...anchors.keys()].indexOf(card));
      });
      anchors.set(card, data);
      card.className = className;
      card.removeAttribute('aria-label');
      card.setAttribute('aria-pressed', 'false');
      card.append(element('strong', '', name));
      if (showSummary) card.append(element('span', '', summary));
      return card;
    }
    const detailSummary = element('p', 'td-detail-summary');
    detailText.before(detailSummary);
    if (layout === 'iron' || layout === 'venn') {
      cards.insertAdjacentHTML('afterbegin', layout === 'iron' ? ironArtwork : vennArtwork);
      const actors = element('div', 'td-plate-actors');
      sections.forEach(section => actors.append(sectionButton(section, 'td-plate-actor', layout === 'venn')));
      cards.append(actors);
      if (layout === 'iron') {
        for (let index = 0; index < ironExchanges.length; index += 2) {
          const edge = element('div', 'td-plate-edge');
          ironExchanges.slice(index, index + 2).forEach(exchange => {
            const control = sectionButton(exchange, 'td-edge-label', false);
            control.setAttribute('aria-label', exchange[0] + ', ' + exchange[1]);
            edge.append(control);
          });
          cards.append(edge);
        }
      }
    } else {
      const map = conceptMaps[key];
      cards.classList.add('td-concept-map');
      const ns = 'http://www.w3.org/2000/svg';
      const artwork = document.createElementNS(ns, 'svg');
      artwork.setAttribute('class', 'td-plate-art');
      artwork.setAttribute('viewBox', '0 0 924 420');
      artwork.setAttribute('aria-hidden', 'true');
      artwork.innerHTML = '<defs><marker id="td-map-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#242424"/></marker></defs>';
      for (const direction of map.paths) {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', direction);
        path.setAttribute('marker-end', 'url(#td-map-tip)');
        if (key === 'checks') path.setAttribute('marker-start', 'url(#td-map-tip)');
        artwork.append(path);
      }
      cards.append(artwork);
      function place(node, left, top) {
        node.style.left = left / 9.24 + '%';
        node.style.top = top / 4.2 + '%';
        cards.append(node);
      }
      map.labels.forEach(([left, top, label]) => place(element('span', 'td-map-label', label), left, top));
      sections.forEach((section, index) => place(sectionButton(section, 'td-map-node', false), ...map.nodes[index]));
    }
    const dismiss = button('×', () => {
      const target = detailAnchor;
      dismissed = true;
      draw(true);
      target?.focus({ preventScroll: true });
    }, 'Close teaching details');
    dismiss.className = 'td-note-close';
    detail.prepend(dismiss);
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
    const reset = button('Fit', overview);
    const tracePrevious = button('← Previous', () => traceStep(traceIndex - 1), 'Previous step');
    const traceNext = button('Start steps', () => traceStep((traceIndex + 1) % anchors.size));
    traceNext.removeAttribute('aria-label');
    if (processFigures.has(key)) {
      traceFooter.append(tracePrevious);
      controls.append(traceNext);
    }
    traceFooter.append(button('Clear', clearTrace, 'Clear visual highlight'));
    const zoomControls = element('div', 'td-zoom-controls');
    zoomControls.append(button('−', () => zoom(1 / 1.25), 'Zoom out'), readout, button('+', () => zoom(1.25), 'Zoom in'), reset);
    controls.append(zoomControls, fullscreen, button('Library', () => dialog.close(), 'Back to library'));
    const pointers = new Map();
    function pinchOrigin() {
      if (pointers.size !== 2) return;
      const [a, b] = pointers.values();
      const bounds = viewport.getBoundingClientRect();
      return {
        cx: (a.cx + b.cx) / 2 - bounds.left,
        cy: (a.cy + b.cy) / 2 - bounds.top,
        distance: Math.hypot(a.cx - b.cx, a.cy - b.cy)
      };
    }
    viewport.addEventListener('pointerdown', event => {
      if (event.button !== 0 || detail.contains(event.target) || pointers.size >= 2) return;
      if (!pointers.size) suppressClick = false;
      pointers.set(event.pointerId, { cx: event.clientX, cy: event.clientY });
      drag = { id: event.pointerId, cx: event.clientX, cy: event.clientY, x, y };
      if (pointers.size === 2) {
        suppressClick = true;
        for (const id of pointers.keys()) viewport.setPointerCapture(id);
      }
    });
    viewport.addEventListener('pointermove', event => {
      if (!pointers.has(event.pointerId)) return;
      const prior = pinchOrigin();
      pointers.set(event.pointerId, { cx: event.clientX, cy: event.clientY });
      const next = pinchOrigin();
      if (prior && next) {
        x += next.cx - prior.cx;
        y += next.cy - prior.cy;
        zoom(Math.max(1, next.distance) / Math.max(1, prior.distance), next.cx, next.cy, true);
        return;
      }
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.cx, dy = event.clientY - drag.cy;
      if (!suppressClick && Math.hypot(dx, dy) < 5) return;
      suppressClick = true;
      if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
      zoomPoint = undefined;
      x = drag.x + dx;
      y = drag.y + dy;
      drawGesture();
    });
    function endPointer(event) {
      if (!pointers.delete(event.pointerId)) return;
      const [remaining] = pointers;
      drag = remaining ? { id: remaining[0], ...remaining[1], x, y } : undefined;
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) viewport.addEventListener(type, endPointer);
    viewport.addEventListener('pointerleave', event => {
      if (!viewport.hasPointerCapture(event.pointerId)) endPointer(event);
    });
    viewport.addEventListener('wheel', event => {
      if (event.ctrlKey || event.metaKey || detail.contains(event.target)) return;
      event.preventDefault();
      const bounds = viewport.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;
      const delta = Math.max(-90, Math.min(90, event.deltaY * unit));
      zoom(Math.exp(-delta * .002), event.clientX - bounds.left, event.clientY - bounds.top, true);
    }, { passive: false });
    viewport.addEventListener('keydown', event => {
      if (event.target !== viewport) return;
      const directions = { ArrowLeft: [48, 0], ArrowRight: [-48, 0], ArrowUp: [0, 48], ArrowDown: [0, -48] };
      if (directions[event.key]) {
        const [dx, dy] = directions[event.key];
        zoomPoint = undefined;
        x += dx;
        y += dy;
        draw();
      } else if (event.key === '+' || event.key === '=') zoom(1.25);
      else if (event.key === '-') zoom(1 / 1.25);
      else if (event.key === '0') overview();
      else return;
      event.preventDefault();
    });
    const observer = new ResizeObserver(() => { if (traceIndex < 0) fit(); });
    dialog.addEventListener('close', () => {
      observer.disconnect();
      clearTimeout(gestureTimer);
      if (frame) cancelAnimationFrame(frame);
      camera?.cancel();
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
