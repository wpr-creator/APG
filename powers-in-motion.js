const checksEarned = import('./achievement-events.js?v=rf85c5909055d').then(m=>m.bindMilestone()).catch(()=>()=>{});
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
      ['Congress passes the bill','The House and Senate pass the same bill and send it to the president.','send-bill'],
      ['The president returns it','With a regular veto, the president rejects the bill and sends it back to Congress with reasons.','veto'],
      ['Congress can reconsider','The bill can still become law if two thirds of each chamber vote to override the veto.','override']
    ]},
    override:{from:'congress',to:'president',path:'M138 352 Q176 233 287 142',label:'Override|veto',labelPosition:.29,title:'Congress attempts an override',source:constitution+'article-1/',steps:[
      ['The veto comes back','The president vetoes a bill. Congress can try to pass it again without the president’s approval.','veto'],
      ['Both chambers must agree','The chamber where the bill started votes first. If two thirds vote yes, the other chamber votes.','override'],
      ['The threshold decides','If both chambers reach two thirds, the bill becomes law. Otherwise, the veto stands.','override']
    ]},
    nomination:{from:'president',to:'courts',path:'M386 139 Q538 181 540 352',label:'Nominate|judges',labelPosition:.32,title:'A president nominates a judge',source:constitution+'article-2/',steps:[
      ['A federal judgeship opens','A seat opens on a federal court.','courts'],
      ['The president nominates','The president nominates someone for the seat and sends the name to the Senate.','send-nomination'],
      ['The president can appoint','The president can appoint the judge only if the Senate confirms the nominee.','nomination']
    ]},
    confirmation:{from:'congress',to:'courts',path:'M209 390 Q320 308 430 390',label:'Confirm judges',labelPosition:.5,title:'The Senate weighs confirmation',source:constitution+'article-2/',steps:[
      ['The president sends a nomination','The president nominates a federal judge.','send-nomination'],
      ['The Senate can consent','Only the Senate votes on confirmation. A majority can approve the nominee.','senate-consent'],
      ['Consent opens the way to appointment','Without Senate confirmation, the president cannot appoint that person to the seat.','nomination']
    ]},
    'review-law':{from:'courts',to:'congress',path:'M430 427 Q320 504 209 427',label:'Judicial review|of laws',labelPosition:.5,title:'A court reviews a federal law',source:'cases/marbury-v-madison.html',steps:[
      ['A dispute reaches a court','Someone challenges a federal law in court.','courts'],
      ['The court weighs the conflict','The court uses judicial review to decide whether the law violates the Constitution.','review-law'],
      ['Lawmakers can respond','If the court strikes down the law, Congress can rewrite it to fix the problem.','congress']
    ]},
    'review-action':{from:'courts',to:'president',path:'M502 352 Q464 233 353 142',label:'Judicial review|of executive actions',labelPosition:.50,title:'A court reviews executive action',source:constitution+'article-3/',steps:[
      ['An executive action is challenged','Someone challenges a president’s executive order in court.','courts'],
      ['The court decides the legal issue','The court uses judicial review to decide whether the order violates a law or the Constitution.','review-action'],
      ['The executive can respond','The court can block an unlawful order. The president can appeal or change the order.','president']
    ]},
    impeachment:{from:'congress',to:'courts',path:'M207 361 Q320 230 433 361',label:'Impeach and|remove judges',labelPosition:.5,title:'Congress can remove a federal judge',source:constitution+'article-1/',steps:[
      ['The House considers charges','A House majority votes to impeach a federal judge. That means bringing formal charges.','congress'],
      ['The Senate holds a trial','The Senate holds a trial. Two thirds of senators present must vote to convict.','congress'],
      ['Conviction removes the judge','Conviction removes the judge from office. Impeachment alone does not.','impeachment']
    ]},
    'presidential-impeachment':{from:'congress',to:'president',path:'M54 339 Q29 149 217 115',label:'Impeach and|remove the president',labelPosition:.52,title:'Congress can remove the president',source:constitution+'article-1/',steps:[
      ['The House impeaches','A majority of the House votes to impeach the president. That means bringing formal charges.','congress'],
      ['The Senate holds a trial','The Senate holds a trial. Two thirds of senators present must vote to convict.','congress'],
      ['The verdict','If the Senate convicts, the president leaves office and the vice president takes over. Otherwise, the president stays in office.','presidential-impeachment']
    ]},
    funding:{from:'congress',to:'president',path:'M186 352 Q229 217 321 144',label:'Power of the|purse',labelPosition:.70,title:'Congress controls agency funding',source:constitution+'article-1/',steps:[
      ['The executive proposes a program','The president asks Congress to fund an agency.','request-funding'],
      ['Congress decides on appropriations','Congress uses the power of the purse to decide how much to provide.','funding'],
      ['Agencies spend within the law','An appropriation lets the agency spend money only as the law allows.','president']
    ]}
  };

  const storyRoutes = {
    'send-bill': {from:'congress', to:'president', path:'M163 347 Q250 290 274 142'},
    'send-nomination': {from:'president', to:'congress', path:'M235 139 Q34 149 61 347'},
    'senate-consent': {from:'congress', to:'president', path:'M163 347 Q250 290 274 142'},
    'request-funding': {from:'president', to:'congress', path:'M235 139 Q34 149 61 347'}
  };

  const groups = [
    {title:'Congress and the president', color:'#28685c', checks:{
      veto:'The president rejects a bill and explains why.',
      override:'Congress can override with a two-thirds vote in each chamber.',
      funding:'Congress decides how much agencies can spend.',
      'presidential-impeachment':'The House impeaches. Senate conviction removes the president.'
    }},
    {title:'The president and the courts', color:'#963f2d', checks:{
      nomination:'The president nominates federal judges.',
      'review-action':'Federal courts can block unlawful executive actions.'
    }},
    {title:'Congress and the courts', color:'#465484', checks:{
      confirmation:'The Senate can approve or reject judicial nominees.',
      'review-law':'Courts can strike down unconstitutional laws.',
      impeachment:'The House impeaches. Senate conviction removes the judge.'
    }}
  ];
  // Order follows the corresponding arrows on the Unit 2 worksheet.
  const checkNumbers = ['veto','override','funding','nomination','review-action','confirmation','impeachment','review-law','presidential-impeachment'];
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

  let id, position = null, timer = null, paused = false, completed = false;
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
        position = null;
        render();
        return;
      }
      position++;
      render();
      advance();
    }, 5500);
  }
  let notes = false;
  const guide = $('guide');
  const intro = guide.innerHTML;
  const stamp = graphic('g', {'pointer-events':'none','aria-hidden':'true'});
  svg.append(stamp);
  const outcomes = {
    veto:['Bill sent','Vetoed','Override possible'],
    override:['Bill returned','Two votes','Override vote'],
    funding:['Budget request','Spending limit','Funds available'],
    nomination:['Open seat','Nomination sent','Appointment'],
    confirmation:['Nominee','Senate vote','If confirmed'],
    'presidential-impeachment':['Charges','Senate trial','If convicted'],
    impeachment:['Charges','Senate trial','If convicted'],
    'review-law':['Lawsuit','Law challenged','Possible revision'],
    'review-action':['Lawsuit','Court order','Appeal or revise']
  };
  function illustrate(id, direction) {
    stamp.replaceChildren();
    const experiment = $('experiment');
    experiment.replaceChildren();
    if (notes || !outcomes[id]) return;
    const label = graphic('text',{x:320,y:246,'text-anchor':'middle',class:'seal'});
    label.textContent = position === null ? '' : outcomes[id][position];
    stamp.append(label);
    if (direction) {
      const paper = graphic('g',{transform:'translate(320 200)'});
      paper.append(graphic('path',{d:'M-14 -18H6L14 -10V18H-14Z M6 -18V-10H14 M-8 -4H8 M-8 2H8 M-8 8H3',fill:'#fff6db',stroke:'#93432e','stroke-width':2}));
      stamp.append(paper);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        paper.removeAttribute('transform');
        const travel = graphic('animateMotion',{path:direction.path,dur:'1.25s',begin:'indefinite',fill:'freeze'});
        paper.append(travel);
        travel.addEventListener('endEvent', () => paper.remove(), {once:true});
        travel.beginElement();
      }
    }
    if (['override','veto'].includes(id) && position === null) {
      experiment.innerHTML = '<b>Example vote · all members voting</b><div>House <meter min="0" max="435" value="290"></meter> 290/435</div><div>Senate <meter min="0" max="100" value="66"></meter> <span>66/100</span></div><button>Change one Senate vote</button><p role="status"></p>';
      const meter = experiment.querySelectorAll('meter')[1];
      function tally(value) {
        meter.value = value;
        meter.nextElementSibling.textContent = value + '/100';
        label.textContent = value === 67 ? 'Becomes law' : 'Veto stands';
        experiment.querySelector('p').textContent = value === 67 ? 'Both chambers reached two thirds. The bill becomes law.' : 'The Senate fell one vote short. The veto stands.';
      }
      tally(66);
      experiment.querySelector('button').onclick = () => tally(133 - meter.value);
    }
    if (id === 'funding' && position === null) {
      experiment.innerHTML = '<div>President asks for $9M</div><meter min="0" max="9" value="9"></meter><div>Congress gives $6M</div><meter min="0" max="9" value="6"></meter><button>Restore $3M</button><p role="status">The FDA must cut inspections or other costs.</p>';
      const meter = experiment.querySelectorAll('meter')[1];
      const button = experiment.querySelector('button');
      button.onclick = () => {
        meter.value = 15 - meter.value;
        meter.previousElementSibling.textContent = 'Congress gives $' + meter.value + 'M';
        button.textContent = meter.value === 9 ? 'Cut $3M' : 'Restore $3M';
        experiment.querySelector('p').textContent = meter.value === 9 ? 'The FDA can pay for all planned inspections.' : 'The FDA must cut inspections or other costs.';
      };
    }
  }

  function render() {
    const overview = id === 'all-checks';
    svg.classList.toggle('is-overview',overview);
    $('all-checks').hidden = overview;
    legend.hidden = !overview;
    $('scenario-title').hidden = overview;
    $('scenario-step').hidden = overview || notes;
    const steps = overview ? [['','']] : scenarios[id].steps;
    const action = position === null ? id : steps[position][2];
    const transfer = notes ? null : storyRoutes[action];
    const direction = notes ? scenarios[id] : scenarios[action] ?? transfer;
    illustrate(id,direction);
    guide.hidden = !overview;

    guide.innerHTML = notes ? '<h2>Worksheet</h2><p>Choose a number to reveal the check.</p>' : intro;

    $('experiment').hidden = notes || overview;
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
    $('scenario-summary').hidden = overview || !notes;
    $('scenario-direction').textContent = direction ? branches[direction.from].name+' → '+branches[direction.to].name : initiatingBranch ? branches[initiatingBranch].name : '';
    if (!notes && transfer) $('scenario-direction').textContent += ' · ' + outcomes[id][position];
    $('play').parentElement.hidden = overview || notes;
    const list = $('scenario-step');
    if (position === null) {
      list.replaceChildren();
      if (!overview && !notes) for (const [,description] of steps) {
        const item = document.createElement('li');
        item.textContent = description;
        list.append(item);
      }
    }
    Array.from(list.children).forEach((item,i) => item.classList.toggle('current', i === position));
    for (const [key,node] of nodes) {
      node.classList.toggle('is-source',key === initiatingBranch);
      node.classList.toggle('is-target',key === direction?.to);
      node.classList.remove('is-receiving');
    }
    for (const [key,edge] of edges) {
      const active = key === (notes ? id : action);
      edge.classList.toggle('is-active',active);
      edge.classList.remove('is-acting');
      edge.querySelector('.edge-line').setAttribute('marker-end',overview ? 'url(#pair-head-'+groups.indexOf(groupByCheck.get(key).group)+')' : active ? 'url(#active-head)' : 'url(#arrow-head)');
      if (active && !notes && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

    for (const [key,link] of choices) {
      if (key === id) link.setAttribute('aria-current','true'); else link.removeAttribute('aria-current');
    }
  }
  const workspace = document.querySelector('.powers-workspace');
  for (const mode of ['explore','notes']) {
    $(mode).onclick = () => {
      notes = mode === 'notes';
      $('explore').setAttribute('aria-pressed', String(!notes));
      $('notes').setAttribute('aria-pressed', String(notes));
      select();
    };
  }
  function select() {
    workspace.classList.remove('is-tracing');
    edges.forEach(edge => edge.classList.remove('muted'));
    completed = false;
    stop();
    const key = location.hash.slice(1);
    id = Object.hasOwn(scenarios,key) ? key : 'all-checks';
    position = null;
    render();
  }
  addEventListener('hashchange',select);
  for (const link of [...edges.values(), ...nodes.values(), ...choices.values()]) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = link.getAttribute('href');
      event.preventDefault();
      const branch = [...nodes].find(([,node]) => node === link)?.[0];
      if (branch) {
        history.pushState(null,'','#all-checks');
        select();
        legend.hidden = true;
        guide.replaceChildren();
        const title = document.createElement('h2');
        title.textContent = branches[branch].name;
        guide.append(title);
        nodes.get(branch).classList.add('is-source');
        $('all-checks').hidden = false;
        for (const key of checkNumbers) {
          const check = scenarios[key];
          edges.get(key).classList.toggle('muted',check.from !== branch);
          if (check.from !== branch) continue;
          const button = document.createElement('button');
          button.textContent = choices.get(key).textContent;
          button.onclick = () => { choices.get(key).click(); $('all-checks').focus({preventScroll:true}); };
          guide.append(button);
        }
        return;
      }
      if (hash !== location.hash) history.pushState(null, '', hash);
      select();
      if (checkNumbers.includes(id)) {
        const chosen=id;
        void checksEarned.then(mark=>mark('check:'+chosen));
      }
      if (link.closest('#scenario-list')) workspace.scrollIntoView();
      if (event.detail === 0 && !notes) play.focus({preventScroll:true});
    });
  }
  $('all-checks').addEventListener('click', event => {
    event.preventDefault();
    if (location.hash !== '#all-checks') history.pushState(null, '', '#all-checks');
    select();
    document.querySelector('.map-edge')?.focus({preventScroll:true});
  });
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
