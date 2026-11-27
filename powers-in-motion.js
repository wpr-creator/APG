(() => {
  const $ = id => document.getElementById(id);
  const branches = {
    congress:{name:'Congress',x:132,y:343,default:'override'},
    president:{name:'President',x:320,y:87,default:'veto'},
    courts:{name:'Federal courts',x:508,y:343,default:'review-law'}
  };
  const constitution = 'https://constitution.congress.gov/constitution/';
  // Each path points from the institution acting to the one receiving the action.
  const scenarios = {
    veto:{from:'president',to:'congress',path:'M281 124 Q163 176 127 299',title:'A president vetoes a bill',source:constitution+'article-1/',steps:[
      ['Congress passes the bill','The House and Senate pass the same text and send it to the president.','override'],
      ['The president returns it','In a regular veto, the president sends the bill and objections back to the chamber where it began.','veto'],
      ['Congress can reconsider','The bill can still become law if two-thirds of those voting in each chamber vote to override, with a quorum present.','override']
    ]},
    override:{from:'congress',to:'president',path:'M154 299 Q196 195 304 124',title:'Congress attempts an override',source:constitution+'article-1/',steps:[
      ['The veto comes back','The president returns the bill with objections. Neither chamber is required to vote again.','veto'],
      ['Both chambers must agree','The chamber where the bill began votes first. If it reaches two-thirds, the other chamber then votes.','override'],
      ['The threshold decides','If both chambers reach two-thirds of those voting, with a quorum present, the bill becomes law despite the veto. Otherwise, the override fails.','override']
    ]},
    nomination:{from:'president',to:'courts',path:'M359 124 Q477 176 513 299',title:'A president nominates a judge',source:constitution+'article-2/',steps:[
      ['A federal judgeship opens','The president selects a nominee for an Article III court.','nomination'],
      ['The Senate considers the nomination','The Senate can give or withhold its consent. The House does not vote on judicial confirmation.','confirmation'],
      ['The president can appoint','If the Senate consents, the president can appoint the judge. The judge may then decide cases independently.','nomination']
    ]},
    confirmation:{from:'congress',to:'courts',path:'M228 325 Q320 277 413 325',title:'The Senate weighs confirmation',source:constitution+'article-2/',steps:[
      ['The president sends a nomination','A nominee does not take the seat simply because the president selected them.','nomination'],
      ['The Senate can consent','The Senate can vote to confirm or reject the nominee, or leave the nomination without a vote.','confirmation'],
      ['Consent opens the way to appointment','Confirmation lets the president complete the appointment. It does not give the Senate control over how the judge rules.','nomination']
    ]},
    'review-law':{from:'courts',to:'congress',path:'M413 358 Q320 408 235 358',title:'A court reviews a federal law',source:'cases/marbury-v-madison.html',steps:[
      ['A dispute reaches a court','A party in a case argues that a federal statute conflicts with the Constitution.'],
      ['The court weighs the conflict','If the Constitution and the law conflict, the court applies the Constitution. This is judicial review.','review-law'],
      ['Lawmakers can respond','Congress may revise the law to address the constitutional problem. Passing the same text again does not resolve the conflict.']
    ]},
    'review-action':{from:'courts',to:'president',path:'M486 299 Q444 195 336 124',title:'A court reviews executive action',source:constitution+'article-3/',steps:[
      ['An executive action is challenged','A party brings a case arguing that an executive action exceeds statutory or constitutional limits.'],
      ['The court decides the legal issue','A court with jurisdiction may block unlawful action through an appropriate remedy. The details depend on the case.','review-action'],
      ['The executive can respond','The administration may appeal or revise its action to address the ruling.']
    ]},
    impeachment:{from:'congress',to:'courts',title:'Congress can remove a federal judge',source:constitution+'article-1/',steps:[
      ['The House considers charges','A majority vote in the House can impeach a federal judge. Impeachment brings charges.','confirmation'],
      ['The Senate holds a trial','Conviction requires two-thirds of senators present.','confirmation'],
      ['Conviction removes the judge','Removal follows conviction. An unpopular ruling does not itself end a judge’s tenure.']
    ]},
    funding:{from:'congress',to:'president',title:'Congress controls agency funding',source:constitution+'article-1/',steps:[
      ['The executive proposes a program','The administration may ask Congress to fund a new program.'],
      ['Congress decides on appropriations','Congress can grant, limit, or decline funding through the legislative process.','override'],
      ['Agencies spend within the law','An agency must follow the limits Congress enacted when it spends public funds.']
    ]}
  };

  const svg = $('branch-map');
  const ns = 'http://www.w3.org/2000/svg';
  function graphic(tag, attrs) {
    const element = document.createElementNS(ns, tag);
    for (const [name,value] of Object.entries(attrs)) element.setAttribute(name,value);
    return element;
  }
  const defs = graphic('defs',{});
  for (const [id,fill] of [['arrow-head','#66796f'],['active-head','#a9442e']]) {
    const marker = graphic('marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:8,markerHeight:8,orient:'auto',markerUnits:'userSpaceOnUse'});
    marker.append(graphic('path',{d:'M0 0 L10 5 L0 10 Z',fill}));
    defs.append(marker);
  }
  svg.append(defs);
  const edges = new Map(), nodes = new Map(), choices = new Map();
  for (const [id,scenario] of Object.entries(scenarios)) {
    const choice = document.createElement('a');
    choice.href = '#'+id;
    choice.textContent = scenario.title;
    $('scenario-list').append(choice);
    choices.set(id,choice);
    if (!scenario.path) continue;
    const edge = graphic('a',{href:'#'+id,class:'map-edge','aria-label':branches[scenario.from].name+' to '+branches[scenario.to].name+' · '+scenario.title});
    edge.append(graphic('path',{d:scenario.path,class:'edge-hit'}),graphic('path',{d:scenario.path,class:'edge-line',pathLength:1,'marker-end':'url(#arrow-head)'}));
    svg.append(edge);
    edges.set(id,edge);
  }
  for (const [id,branch] of Object.entries(branches)) {
    const node = graphic('a',{href:'#'+branch.default,class:'map-node','aria-label':branch.name+' · explore a check'});
    node.append(graphic('rect',{x:branch.x-95,y:branch.y-37,width:190,height:74}));
    const label = graphic('text',{x:branch.x,y:branch.y+7,'text-anchor':'middle'});
    label.textContent = branch.name;
    node.append(label);
    svg.append(node);
    nodes.set(id,node);
  }

  let id, position = 0, timer = null;
  function stop() {
    clearInterval(timer);
    timer = null;
    $('play').textContent = 'Play sequence';
  }
  function render() {
    const {title,steps,source} = scenarios[id];
    const [heading,description,action] = steps[position];
    const direction = action ? scenarios[action] : scenarios[id];
    $('scenario-title').textContent = title;
    $('scenario-direction').textContent = branches[direction.from].name+' → '+branches[direction.to].name;
    $('step-number').textContent = 'Step '+(position+1)+' of '+steps.length;
    $('step-title').textContent = heading;
    $('step-text').textContent = description;
    $('source').href = source;
    $('previous').disabled = position === 0;
    $('next').disabled = position === steps.length-1;
    for (const [key,node] of nodes) {
      node.classList.toggle('is-source',key === direction.from);
      node.classList.toggle('is-target',key === direction.to);
    }
    for (const [key,edge] of edges) {
      const active = key === (action || id);
      edge.classList.toggle('is-active',active);
      edge.classList.remove('is-acting');
      edge.lastElementChild.setAttribute('marker-end',active?'url(#active-head)':'url(#arrow-head)');
      if (active) { edge.getBoundingClientRect(); edge.classList.add('is-acting'); }
    }
    for (const [key,link] of choices) {
      if (key === id) link.setAttribute('aria-current','true'); else link.removeAttribute('aria-current');
    }
  }
  function select() {
    stop();
    const key = location.hash.slice(1);
    id = Object.hasOwn(scenarios,key) ? key : 'veto';
    position = 0;
    $('share-status').textContent = '';
    render();
  }
  addEventListener('hashchange',select);
  $('previous').addEventListener('click',() => { stop(); position--; render(); });
  $('next').addEventListener('click',() => { stop(); position++; render(); });
  $('play').addEventListener('click',() => {
    if (timer) { stop(); return; }
    position = 0;
    render();
    $('play').textContent = 'Pause sequence';
    timer = setInterval(() => {
      position++;
      render();
      if (position === scenarios[id].steps.length-1) stop();
    },5500);
  });
  $('share').addEventListener('click',async () => {
    const url = new URL(location.href);
    url.hash = id;
    try { await navigator.clipboard.writeText(url.href); $('share-status').textContent = 'Scenario link copied.'; }
    catch { $('share-status').textContent = url.href; }
  });
  select();
})();
