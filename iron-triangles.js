const scenarios = [
  {
    title: 'The basic model',
    shortActors: ['Congressional Committee', 'Federal Agency', 'Interest Group'],
    actors: ['Congressional committee', 'Federal agency', 'Interest group'],
    exchanges: [
      ['Funding & authority', 'A committee can recommend how much money an agency receives and propose changes to what it is allowed to do. Congress must enact those changes. The committee can also hold oversight hearings.'],
      ['Reports & expertise', 'An agency gives the committee data, testimony, and technical advice about how a law is working.'],
      ['Hearings & access', 'A committee can invite an interest group to testify and consider its proposals when writing legislation.'],
      ['Lobbying & support', 'An interest group tells lawmakers what policies it wants and why. It can rally members or publicly support lawmakers who share its goals.'],
      ['Rules & enforcement', 'An agency writes and enforces rules that affect the people or businesses the group represents.'],
      ['Data & comments', 'An interest group shares practical information and can comment on proposed rules.']
    ]
  },
  {
    title: 'Airline safety',
    shortActors: ["House Aviation", "FAA", "A4A"],
    actors: ['House Aviation Subcommittee', 'Federal Aviation Administration (FAA)', 'Airlines for America (A4A)'],
    exchanges: [
      ['Oversight', 'The subcommittee can ask the FAA to explain its safety record and recommend changes to the FAA’s legal authority.'],
      ['Safety evidence', 'The FAA can give lawmakers incident data, cost estimates, and testimony about how safety rules work.'],
      ['Hearings', 'The subcommittee can invite the airline association to testify and consider requests when developing legislation.'],
      ['Industry testimony', 'A4A can tell lawmakers what airlines have observed and lobby for policies its members favor.'],
      ['Safety standards', 'The FAA can set or enforce training and equipment requirements that apply to member airlines.'],
      ['Flight data', 'Airlines can submit operating data or comment on how a proposed rule would work in practice.']
    ],
    actions: [
      ['Hold a safety hearing', [0, 1, 3], 'Lawmakers could compare FAA incident data with what carriers report and then propose changes to federal law. A hearing can expose gaps, but the hearing itself does not change a rule.'],
      ['Propose an alert requirement', [4, 5], 'The FAA could propose requiring new cockpit alerts. Airlines could flag installation or training constraints. A phased rollout could ease implementation while delaying some benefits.'],
      ['Ask for a longer phase-in', [5, 3, 0], 'A4A could ask the FAA and lawmakers for more time to equip aircraft. A longer phase-in may reduce disruptions but leaves some aircraft without the alerts for longer.']
    ],
    outsiders: [['Passenger advocates', 'Tell Congress about travelers’ safety concerns and ask for public reporting.'], ['Safety researchers', 'Give the FAA independent evidence about risks and the effectiveness of proposed fixes.']],
    source: ['House aviation hearing and A4A testimony', 'https://transportation.house.gov/uploadedfiles/03-04-2025_aviation_hearing_-_nicholas_calio_-_testimony.pdf']
  },
  {
    title: 'Crop insurance',
    shortActors: ["House Agriculture", "USDA Risk Agency", "Crop Alliance"],
    actors: ['House Agriculture Committee', 'USDA Risk Management Agency (RMA)', 'Specialty Crop Farm Bill Alliance'],
    exchanges: [
      ['Program authority', 'The committee can develop legislation that changes which crops or losses are eligible for coverage. Congress must enact the change.'],
      ['Program results', 'RMA can report participation, claims, and how coverage works for different types of farms.'],
      ['Stakeholder input', 'The committee can hear growers’ concerns and consider them when writing a farm bill.'],
      ['Grower proposals', 'The alliance can testify about coverage gaps and advocate changes to federal crop insurance.'],
      ['Coverage design', 'RMA can help develop or administer insurance options that affect growers represented by the alliance.'],
      ['Farm experience', 'Growers can explain which crops lack usable coverage and where paperwork or costs discourage participation.']
    ],
    actions: [
      ['Review coverage gaps', [0, 1, 3], 'The committee could compare participation data with testimony from growers. Expanding eligibility may help more farms manage risk and raise program costs.'],
      ['Revise a pilot policy', [4, 5], 'RMA could use growers’ feedback to revise a pilot within existing authority. A program that fits more farms may also need stronger safeguards against inaccurate claims.'],
      ['Propose simpler enrollment', [3, 5, 4], 'The alliance could ask lawmakers and RMA to simplify requirements. Easier enrollment can improve access, while fewer records may make eligibility harder to verify.']
    ],
    outsiders: [['Agricultural economists', 'Estimate costs and compare which types of farms benefit.'], ['Crop insurance agents', 'Explain how paperwork and coverage decisions play out during enrollment and claims.']],
    source: ['Grower testimony to the House Agriculture Committee', 'https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf']
  },
  {
    title: 'Prescription drug review',
    shortActors: ["House Health", "FDA", "PhRMA"],
    actors: ['House Energy & Commerce Health Subcommittee', 'Food and Drug Administration (FDA)', 'Pharmaceutical Research and Manufacturers of America (PhRMA)'],
    exchanges: [
      ['Fee legislation', 'The subcommittee can review and advance legislation on the FDA’s authority to collect certain industry fees. Congress must enact it.'],
      ['Review data', 'The FDA can report application volume, review times, and how it uses staff and fee revenue.'],
      ['Testimony access', 'The subcommittee can invite industry testimony about how a user-fee program affects drug development.'],
      ['Industry proposals', 'PhRMA can lobby Congress on user-fee reauthorization and explain what its members want changed.'],
      ['Review guidance', 'The FDA can give drugmakers guidance on what evidence to submit and how applications are reviewed.'],
      ['Fees and input', 'Eligible drug companies pay statutory fees. PhRMA can give industry input about how the review process operates.']
    ],
    actions: [
      ['Review the fee program', [0, 1, 3], 'Members could compare FDA workload data with industry requests and revise the bill. More review resources could reduce delays, while lawmakers may ask for more public reporting about performance.'],
      ['Update evidence guidance', [4, 5], 'The FDA could clarify the evidence it expects. Clear guidance can reduce rework, but some applicants may need time or resources to adjust.'],
      ['Request review targets', [5, 3, 0], 'PhRMA could seek more predictable review timelines. Targets can help companies plan, while enough time is still needed to evaluate safety and effectiveness.']
    ],
    outsiders: [['Patient advocates', 'Describe the consequences of delays and raise questions about drug safety or access.'], ['Independent clinical researchers', 'Assess how well trial evidence supports the agency’s decisions.']],
    source: ['House hearing on FDA user-fee reauthorization', 'https://www.govinfo.gov/content/pkg/CHRG-117hhrg57563/html/CHRG-117hhrg57563.htm']
  },
  {
    title: 'Air quality standards',
    shortActors: ["House Environment", "EPA", "Manufacturers (NAM)"],
    actors: ['House Energy & Commerce Environment Subcommittee', 'Environmental Protection Agency (EPA)', 'National Association of Manufacturers (NAM)'],
    exchanges: [
      ['Law and oversight', 'The subcommittee can review EPA air quality policy and propose changes to deadlines or implementation requirements in federal law.'],
      ['Air quality evidence', 'EPA can explain its monitoring data, scientific findings, and implementation challenges to lawmakers.'],
      ['Legislative hearing', 'The subcommittee can invite manufacturers to explain how a proposed change might affect facilities and jobs.'],
      ['Manufacturing input', 'NAM can lobby lawmakers and describe how policies affect the manufacturers it represents.'],
      ['Standards and rules', 'EPA sets national air quality standards under the Clean Air Act. EPA and state agencies have roles in putting those standards into effect.'],
      ['Costs and comments', 'Manufacturers and their associations can submit comments or data on proposed rules and implementation costs.']
    ],
    actions: [
      ['Hold a standards hearing', [0, 1, 3], 'Lawmakers could hear about EPA’s scientific basis and concerns about compliance costs. Testimony can inform legislation while the agency remains bound by existing law.'],
      ['Propose a rule', [4, 5], 'EPA could propose a rule and review comments about available technology. A staged approach could give facilities time to adjust while extending exposure to pollution.'],
      ['Ask for more time', [3, 5, 0], 'NAM could seek more time to make equipment changes. Lawmakers and regulators would weigh those constraints against the health costs of delaying improvements.']
    ],
    outsiders: [['Public health researchers', 'Provide evidence about the health effects of pollution exposure.'], ['Residents near industrial facilities', 'Describe local exposure and ask regulators to address uneven impacts.']],
    source: ['House subcommittee record on air quality standards and industry testimony', 'https://energycommerce.house.gov/posts/subcommittee-chair-carter-opening-remarks-at-environment-subcommittee-markup-of-a-bill-to-modernize-air-quality-standards']
  },
  {
    title: 'Wireless networks',
    shortActors: ['House Communications', 'FCC', 'CTIA'],
    actors: ['House Communications and Technology Subcommittee', 'Federal Communications Commission (FCC)', 'CTIA'],
    exchanges: [
      ['Auction authority', 'The subcommittee can advance legislation giving the FCC authority to auction licenses for certain radio frequencies. Congress must enact it.'],
      ['Spectrum plans', 'The FCC can tell lawmakers which frequencies could be made available and what might interfere with existing users.'],
      ['Wireless hearing', 'The subcommittee can invite CTIA, a wireless industry association, to explain what its members need to expand service.'],
      ['Auction requests', 'CTIA can ask lawmakers for a schedule of future auctions so carriers know when more licenses may be available.'],
      ['Wireless licenses', 'The FCC can auction licenses to eligible carriers and set conditions for using those frequencies.'],
      ['Interference data', 'Carriers and CTIA can submit engineering data and comments on whether new uses might interfere with current users.']
    ],
    actions: [
      ['Hold a spectrum hearing', [0, 1, 3], 'Lawmakers could compare the FCC’s technical plans with carriers’ demand for frequencies. Moving faster could expand service sooner and give existing users less time to adjust.'],
      ['Set license conditions', [4, 5], 'The FCC could limit transmitter power to reduce interference. That could protect nearby users while requiring carriers to install more equipment.'],
      ['Ask for more spectrum', [3, 0, 1], 'CTIA could press for additional auctions. The FCC could explain whether those frequencies are already needed for other services.']
    ],
    outsiders: [['Rural broadband providers', 'Explain how auction rules affect small carriers and places that lack reliable service.'], ['Weather forecasters', 'Explain how interference could affect measurements used in weather predictions.']],
    source: ['House spectrum hearing with FCC and CTIA testimony', 'https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797']
  },
  {
    title: 'Bank deposit insurance',
    shortActors: ['House Financial Services', 'FDIC', 'Texas Bankers'],
    actors: ['House Financial Services Committee', 'Federal Deposit Insurance Corporation (FDIC)', 'Texas Bankers Association'],
    exchanges: [
      ['Coverage legislation', 'The committee can propose a change to the deposits protected under federal law. Congress must pass the change.'],
      ['Failure data', 'The FDIC can report how bank failures affect depositors and estimate the cost of different coverage options.'],
      ['Banking hearing', 'The committee can invite the association to explain how coverage and assessment costs affect banks and their customers.'],
      ['Coverage proposals', 'The association can ask committee members to change which accounts are covered or how reforms affect community banks.'],
      ['Insurance rules', 'The FDIC administers deposit insurance and sets the assessments insured banks pay under federal law.'],
      ['Bank assessments', 'Insured banks pay assessments into the Deposit Insurance Fund. Their trade association can comment on how those assessments are designed.']
    ],
    actions: [
      ['Review bank failures', [0, 1, 3], 'The committee could compare FDIC data with bankers’ accounts of deposit withdrawals. That could help lawmakers decide which accounts, if any, warrant broader coverage.'],
      ['Revise assessment rates', [4, 5], 'The FDIC could propose changes to what banks pay. Higher assessments can strengthen the fund and raise costs for insured banks.'],
      ['Ask for more coverage', [3, 0, 1], 'The association could ask for broader coverage for certain deposits. That could build depositor confidence and increase the fund’s exposure when banks fail.']
    ],
    outsiders: [['Small business owners', 'Explain why payroll accounts sometimes hold more than the standard insurance limit.'], ['Banking researchers', 'Estimate how expanded coverage might change banks’ incentives to take risks.']],
    source: ['House hearing on deposit insurance with Texas Bankers Association testimony', 'https://financialservices.house.gov/calendar/eventsingle.aspx?EventID=410904']
  },
  {
    title: 'Commercial trucking',
    shortActors: ['House Small Business', 'FMCSA', 'Trucking Associations'],
    actors: ['House Small Business Contracting and Workforce Subcommittee', 'Federal Motor Carrier Safety Administration (FMCSA)', 'American Trucking Associations (ATA)'],
    exchanges: [
      ['Rule oversight', 'The subcommittee can examine how a driving-hours rule affects small businesses and recommend that Congress act.'],
      ['Safety analysis', 'FMCSA can explain how it weighed fatigue, crash risks, and operating costs when setting limits.'],
      ['Trucking hearing', 'The subcommittee can invite ATA to testify about how a rule affects carriers and their schedules.'],
      ['Scheduling concerns', 'ATA can tell lawmakers where a rule creates scheduling problems and advocate changes.'],
      ['Driving-hour limits', 'FMCSA sets and enforces rules that limit how long covered drivers can drive and when they must rest.'],
      ['Fleet data', 'Carriers and their association can submit safety records, operating experience, and comments during rulemaking.']
    ],
    actions: [
      ['Question the hours rule', [0, 1, 3], 'Lawmakers could compare agency fatigue research with carrier schedules. The hearing could inform a legislative proposal or a request for the agency to revisit its rule.'],
      ['Propose a rest rule', [4, 5], 'The agency could propose changing how drivers take rest breaks. More flexibility could help carriers handle delays, while poorly timed breaks could leave drivers more fatigued.'],
      ['Ask for flexible breaks', [5, 3, 0], 'ATA could provide fleet data and ask regulators and lawmakers to consider different break schedules. Those proposals would still need to address safety risks.']
    ],
    outsiders: [['Independent truck drivers', 'Describe how driving-hour limits affect their income and rest schedules.'], ['Road safety researchers', 'Compare crash risks under different work and rest schedules.']],
    source: ['House hearing on FMCSA driving-hour rules with ATA testimony', 'https://smallbusiness.house.gov/calendar/eventsingle.aspx?EventID=350593']
  },
  {
    title: 'F-35 Lightning II',
    shortActors: ['Senate Armed Services', 'F-35 Program Office', 'Lockheed Martin'],
    actors: ['Senate Armed Services Committee', 'Department of Defense F-35 Joint Program Office', 'Lockheed Martin'],
    groupRole: 'Defense contractor',
    image: ['assets/iron-triangles/f35-lightning-ii.jpg', 'An F-35A Lightning II taking flight', 'Photo by Airman 1st Class Ericka Woolever', 'https://www.dvidshub.net/image/5410487/f-35a-lightning-ii-takes-flight-aviano-air-base'],
    exchanges: [
      ['Program oversight', 'The committee reviews the defense authorization request, recommends what Congress should authorize, and holds hearings on the F-35 program.'],
      ['Cost and test reports', 'Program officials can tell the committee what aircraft cost, how testing is going, and where deliveries are delayed.'],
      ['Industry hearings', 'The committee can call the company to testify about production, costs, and delays.'],
      ['Production testimony', 'Lockheed Martin can explain production plans to lawmakers and advocate continued support for the program.'],
      ['Contracts and testing', 'The Department of Defense sets contract requirements, oversees testing, and pays for work under the contract.'],
      ['Aircraft and updates', 'Lockheed Martin builds and delivers aircraft under the contract and reports on its work to the program office.']
    ],
    actions: [
      ['Hold a cost hearing', [0, 1, 3], 'The committee could compare the program office’s cost estimates with the contractor’s production plans. Lawmakers could then request more reporting or revise what the defense bill authorizes.'],
      ['Review a delivery delay', [4, 5], 'The program office could ask the contractor to explain a delay and propose a revised schedule. Accepting a delay can give workers time to address problems, but the services would receive aircraft later.'],
      ['Request a larger order', [3, 0, 1], 'The contractor could explain how larger orders might affect costs. Lawmakers and the program office would weigh those estimates against other defense needs.']
    ],
    source: ['Senate hearing on the F-35 Joint Strike Fighter program', 'https://www.armed-services.senate.gov/hearings/16-04-26-f-35-joint-strike-fighter-program-']
  },
  {
    title: 'Affordable Care Act (Obamacare)',
    image: ['assets/presidents/barack-obama.jpg', 'President Barack Obama'],
    network: [
      ['Congress', 'Members of Congress', 'Legislation and oversight', 'Lawmakers debated and passed the law. Committees later held hearings on how the law was put into practice.', 0],
      ['Federal agencies', 'HHS and CMS', 'Insurance rules and markets', 'The Department of Health and Human Services and its Centers for Medicare & Medicaid Services helped implement insurance reforms and the federal Marketplace.', 1],
      ['Professional association', 'American Medical Association (AMA)', 'Advocacy and guidance', 'The AMA supported the 2010 reform and helped physicians understand coverage changes. It has also advocated changes to the law.', 2],
      ['Researchers', 'Policy analysts and academics', 'Costs and coverage', 'Researchers studied how many people gained insurance and what the changes cost, giving lawmakers and the public evidence to evaluate the law.', -1],
      ['Public debate', 'Patients, advocates, and news outlets', 'Experiences and public attention', 'Patient advocates raised concerns about coverage and affordability. News outlets reported how the law affected families and providers.', -1]
    ],
    source: ['CMS overview of Affordable Care Act insurance oversight', 'https://beta.cms.gov/marketplace/about/oversight']
  },
  {
    title: 'Artemis Moon rocket',
    shortActors: ['Senate Commerce', 'NASA', 'Boeing'],
    actors: ['Senate Commerce, Science, and Transportation Committee', 'NASA', 'Boeing'],
    groupRole: 'Aerospace contractor',
    image: ['assets/iron-triangles/artemis-i.jpg', 'The Space Launch System rocket lifting off on Artemis I', 'NASA launch photograph', 'https://images.nasa.gov/details/KSC-20221116-PH-ILW01_0076'],
    exchanges: [
      ['Program authority', 'The committee can advance legislation that sets NASA’s program direction and ask how the rocket supports the Artemis missions. Congress must enact the legislation.'],
      ['Launch plans', 'NASA can report estimated costs, schedules, and test results to lawmakers.'],
      ['Industry hearings', 'The committee can invite aerospace companies to explain production problems and what they need to deliver hardware.'],
      ['Production estimates', 'Boeing can explain how changes in launch schedules, orders, or staffing would affect production.'],
      ['Build contracts', 'NASA contracts with Boeing to build the core stage of the Space Launch System rocket and oversees the work.'],
      ['Rocket stages', 'Boeing builds and tests the core stage and reports progress and problems to NASA.']
    ],
    actions: [
      ['Review the launch schedule', [0, 1, 3], 'Lawmakers can compare NASA’s schedule with what the contractor expects to deliver. They can request more reporting before deciding whether to change program direction.'],
      ['Review a late delivery', [4, 5], 'NASA could ask for a revised delivery plan. Extra time could let the contractor finish testing while delaying when a launch can happen.']
    ],
    source: ['NASA Artemis II press kit and contractor roles', 'https://www.nasa.gov/artemis-ii-press-kit/']
  },
  {
    title: 'School meals',
    shortActors: ['Senate Agriculture', 'USDA', 'School Nutrition Assn.'],
    actors: ['Senate Agriculture, Nutrition, and Forestry Committee', 'U.S. Department of Agriculture (USDA)', 'School Nutrition Association (SNA)'],
    image: ['assets/iron-triangles/school-meal.jpg', 'A school meal served on a tray', 'USDA school meals photograph', 'https://www.fna.usda.gov/schoolmeals'],
    exchanges: [
      ['Program oversight', 'Senators can review how meals programs work and propose changes to eligibility or federal reimbursements. Congress decides whether to pass changes.'],
      ['Meal program data', 'USDA can report how many students receive meals and how schools are meeting meal requirements.'],
      ['Cafeteria testimony', 'The committee can invite school nutrition professionals to explain what it costs to serve meals and how students respond.'],
      ['Funding requests', 'The SNA can ask Congress for higher reimbursements and explain how food and staffing costs affect cafeterias.'],
      ['Meal standards', 'USDA writes nutrition standards and provides guidance to the school meal programs that cafeteria professionals run.'],
      ['Kitchen feedback', 'School nutrition professionals can tell USDA what it takes to meet updated nutrition rules in real kitchens.']
    ],
    actions: [
      ['Hold a school meals hearing', [0, 1, 3], 'Senators could compare USDA participation data with reports from cafeteria directors. A higher reimbursement could help schools cover food and staff costs while increasing federal spending.'],
      ['Update meal standards', [4, 5], 'USDA can consider how schools would meet new standards. A gradual rollout gives kitchens time to adjust while taking longer to change what students are served.']
    ],
    source: ['School Nutrition Association testimony before Senate Agriculture', 'https://www.agriculture.senate.gov/imo/media/doc/Testimony_Bauscher.pdf']
  },
  {
    title: 'TikTok ownership law',
    image: ['assets/organization-logos/tiktok.png', 'TikTok logo'],
    network: [
      ['Congress', 'Members of Congress', 'Ownership law', 'Congress enacted a law that restricted distribution and hosting of TikTok unless there was a qualifying separation from ByteDance.', 0],
      ['Federal government', 'Justice Department', 'Defending the law', 'The government defended the law in court, citing risks from data collection and control by a foreign adversary.', 1],
      ['Company', 'TikTok and ByteDance', 'Court challenge', 'The companies challenged the law, arguing it violated the First Amendment.', 2],
      ['Users', 'TikTok creators', 'Free speech arguments', 'Creators brought their own challenge and argued the law limited an important place to speak and reach audiences.', -1],
      ['Federal courts', 'U.S. Supreme Court', 'Judicial review', 'In January 2025 the Court upheld the challenged provisions as applied to the parties before it.', -1]
    ],
    source: ['Supreme Court decision in TikTok Inc. v. Garland', 'https://www.supremecourt.gov/opinions/24pdf/24-656_ca7d.pdf']
  },
  {
    title: 'Electric vehicle charging',
    image: ['assets/iron-triangles/ev-charging.jpg', 'A public electric vehicle charging station', 'U.S. Department of Energy charging photograph', 'https://afdc.energy.gov/fuels/electricity-charging-public'],
    network: [
      ['Congress', 'Members of Congress', 'Infrastructure funding', 'Congress created the National Electric Vehicle Infrastructure Formula Program to help states build charging along travel corridors.', 0],
      ['Federal agency', 'Federal Highway Administration', 'Program standards', 'FHWA administers the program and sets federal requirements for federally funded charging stations.', 1],
      ['Industry', 'Charging station operators', 'Build and maintain stations', 'Private companies can install and operate stations under contracts and must meet applicable program requirements.', 2],
      ['Utilities', 'Electric power providers', 'Grid connections', 'Utilities work with station developers to connect equipment and determine whether a site needs more electrical capacity.', -1],
      ['State government', 'State transportation agencies', 'Placement and contracts', 'States plan where chargers are needed and select projects, taking into account gaps along travel corridors and what is feasible at each site.', -1]
    ],
    source: ['FHWA overview of the national charging program', 'https://highways.fhwa.dot.gov/iija/fact-sheets/national-electric-vehicle-infrastructure-formula-program']
  }
];

const marks = {
  'U.S. Department of Agriculture (USDA)': 'usda.svg',
  'TikTok and ByteDance': '../tiktok.png',
  'American Medical Association (AMA)': '../ama-reproductive.png',
  'Federal Aviation Administration (FAA)': 'faa.svg',
  'USDA Risk Management Agency (RMA)': 'usda.svg',
  'Food and Drug Administration (FDA)': 'fda.png',
  'Environmental Protection Agency (EPA)': 'epa.png',
  'Federal Deposit Insurance Corporation (FDIC)': 'fdic.svg',
  'Airlines for America (A4A)': 'a4a.png',
  'American Trucking Associations (ATA)': 'ata.svg'
};

// Exchange indexes correspond to the six directed paths in the diagram.
const directions = [[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]];
const byId = id => document.getElementById(id);
const map = byId('iron-map');
const actorControls = [0, 1, 2].map(role => byId('actor-' + role));
const actionControl = byId('iron-action');
const caseControl = byId('iron-case');
const result = byId('iron-result');
const list = byId('exchange-list');
const labelPanel = byId('arrow-labels');
const paths = [...map.querySelectorAll('[data-line]')];
const trails = paths.map(path => {
  const trail = path.cloneNode();
  trail.removeAttribute('data-line');
  trail.setAttribute('class', 'iron-trail');
  trail.setAttribute('pathLength', '1');
  path.after(trail);
  return trail;
});
let current = scenarios[0];
let motion = [];

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function actorMark(name, role, shortName = '') {
  const file = marks[name];
  if (file || role === 0) {
    const image = element('img', '');
    image.className = 'actor-mark';
    image.alt = '';
    image.src = file ? 'assets/organization-logos/iron-triangles/' + file : 'assets/capitol-mark.svg';
    return image;
  }
  const acronym = name.match(/\(([A-Z][A-Z0-9]{1,5})\)/)?.[1] || shortName.match(/\b[A-Z]{2,5}\b/)?.[0];
  const initials = acronym || name.split(/\s+/).filter(word => !/^(for|and|of|the)$/i.test(word))
    .slice(0, 3).map(word => word[0]).join('').toUpperCase();
  const badge = element('span', initials);
  badge.className = 'actor-mark actor-badge';
  badge.dataset.role = role;
  badge.setAttribute('aria-hidden', 'true');
  return badge;
}

const arrowButtons = directions.map((_, i) => {
  const button = element('button', '');
  button.type = 'button';
  button.className = 'arrow-' + i;
  button.addEventListener('click', () => {
    showResult(button.getAttribute('aria-label'), current.exchanges[i][1], [i]);
  });
  labelPanel.append(button);
  return button;
});

function showResult(title, explanation, active) {
  byId('iron-inspector').hidden = !title;
  result.replaceChildren(...(title ? [element('h3', title), element('p', explanation)] : []));
  for (const animation of motion) animation.cancel();
  motion = [];
  paths.forEach((path, i) => path.classList.toggle('active', active.includes(i)));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const [step, index] of active.entries()) {
      motion.push(trails[index].animate([
        {strokeDashoffset: .18, opacity: 0},
        {opacity: 1, offset: .18},
        {opacity: 1, offset: .72},
        {strokeDashoffset: -1, opacity: 0}
      ], {duration: 720, delay: step * 660, easing: 'ease-in-out'}));
      const recipient = actorControls[directions[index][1]].closest('.actor');
      motion.push(recipient.animate([
        {filter: 'drop-shadow(0 0 0 transparent)'},
        {filter: 'drop-shadow(0 0 13px #c38248)', offset: .32},
        {filter: 'drop-shadow(0 0 0 transparent)'}
      ], {duration: 440, delay: step * 660 + 485, easing: 'ease-out'}));
    }
  }
  arrowButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(active.includes(i))));
}

const networkView = byId('iron-network-view');
const networkButton = byId('iron-network');
const triangleView = map.closest('.iron-layout');
const exchangeView = list.closest('.iron-exchanges');

function renderNetwork(show = false) {
  networkView.hidden = !show;
  triangleView.hidden = show;
  exchangeView.hidden = show;
  networkButton.hidden = show || !current.outsiders?.length;
  byId('iron-back').hidden = !show || Boolean(current.network);
  byId('example-actions').hidden = show || !current.actions?.length;
  showResult('', '', []);
  if (!show) return;

  const people = current.network || [
    ['Congressional committee', current.actors[0], ...current.exchanges[0]],
    ['Federal agency', current.actors[1], ...current.exchanges[1]],
    ...current.outsiders.map(([name, detail]) => ['Other voices', name, '', detail]),
    [current.groupRole || 'Interest group', current.actors[2], ...current.exchanges[3]]
  ];
  byId('iron-network-topic').textContent = current.title;
  setCaseImage('iron-network-image');
  byId('iron-network-actors').replaceChildren(...people.map(([role, name, label, detail, markRole]) => {
    const item = element('li', '');
    const heading = element('button', '');
    heading.type = 'button';
    heading.className = 'network-actor-heading';
    heading.addEventListener('click', () => {
      for (const node of byId('iron-network-actors').querySelectorAll('button')) {
        node.setAttribute('aria-pressed', String(node === heading));
      }
      showResult(name, detail, []);
    });
    heading.setAttribute('aria-pressed', 'false');
    const words = element('div', '');
    words.append(element('small', role), element('h3', name));
    const actorIndex = current.actors?.indexOf(name) ?? -1;
    heading.append(actorMark(name, markRole ?? actorIndex, current.shortActors?.[actorIndex]));
    heading.append(words);
    item.append(heading);
    if (label) heading.append(element('strong', label));
    return item;
  }));
  if (!current.network) byId('iron-back').focus({preventScroll:true});
}

function setCaseImage(id) {
  const image = byId(id);
  image.hidden = !current.image;
  if (current.image) [image.src, image.alt] = current.image;
}

function renderScenario(index, animate = false) {
  current = scenarios[index];
  caseControl.value = String(index);
  const isBase = index === 0;
  const source = byId('iron-source');
  source.closest('footer').hidden = isBase;
  if (current.source) [source.textContent, source.href] = current.source;
  const credit = byId('iron-photo-credit');
  credit.hidden = !current.image?.[2];
  if (!credit.hidden) [credit.textContent, credit.href] = current.image.slice(2);
  showResult('', '', []);
  if (current.network) {
    renderNetwork(true);
    return;
  }
  byId('scenario-title').textContent = isBase ? 'Iron triangle' : current.title;
  byId('topic-caption').textContent = isBase ? 'Basic model' : '';
  byId('group-role').textContent = current.groupRole || 'Interest group';
  setCaseImage('iron-topic-image');
  actorControls.forEach((node, role) => {
    node.textContent = current.shortActors[role];
    node.title = current.actors[role];
    const corner = node.closest('.actor');
    corner.querySelector('.actor-mark')?.remove();
    corner.classList.add('has-mark');
    corner.prepend(actorMark(current.actors[role], role, current.shortActors[role]));
  });
  byId('example-actions').hidden = isBase;
  actionControl.replaceChildren(...(current.actions || []).map(([title], i) => new Option(title, i)));
  list.replaceChildren();
  current.exchanges.forEach(([label, explanation], i) => {
    const [from, to] = directions[i];
    const direction = current.actors[from] + ' → ' + current.actors[to];
    arrowButtons[i].textContent = label;
    arrowButtons[i].setAttribute('aria-label', direction + ' · ' + label);
    const item = element('li', '');
    item.append(element('h3', label), element('strong', direction), element('p', explanation));
    list.append(item);
  });
  renderNetwork();
  if (animate) {
    map.classList.remove('changing');
    requestAnimationFrame(() => requestAnimationFrame(() => map.classList.add('changing')));
  }
}

const viewport = byId('iron-viewport');
const canvas = byId('iron-canvas');
const zoomOut = byId('iron-minus');
const zoomIn = byId('iron-plus');
let scale = 1;
let drag = null;

function setZoom(value, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
  const next = Math.max(.5, Math.min(2.5, value));
  const ratio = next / scale;
  const left = (viewport.scrollLeft + x) * ratio - x;
  const top = (viewport.scrollTop + y) * ratio - y;
  scale = next;
  canvas.style.zoom = scale;
  viewport.scrollTo(left, top);
  byId('iron-scale').textContent = Math.round(scale * 100) + '%';
  zoomOut.disabled = scale <= .5;
  zoomIn.disabled = scale >= 2.5;
}

function fitDiagram() {
  setZoom(1, 0, 0);
  setZoom(Math.min(1, viewport.clientWidth / canvas.offsetWidth, viewport.clientHeight / canvas.offsetHeight), 0, 0);
  viewport.scrollTo(0, 0);
}

new ResizeObserver(() => {
  canvas.style.width = Math.max(920, viewport.clientWidth) + 'px';
}).observe(viewport);
zoomOut.addEventListener('click', () => setZoom(scale / 1.25));
zoomIn.addEventListener('click', () => setZoom(scale * 1.25));
byId('iron-fit').addEventListener('click', fitDiagram);
viewport.addEventListener('wheel', event => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  const bounds = viewport.getBoundingClientRect();
  setZoom(scale * Math.exp(-event.deltaY * .012), event.clientX - bounds.left, event.clientY - bounds.top);
}, {passive:false});

viewport.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.pointerType === 'touch' || event.target.closest('button, select, a')) return;
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY, left:viewport.scrollLeft, top:viewport.scrollTop};
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('dragging');
});
viewport.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return;
  viewport.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY);
});
viewport.addEventListener('lostpointercapture', () => {
  drag = null;
  viewport.classList.remove('dragging');
});
viewport.addEventListener('keydown', event => {
  if (event.target !== viewport) return;
  if (event.key === '+' || event.key === '=') setZoom(scale * 1.25);
  else if (event.key === '-') setZoom(scale / 1.25);
  else if (event.key === '0') fitDiagram();
  else return;
  event.preventDefault();
});

for (const [index, scenario] of scenarios.entries()) caseControl.add(new Option(scenario.title, index));
caseControl.addEventListener('change', () => {
  renderScenario(Number(caseControl.value), true);
  fitDiagram();
});
byId('iron-play').addEventListener('click', () => {
  const [title, affected, explanation] = current.actions[Number(actionControl.value)];
  showResult(title, explanation, affected);
});
networkButton.addEventListener('click', () => {
  renderNetwork(true);
  fitDiagram();
});
byId('iron-back').addEventListener('click', () => {
  renderNetwork();
  fitDiagram();
  networkButton.focus({preventScroll:true});
});
byId('iron-close').addEventListener('click', () => {
  const selected = viewport.querySelector('button[aria-pressed="true"]');
  if (selected?.closest('#iron-network-actors')) selected.setAttribute('aria-pressed', 'false');
  showResult('', '', []);
  (selected || viewport).focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !byId('iron-inspector').hidden) byId('iron-close').click();
});
renderScenario(0);
