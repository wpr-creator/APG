(() => {
  const $ = id => document.getElementById(id);
  const branches = {
    congress:{name:'Congress',x:110,y:410,default:'override'},
    president:{name:'President',x:320,y:86,default:'veto'},
    courts:{name:'Federal courts',x:530,y:410,default:'review-law'}
  };
  const constitution = 'https://constitution.congress.gov/constitution/';
  // Each path points from the institution acting to the one receiving the action.
  const scenarios = {
    veto:{from:'president',to:'congress',path:'M254 139 Q102 181 100 352',label:'Veto',labelPosition:.35,title:'A president vetoes a bill',source:constitution+'article-1/',steps:[
      ['Congress passes the bill','The House and Senate pass the same text and send it to the president.','send-bill'],
      ['The president returns it','In a regular veto, the president sends the bill and objections back to the chamber where it began.','veto'],
      ['Congress can reconsider','The bill can still become law if two-thirds of those voting in each chamber vote to override, with a quorum present.','override']
    ]},
    override:{from:'congress',to:'president',path:'M138 352 Q176 233 287 142',label:'Override|veto',labelPosition:.29,title:'Congress attempts an override',source:constitution+'article-1/',steps:[
      ['The veto comes back','The president returns the bill with objections. Neither chamber is required to vote again.','veto'],
      ['Both chambers must agree','The chamber where the bill began votes first. If it reaches two-thirds, the other chamber then votes.','override'],
      ['The threshold decides','If both chambers reach two-thirds of those voting, with a quorum present, the bill becomes law despite the veto. Otherwise, the override fails.','override']
    ]},
    nomination:{from:'president',to:'courts',path:'M386 139 Q538 181 540 352',label:'Nominate|judges',labelPosition:.32,title:'A president nominates a judge',source:constitution+'article-2/',steps:[
      ['A federal judgeship opens','The president selects a nominee for an Article III court and sends the nomination to the Senate.','send-nomination'],
      ['The Senate considers the nomination','The Senate can give or withhold its consent. The House does not vote on judicial confirmation.','senate-consent'],
      ['The president can appoint','If the Senate consents, the president can appoint the judge. The judge may then decide cases independently.','nomination']
    ]},
    confirmation:{from:'congress',to:'courts',path:'M209 390 Q320 308 430 390',label:'Confirm judges',labelPosition:.5,title:'The Senate weighs confirmation',source:constitution+'article-2/',steps:[
      ['The president sends a nomination','The president sends the nomination to the Senate for its consent.','send-nomination'],
      ['The Senate can consent','The Senate can vote to confirm or reject the nominee, or leave the nomination without a vote.','senate-consent'],
      ['Consent opens the way to appointment','Confirmation lets the president complete the appointment. It does not give the Senate control over how the judge rules.','nomination']
    ]},
    'review-law':{from:'courts',to:'congress',path:'M430 427 Q320 504 209 427',label:'Review federal|laws',labelPosition:.5,title:'A court reviews a federal law',source:'cases/marbury-v-madison.html',steps:[
      ['A dispute reaches a court','A party in a case argues that a federal statute conflicts with the Constitution.','courts'],
      ['The court weighs the conflict','If the Constitution and the law conflict, the court applies the Constitution. This is judicial review.','review-law'],
      ['Lawmakers can respond','Congress may revise the law to address the constitutional problem. Passing the same text again does not resolve the conflict.','congress']
    ]},
    'review-action':{from:'courts',to:'president',path:'M502 352 Q464 233 353 142',label:'Review executive|actions',labelPosition:.50,title:'A court reviews executive action',source:constitution+'article-3/',steps:[
      ['An executive action is challenged','A party brings a case arguing that an executive action exceeds statutory or constitutional limits.','courts'],
      ['The court decides the legal issue','A court with jurisdiction may block unlawful action through an appropriate remedy. The details depend on the case.','review-action'],
      ['The executive can respond','The administration may appeal or revise its action to address the ruling.','president']
    ]},
    impeachment:{from:'congress',to:'courts',path:'M207 361 Q320 230 433 361',label:'Impeach and|remove judges',labelPosition:.5,title:'Congress can remove a federal judge',source:constitution+'article-1/',steps:[
      ['The House considers charges','A majority vote in the House can impeach a federal judge. Impeachment brings charges.','congress'],
      ['The Senate holds a trial','Conviction requires two-thirds of senators present.','congress'],
      ['Conviction removes the judge','Removal follows conviction. An unpopular ruling does not itself end a judge’s tenure.','impeachment']
    ]},
    funding:{from:'congress',to:'president',path:'M186 352 Q229 217 321 144',label:'Agency|funding',labelPosition:.70,title:'Congress controls agency funding',source:constitution+'article-1/',steps:[
      ['The executive proposes a program','The administration may ask Congress to fund a new program.','request-funding'],
      ['Congress decides on appropriations','Congress can grant, limit, or decline funding through the legislative process.','funding'],
      ['Agencies spend within the law','An agency must follow the limits Congress enacted when it spends public funds.','president']
    ]}
  };

  const storyRoutes = {
    'send-bill': {from:'congress', to:'president', path:'M138 352 Q176 233 287 142'},
    'send-nomination': {from:'president', to:'congress', path:'M254 139 Q102 181 100 352'},
    'senate-consent': {from:'congress', to:'president', path:'M138 352 Q176 233 287 142'},
    'request-funding': {from:'president', to:'congress', path:'M254 139 Q102 181 100 352'}
  };

  const groups = [
    {title:'Congress and the president', color:'#28685c', checks:{
      veto:'The president returns a bill with objections.',
      override:'Congress can override with a two-thirds vote in each chamber.',
      funding:'Congress controls agency funding and spending.'
    }},
    {title:'The president and the courts', color:'#963f2d', checks:{
      nomination:'The president selects nominees for federal judgeships.',
      'review-action':'Federal courts can block unlawful executive actions.'
    }},
    {title:'Congress and the courts', color:'#465484', checks:{
      confirmation:'The Senate can approve or reject judicial nominees.',
      'review-law':'Federal courts can decline to apply unconstitutional laws.',
      impeachment:'The House impeaches. Senate conviction removes the judge.'
    }}
  ];
  // Order follows the corresponding arrows on the Unit 2 worksheet.
  const checkNumbers = ['veto','override','funding','nomination','review-action','confirmation','impeachment','review-law'];
  const groupByCheck = new Map();
  const reference = $('scenario-list');
  const legend = $('pair-legend');
  for (const group of groups) {
    const key = document.createElement('li');
    key.style.setProperty('--pair-color',group.color);
    key.textContent = group.title;
    legend.append(key);
    const section = document.createElement('section');
    section.style.setProperty('--pair-color',group.color);
    const heading = document.createElement('h3');
    heading.textContent = group.title;
    const list = document.createElement('ul');
    section.append(heading,list);
    reference.append(section);
    for (const [key,summary] of Object.entries(group.checks)) groupByCheck.set(key,{group,list,summary});
  }

  const svg = $('branch-map');
  const ns = 'http://www.w3.org/2000/svg';
  function graphic(tag, attrs) {
    const element = document.createElementNS(ns, tag);
    for (const [name,value] of Object.entries(attrs)) element.setAttribute(name,value);
    return element;
  }
  // Line drawings share the course palette and distinguish each institution by its silhouette.
  const buildings = {
    congress: 'M-68 28H68M-64 24H64V5H33V-3H19V-12H-19V-3H-33V5H-64ZM-19 -12V-18H19V-12M-16 -18C-16 -39 16 -39 16 -18M0 -34V-46M0 -45H12V-39H0M-12 -15V22M-4 -15V22M4 -15V22M12 -15V22M-55 10V20M-45 10V20M-35 10V20M35 10V20M45 10V20M55 10V20',
    president: 'M-68 28H68M-62 24V-12H-24M24 -12H62V24M-65 -12H-26M26 -12H65M-33 -11L0 -31L33 -11ZM-27 -8H27M-23 -7V23M-12 -7V23M12 -7V23M23 -7V23M-5 24V8H5V24M0 -31V-45M0 -44H13V-38H0M-53 -4H-44V5H-53ZM-39 -4H-30V5H-39ZM30 -4H39V5H30ZM44 -4H53V5H44ZM-53 10H-44V19H-53ZM44 10H53V19H44Z',
    courts: 'M-68 28H68M-62 23H62M-57 18H57M-57 -16L0 -43L57 -16ZM-53 -11H53M-51 18V-10M-39 18V-10M-27 18V-10M-15 18V-10M15 18V-10M27 18V-10M39 18V-10M51 18V-10M-6 18V0H6V18M-20 -21L0 -31L20 -21Z'
  };
  const defs = graphic('defs',{});
  for (const [id,fill] of [['arrow-head','#66796f'],['active-head','#a9442e'], ...groups.map((group,i) => ['pair-head-'+i, group.color])]) {
    const marker = graphic('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:14,markerHeight:14,orient:'auto',markerUnits:'userSpaceOnUse'});
    marker.append(graphic('path',{d:'M0 0 L10 5 L0 10 Z',fill}));
    defs.append(marker);
  }
  svg.append(defs);
  const edges = new Map(), nodes = new Map(), choices = new Map();
  for (const [id,scenario] of Object.entries(scenarios)) {
    const choice = document.createElement('a');
    choice.href = '#'+id;
    const number = checkNumbers.indexOf(id) + 1;
    choice.textContent = number + '. ' + scenario.title;
    const {group,list,summary} = groupByCheck.get(id);
    const item = document.createElement('li');
    const description = document.createElement('p');
    description.textContent = summary;
    item.append(choice,description);
    list.append(item);
    choices.set(id,choice);
    if (!scenario.path) continue;
    const edge = graphic('a',{href:'#'+id,class:'map-edge','aria-label':number + '. ' + branches[scenario.from].name+' to '+branches[scenario.to].name+' · '+scenario.title});
    edge.style.setProperty('--pair-color',group.color);
    edge.append(graphic('path',{d:scenario.path,class:'edge-hit'}),graphic('path',{d:scenario.path,class:'edge-line',pathLength:1,'marker-end':'url(#arrow-head)'}));
    edge.append(graphic('path',{d:scenario.path,class:'edge-pulse',pathLength:1,'aria-hidden':'true'}));
    svg.append(edge);
    const line = edge.querySelector('.edge-line');
    const {x,y} = line.getPointAtLength(line.getTotalLength() * scenario.labelPosition);
    const badge = graphic('circle',{cx:x,cy:y,r:19,class:'edge-badge','aria-hidden':'true'});
    const label = graphic('text',{x,y,class:'edge-caption','text-anchor':'middle','dominant-baseline':'central','aria-hidden':'true'});
    label.textContent = number;
    edge.append(badge,label);
    edges.set(id,edge);
  }
  const storyEdge = graphic('g', {class:'map-edge story-edge', 'aria-hidden':'true'});
  const storyLine = graphic('path', {class:'edge-line', pathLength:1, 'marker-end':'url(#active-head)'});
  const storyPulse = graphic('path', {class:'edge-pulse', pathLength:1});
  storyEdge.append(storyLine, storyPulse);
  storyEdge.style.display = 'none';
  svg.append(storyEdge);
  for (const [id,branch] of Object.entries(branches)) {
    const node = graphic('a',{href:'#'+branch.default,class:'map-node','aria-label':branch.name+' · explore a check'});
    node.append(graphic('rect',{x:branch.x-97,y:branch.y-63,width:194,height:117,rx:4}));
    node.append(graphic('path',{d:buildings[id],transform:'translate('+branch.x+' '+(branch.y-12)+')',class:'building-art','aria-hidden':'true'}));
    const label = graphic('text',{x:branch.x,y:branch.y+38,'text-anchor':'middle'});
    label.textContent = branch.name;
    node.append(label);
    svg.append(node);
    nodes.set(id,node);
  }

  let id, position = 0, timer = null, paused = false, completed = false;
  const play = $('play');
  function stop() {
    clearTimeout(timer);
    timer = null;
    paused = false;
    play.textContent = completed ? 'Replay sequence' : 'Play sequence';
  }

  function advance() {
    timer = setTimeout(() => {
      if (position === scenarios[id].steps.length - 1) {
        completed = true;
        stop();
        $('step-number').textContent = 'Sequence complete · ' + scenarios[id].steps.length + ' steps';
        return;
      }
      position++;
      render();
      advance();
    }, 5500);
  }
  let stepMotion;
  function render() {
    const overview = id === 'all-checks';
    svg.classList.toggle('is-overview',overview);
    $('all-checks').hidden = overview;
    legend.hidden = !overview;
    $('scenario-title').hidden = overview;
    $('scenario-step').hidden = overview;
    const steps = overview ? [['','']] : scenarios[id].steps;
    const [heading,description,action] = steps[position];
    const transfer = storyRoutes[action];
    const direction = scenarios[action] ?? transfer;
    const initiatingBranch = direction?.from ?? (branches[action] ? action : null);
    storyEdge.classList.remove('is-acting');
    storyEdge.style.display = transfer ? '' : 'none';
    if (transfer) {
      storyEdge.classList.add('is-active');
      storyLine.setAttribute('d', transfer.path);
      storyPulse.setAttribute('d', transfer.path);
    }
    $('scenario-title').textContent = overview ? '' : (checkNumbers.indexOf(id) + 1) + '. ' + scenarios[id].label.replace('|',' ');
    $('scenario-summary').textContent = overview ? '' : groupByCheck.get(id).summary;
    $('scenario-summary').hidden = overview;
    $('scenario-direction').textContent = direction ? branches[direction.from].name+' → '+branches[direction.to].name : initiatingBranch ? branches[initiatingBranch].name : '';
    $('step-number').textContent = overview ? '' : 'Step '+(position+1)+' of '+steps.length;
    $('play').parentElement.hidden = overview;
    $('step-title').textContent = heading;
    $('step-text').textContent = description;
    stepMotion?.cancel();
    if (!overview && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stepMotion = $('scenario-step').animate(
        [{opacity:.5,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:220,easing:'cubic-bezier(.2,.7,.25,1)'}
      );
    }
    $('previous').disabled = position === 0;
    $('next').disabled = position === steps.length-1;
    for (const [key,node] of nodes) {
      node.classList.toggle('is-source',key === initiatingBranch);
      node.classList.toggle('is-target',key === direction?.to);
      node.classList.remove('is-receiving');
    }
    for (const [key,edge] of edges) {
      const active = key === action;
      edge.classList.toggle('is-active',active);
      edge.classList.remove('is-acting');
      edge.querySelector('.edge-line').setAttribute('marker-end',overview ? 'url(#pair-head-'+groups.indexOf(groupByCheck.get(key).group)+')' : active ? 'url(#active-head)' : 'url(#arrow-head)');
      if (active && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        edge.getBoundingClientRect();
        edge.classList.add('is-acting');
        nodes.get(direction.to)?.classList.add('is-receiving');
      }
    }
    if (transfer && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      storyEdge.getBoundingClientRect();
      storyEdge.classList.add('is-acting');
      nodes.get(transfer.to)?.classList.add('is-receiving');
    }
    window.DiagramNote?.position();
    for (const [key,link] of choices) {
      if (key === id) link.setAttribute('aria-current','true'); else link.removeAttribute('aria-current');
    }
  }
  const scenarioPanel = $('powers-scenario');
  const scenarioHome = scenarioPanel.parentElement;
  const workspace = scenarioHome.closest('.powers-workspace');
  function select() {
    workspace.classList.remove('is-tracing');
    window.DiagramNote?.dismiss();
    completed = false;
    stop();
    const key = location.hash.slice(1);
    id = Object.hasOwn(scenarios,key) ? key : 'all-checks';
    position = 0;
    render();
  }
  addEventListener('hashchange',select);
  for (const link of [...edges.values(), ...nodes.values(), ...choices.values()]) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.getAttribute('href');
      if (!window.DiagramNote) {
        if (hash === location.hash) { event.preventDefault(); select(); }
        return;
      }
      event.preventDefault();
      if (hash !== location.hash) history.pushState(null, '', hash);
      select();
      const anchor = link.querySelector('.edge-badge, rect') ?? link;
      window.DiagramNote.show(link, [scenarioPanel], {
        anchor,
        focus: event.detail === 0,
        restore: () => scenarioHome.append(scenarioPanel)
      });
    });
  }
  $('all-checks').addEventListener('click', event => {
    event.preventDefault();
    if (location.hash !== '#all-checks') history.pushState(null, '', '#all-checks');
    select();
    document.querySelector('.map-edge')?.focus({preventScroll:true});
  });
  for (const [control, offset] of [[$('previous'), -1], [$('next'), 1]]) {
    control.addEventListener('click', () => {
      completed = false;
      stop();
      position += offset;
      render();
    });
  }
  play.addEventListener('click', () => {
    if (timer !== null) {
      stop();
      paused = true;
      play.textContent = 'Resume sequence';
      return;
    }
    if (!paused) position = 0;
    if (matchMedia('(min-width: 841px)').matches) {
      // Use the existing side column during replay so the moving arrows stay visible.
      window.DiagramNote?.dismiss();
      workspace.classList.add('is-tracing');
      const {top, bottom} = svg.getBoundingClientRect();
      const headerBottom = document.querySelector('.preview-header')?.getBoundingClientRect().bottom ?? 0;
      if (top < headerBottom || bottom > innerHeight) {
        window.scrollBy({top: workspace.getBoundingClientRect().top - headerBottom - 10, behavior:'instant'});
      }
      play.focus({preventScroll:true});
    }
    paused = false;
    completed = false;
    render();
    play.textContent = 'Pause sequence';
    advance();
  });
  select();
})();
