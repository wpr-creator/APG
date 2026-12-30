const triangleEarned = import('./achievement-events.js?v=rf85c5909055d').then(m=>m.bindMilestone()).catch(()=>()=>{});
const scenarios = [
  {
    awardKey: 'model',
    title: 'The basic model',
    shortActors: ['Congressional Committee', 'Federal Agency', 'Interest Group'],
    actors: ['Congressional committee', 'Federal agency', 'Interest group'],
    exchanges: [
      ['Funding & authority', 'The committee recommends funding and proposes limits on agency power. Congress votes on the bill.'],
      ['Reports & expertise', 'The agency reports what is working and explains what it needs.'],
      ['Hearings & access', 'The committee invites the group to explain how a proposal would affect its members.'],
      ['Lobbying & support', 'The group asks lawmakers for changes and rallies support for its position.'],
      ['Rules & enforcement', 'The agency writes rules under the law and checks that members follow them.'],
      ['Data & comments', 'The group shares evidence and comments on proposed rules.']
    ],
    actions: [
      ['Review an agency program', [0, 1, 2, 3], 'Congress can use evidence from the agency and the interest group to decide whether to change the program.'],
      ['Write a new rule', [4, 5, 1, 2], 'The agency can use public comments to revise its approach and explain how the rule fits the authority Congress granted.'],
      ['Push for a policy change', [3, 0, 4], 'An interest group can bring its concerns to lawmakers. Congress may change the agency’s authority, and the agency then works within the law.']
    ]
  },
  {
    awardKey: 'airline',
    title: 'Airline safety',
    shortActors: ["House Aviation", "FAA", "A4A"],
    actors: ['House Aviation Subcommittee', 'Federal Aviation Administration (FAA)', 'Airlines for America (A4A)'],
    exchanges: [
      ['Oversight', 'At a runway-safety hearing, the aviation subcommittee could ask the FAA why planes keep crossing an active runway and whether the agency needs a change in law.'],
      ['Safety evidence', 'The FAA could give lawmakers a chart of runway incidents and explain which airports need better warning systems.'],
      ['Hearings', 'At the same hearing, lawmakers could invite Airlines for America to explain how its members train crews to avoid runway collisions.'],
      ['Industry testimony', 'The association could tell lawmakers that airlines need time to install new warning equipment and ask for a phased deadline.'],
      ['Safety standards', 'The FAA could require airlines to train pilots on a new warning system and check whether carriers are following the requirement.'],
      ['Flight data', 'Airlines could send the FAA reports showing when a warning worked, went off by mistake, or failed to appear.']
    ],
    actions: [
      ['Hold a safety hearing', [0, 1, 2, 3], 'Lawmakers could compare FAA incident data with what carriers report and then propose changes to federal law. A hearing can expose gaps, but the hearing itself does not change a rule.'],
      ['Propose an alert requirement', [4, 5, 1, 2], 'The FAA could propose requiring new cockpit alerts. Airlines could flag installation or training constraints. A phased rollout could ease implementation while delaying some benefits.'],
      ['Ask for a longer phase-in', [5, 1, 2, 3], 'A4A could ask the FAA and lawmakers for more time to equip aircraft. A longer phase-in may reduce disruptions but leaves some aircraft without the alerts for longer.']
    ],
    issueNetwork: [
      ["Congressional committee", "House Aviation Subcommittee", "Held a modernization hearing", "In March 2025, the subcommittee heard from airlines, controllers, and government auditors about the country’s air traffic control system. That put staffing and outdated equipment on the same hearing agenda.", 0, ["House hearing record", "https://transportation.house.gov/calendar/eventsingle.aspx?EventID=408260"]],
      ["Federal agency", "Federal Aviation Administration (FAA)", "Ran the controller academy", "The FAA trained air traffic controllers at its academy. The 2024 reauthorization law told the agency to hire as many controllers as its academy could train. That made training capacity part of the policy response.", 1, ["House hearing record", "https://transportation.house.gov/calendar/eventsingle.aspx?EventID=408260"]],
      ["Government auditor", "Government Accountability Office", "Flagged aging equipment", "GAO testified about the work still needed to modernize air traffic control. Its testimony gave lawmakers an independent account of equipment and technology risks.", -1, ["GAO testimony and hearing", "https://transportation.house.gov/calendar/eventsingle.aspx?EventID=408260"]],
      ["Controllers’ union", "National Air Traffic Controllers Association", "Testified about staffing", "Union president Nick Daniels testified at the March 2025 hearing. Controllers’ testimony gave lawmakers a frontline perspective alongside the airline and auditor accounts.", -1, ["Witness list and testimony", "https://transportation.house.gov/calendar/eventsingle.aspx?EventID=408260"]],
      ["Industry association", "Airlines for America (A4A)", "Asked for long-term funding", "A4A asked Congress for a funding approach that would let the FAA plan major technology projects over multiple years. It gave lawmakers a specific way industry wanted them to address aging systems.", 2, ["A4A testimony", "https://transportation.house.gov/uploadedfiles/03-04-2025_aviation_hearing_-_nicholas_calio_-_testimony.pdf"]]
    ],
    source: ['House aviation hearing and A4A testimony', 'https://transportation.house.gov/uploadedfiles/03-04-2025_aviation_hearing_-_nicholas_calio_-_testimony.pdf']
  },
  {
    awardKey: 'crop',
    title: 'Crop insurance',
    shortActors: ["House Agriculture", "USDA Risk Agency", "Crop Alliance"],
    actors: ['House Agriculture Committee', 'USDA Risk Management Agency (RMA)', 'Specialty Crop Farm Bill Alliance'],
    exchanges: [
      ['Program authority', 'If growers say their crops lack workable insurance, the committee could propose changing the farm bill to make more coverage available.'],
      ['Program results', 'RMA could show lawmakers how many orchards buy coverage and how much insurers pay out after freezes.'],
      ['Stakeholder input', 'The committee can invite growers to describe what a bad harvest means for a farm that still owes its workers and suppliers.'],
      ['Grower proposals', 'The alliance can tell lawmakers that a policy based on typical field crops may not fit an orchard that takes years to recover after a freeze.'],
      ['Coverage design', 'RMA could develop a pilot policy for eligible growers whose crop losses are hard to measure under existing coverage.'],
      ['Farm experience', 'Growers can give RMA harvest records and explain which paperwork would make a pilot impractical for smaller farms.']
    ],
    actions: [
      ['Review coverage gaps', [0, 1, 2, 3], 'The committee could compare participation data with testimony from growers. Expanding eligibility may help more farms manage risk and raise program costs.'],
      ['Revise a pilot policy', [4, 5, 1, 2], 'RMA could use growers’ feedback to revise a pilot within existing authority. A program that fits more farms may also need stronger safeguards against inaccurate claims.'],
      ['Propose simpler enrollment', [3, 0, 4, 5], 'The alliance could ask lawmakers and RMA to simplify requirements. Easier enrollment can improve access, while fewer records may make eligibility harder to verify.']
    ],
    issueNetwork: [
      ["Congressional committee", "House Agriculture Committee", "Heard from growers", "In February 2025, the committee took testimony from farm groups, including a grower from Arroyo Grande, California. His testimony brought specialty crops into a hearing on the farm economy.", 0, ["House hearing record", "https://agriculture.house.gov/calendar/eventsingle.aspx?EventID=7839"]],
      ["Federal agency", "USDA Risk Management Agency (RMA)", "Reviewed growers’ ideas", "The alliance included RMA in discussions of proposals for specialty crop insurance. The agency’s participation gave growers a route to share ideas with the office that administers federal crop insurance.", 1, ["Specialty Crop Farm Bill Alliance testimony", "https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf"]],
      ["Insurance practitioners", "Crop insurance agents", "Gave feedback on proposals", "The alliance circulated crop insurance ideas to agents. Their input helped test whether proposals could work through the people who sell and service the policies.", -1, ["Specialty Crop Farm Bill Alliance testimony", "https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf"]],
      ["Researchers", "Academics and actuaries", "Reviewed insurance options", "The alliance asked academics and actuaries for feedback on its proposals. Their review brought research and insurance-risk expertise into recommendations that growers later took to lawmakers.", -1, ["Specialty Crop Farm Bill Alliance testimony", "https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf"]],
      ["Grower alliance", "Specialty Crop Farm Bill Alliance", "Proposed coverage changes", "Ryan Talley told the committee the alliance wanted changes to Whole-Farm Revenue Protection. He connected the proposal to feedback gathered from growers, agents, researchers, and government officials.", 2, ["Specialty Crop Farm Bill Alliance testimony", "https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf"]]
    ],
    source: ['Grower testimony to the House Agriculture Committee', 'https://agriculture.house.gov/uploadedfiles/testimony-package_talley_02.11.2025.pdf']
  },
  {
    awardKey: 'drug',
    title: 'Prescription drug review',
    shortActors: ["House Health", "FDA", "PhRMA"],
    actors: ['House Energy & Commerce Health Subcommittee', 'Food and Drug Administration (FDA)', 'Pharmaceutical Research and Manufacturers of America (PhRMA)'],
    exchanges: [
      ['Fee legislation', 'Lawmakers can write a bill giving the FDA another period of authority to collect fees for reviewing certain drug applications.'],
      ['Review data', 'The FDA can show lawmakers how long reviews take and where gaps in staffing are slowing them down.'],
      ['Testimony access', 'At a fee hearing, the subcommittee can ask drugmakers which parts of the application process routinely delay their work.'],
      ['Industry proposals', 'PhRMA can ask lawmakers to renew the fee program and advocate more predictable FDA review timelines.'],
      ['Review guidance', 'The FDA can tell a drugmaker what trial results and safety data it should include in an application.'],
      ['Fees and input', 'Eligible companies pay application fees under federal law. PhRMA can also tell the FDA where applicants have trouble meeting review requirements.']
    ],
    actions: [
      ['Review the fee program', [0, 1, 2, 3], 'Members could compare FDA workload data with industry requests and revise the bill. More review resources could reduce delays, while lawmakers may ask for more public reporting about performance.'],
      ['Update evidence guidance', [4, 5, 1, 2], 'The FDA could clarify the evidence it expects. Clear guidance can reduce rework, but some applicants may need time or resources to adjust.'],
      ['Request review targets', [5, 1, 2, 3], 'PhRMA could seek more predictable review timelines. Targets can help companies plan, while enough time is still needed to evaluate safety and effectiveness.']
    ],
    issueNetwork: [
      ["Congressional subcommittee", "House Energy & Commerce Health Subcommittee", "Held a fee hearing", "In February 2022, lawmakers considered extending the FDA’s authority to collect fees from certain drug companies. The hearing gave FDA officials, companies, and doctors a place to explain what they wanted the bill to do.", 0, ["House hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=114371"]],
      ["Federal agency", "Food and Drug Administration (FDA)", "Explained how reviews work", "FDA officials Patricia Cavazzoni and Peter Marks testified about the fee programs. Lawmakers heard directly from the agency responsible for reviewing drug and biologic applications.", 1, ["House hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=114371"]],
      ["Physicians’ group", "Doctors for America", "Raised evidence concerns", "Dr. Reshma Ramachandran testified for Doctors for America. Her testimony brought a clinician’s perspective on how the FDA should judge evidence of a drug’s safety and effectiveness.", -1, ["House hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=114371"]],
      ["Generic drug association", "Association for Accessible Medicines", "Testified on generic drugs", "David Gaugh testified for companies that make generic drugs. The hearing put the generic-drug review program alongside the separate fee program for brand-name drugs.", -1, ["House hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=114371"]],
      ["Industry association", "Pharmaceutical Research and Manufacturers of America (PhRMA)", "Urged fee renewal", "PhRMA asked Congress to renew the prescription drug fee program. That put the companies’ case for a predictable FDA review process on the hearing record.", 2, ["House hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=114371"]]
    ],
    source: ['House hearing on FDA user-fee reauthorization', 'https://www.govinfo.gov/content/pkg/CHRG-117hhrg57563/html/CHRG-117hhrg57563.htm']
  },
  {
    awardKey: 'air',
    title: 'Air quality standards',
    shortActors: ["House Environment", "EPA", "Manufacturers (NAM)"],
    actors: ['House Energy & Commerce Environment Subcommittee', 'Environmental Protection Agency (EPA)', 'National Association of Manufacturers (NAM)'],
    exchanges: [
      ['Law and oversight', 'If states are struggling to meet a deadline, the subcommittee can hold a hearing and propose changing the timeline in federal law.'],
      ['Air quality evidence', 'EPA can show lawmakers where monitors record unhealthy air and explain how it used those measurements.'],
      ['Legislative hearing', 'The subcommittee can invite manufacturers to explain what a new air standard could mean for equipment purchases and production schedules.'],
      ['Manufacturing input', 'NAM could describe how long it takes factories to order cleaner equipment and ask Congress to change an implementation deadline.'],
      ['Standards and rules', 'EPA can set a national air quality standard. States then have roles in carrying it out, including developing plans to reduce pollution where needed.'],
      ['Costs and comments', 'Manufacturers can send EPA estimates of how much pollution particular equipment would prevent and what installation would cost.']
    ],
    actions: [
      ['Hold a standards hearing', [0, 1, 2, 3], 'Lawmakers could hear about EPA’s scientific basis and concerns about compliance costs. Testimony can inform legislation while the agency remains bound by existing law.'],
      ['Propose a rule', [4, 5, 1, 2], 'EPA could propose a rule and review comments about available technology. A staged approach could give facilities time to adjust while extending exposure to pollution.'],
      ['Ask for more time', [3, 0, 4, 5], 'NAM could seek more time to make equipment changes. Lawmakers and regulators would weigh those constraints against the health costs of delaying improvements.']
    ],
    issueNetwork: [
      ["Congressional subcommittee", "House Energy & Commerce Environment Subcommittee", "Reviewed a draft bill", "In 2024, the subcommittee heard testimony on a draft bill changing how air quality standards would be reviewed and put into practice. The hearing gave lawmakers examples to consider before markup.", 0, ["House air quality hearing", "https://energycommerce.house.gov/events/environment-manufacturing-and-critical-materials-subcommittee-hearing-safeguarding-american-prosperity-and-people-s-livelihoods-legislation-to-modernize-air-quality-standards-1"]],
      ["Federal agency", "Environmental Protection Agency (EPA)", "Tightened the particle limit", "In February 2024, EPA announced a stricter annual standard for fine-particle pollution, lowering it from 12 to 9 micrograms per cubic meter. The new standard was a focus of the congressional debate.", 1, ["EPA final rule", "https://www.epa.gov/pm-pollution/final-reconsideration-national-ambient-air-quality-standards-particulate-matter-pm"]],
      ["State regulator", "Georgia Environmental Protection Division", "Testified on implementation", "Georgia’s deputy environmental protection director testified at the hearing. That gave lawmakers the perspective of a state responsible for putting federal air standards into practice.", -1, ["House air quality hearing", "https://energycommerce.house.gov/events/environment-manufacturing-and-critical-materials-subcommittee-hearing-safeguarding-american-prosperity-and-people-s-livelihoods-legislation-to-modernize-air-quality-standards-1"]],
      ["Industry association", "American Forest & Paper Association", "Testified on permitting", "The paper and wood products industry testified while the subcommittee considered changes. Its testimony put permitting and implementation concerns before lawmakers.", -1, ["House air quality hearing", "https://energycommerce.house.gov/events/environment-manufacturing-and-critical-materials-subcommittee-hearing-safeguarding-american-prosperity-and-people-s-livelihoods-legislation-to-modernize-air-quality-standards-1"]],
      ["Industry association", "National Association of Manufacturers (NAM)", "Testified on manufacturing", "NAM’s Christopher Netram testified during the bill hearing. He gave lawmakers manufacturers’ perspective on how the standards would affect facilities and permits.", 2, ["House air quality hearing", "https://energycommerce.house.gov/events/environment-manufacturing-and-critical-materials-subcommittee-hearing-safeguarding-american-prosperity-and-people-s-livelihoods-legislation-to-modernize-air-quality-standards-1"]]
    ],
    source: ['House subcommittee record on air quality standards and industry testimony', 'https://energycommerce.house.gov/posts/subcommittee-chair-carter-opening-remarks-at-environment-subcommittee-markup-of-a-bill-to-modernize-air-quality-standards']
  },
  {
    awardKey: 'wireless',
    title: 'Wireless networks',
    shortActors: ['House Communications', 'FCC', 'CTIA'],
    actors: ['House Communications and Technology Subcommittee', 'Federal Communications Commission (FCC)', 'CTIA'],
    exchanges: [
      ['Auction authority', 'The subcommittee can work on a bill authorizing the FCC to auction licenses for frequencies that wireless carriers can use.'],
      ['Spectrum plans', 'The FCC can tell lawmakers which bands are available and which already carry signals people depend on.'],
      ['Wireless hearing', 'In a House spectrum hearing, the subcommittee can ask CTIA where wireless networks are running out of room to carry data.'],
      ['Auction requests', 'CTIA can ask Congress to authorize future auctions so carriers can plan where to expand service.'],
      ['Wireless licenses', 'The FCC can auction a license and set limits on how much power a carrier’s towers can use on that frequency.'],
      ['Interference data', 'Carriers can submit measurements showing whether equipment on a nearby frequency would interfere with the proposed wireless service.']
    ],
    actions: [
      ['Hold a spectrum hearing', [0, 1, 2, 3], 'Lawmakers could compare the FCC’s technical plans with carriers’ demand for frequencies. Moving faster could expand service sooner and give existing users less time to adjust.'],
      ['Set license conditions', [4, 5, 1, 2], 'The FCC could limit transmitter power to reduce interference. That could protect nearby users while requiring carriers to install more equipment.'],
      ['Ask for more spectrum', [3, 0, 1, 2], 'CTIA could press for additional auctions. The FCC could explain whether those frequencies are already needed for other services.']
    ],
    issueNetwork: [
      ["Congressional subcommittee", "House Communications and Technology Subcommittee", "Held a spectrum hearing", "In July 2019, the subcommittee held a hearing on how radio frequencies should be allocated. It heard from federal agencies and wireless companies, including smaller carriers.", 0, ["House spectrum hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797"]],
      ["Federal agency", "Federal Communications Commission (FCC)", "Explained spectrum management", "FCC engineer Julius Knapp briefed lawmakers on the agency’s work managing radio frequencies. This gave the committee technical context for considering how to make more bands available.", 1, ["House spectrum hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797"]],
      ["Federal agency", "National Telecommunications and Information Administration", "Represented federal users", "Derek Khlopin testified for NTIA, which manages federal government uses of radio frequencies. That put existing federal uses in the discussion alongside demand from commercial wireless networks.", -1, ["House spectrum hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797"]],
      ["Carrier association", "Competitive Carriers Association", "Spoke for smaller carriers", "Tim Donovan testified for the Competitive Carriers Association. Lawmakers heard from carriers outside the largest national providers when considering how spectrum policy would affect competition.", -1, ["House spectrum hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797"]],
      ["Industry association", "CTIA", "Testified on wireless demand", "CTIA’s representative testified at the spectrum hearing. Its testimony gave lawmakers the wireless industry’s case for making more frequencies available for broadband.", 2, ["House spectrum hearing witness statements", "https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797"]]
    ],
    source: ['House spectrum hearing with FCC and CTIA testimony', 'https://docs.house.gov/Committee/Calendar/ByEvent.aspx?EventID=109797']
  },
  {
    awardKey: 'deposit',
    title: 'Bank deposit insurance',
    shortActors: ['House Financial Services', 'FDIC', 'Texas Bankers'],
    actors: ['House Financial Services Committee', 'Federal Deposit Insurance Corporation (FDIC)', 'Texas Bankers Association'],
    exchanges: [
      ['Coverage legislation', 'After bank failures, the committee can write a bill to change which deposits are insured. Congress must pass it before coverage changes.'],
      ['Failure data', 'The FDIC can compare how much a failure would cost its fund under current coverage and under a proposal to cover more payroll accounts.'],
      ['Banking hearing', 'The committee can ask the association how a proposed change would affect a neighborhood bank and the businesses that use it.'],
      ['Coverage proposals', 'Bankers can explain how quickly customers pulled money during a recent scare and argue for changes to coverage or assessments.'],
      ['Insurance rules', 'The FDIC administers the insurance fund and sets the assessments insured banks pay under federal law.'],
      ['Bank assessments', 'Insured banks contribute assessments to the fund. Their association can comment on a proposed rate and show how it might affect smaller banks.']
    ],
    actions: [
      ['Review bank failures', [0, 1, 2, 3], 'The committee could compare FDIC data with bankers’ accounts of deposit withdrawals. That could help lawmakers decide which accounts, if any, warrant broader coverage.'],
      ['Revise assessment rates', [4, 5, 1, 2], 'The FDIC could propose changes to what banks pay. Higher assessments can strengthen the fund and raise costs for insured banks.'],
      ['Ask for more coverage', [3, 0, 1, 2], 'The association could ask for broader coverage for certain deposits. That could build depositor confidence and increase the fund’s exposure when banks fail.']
    ],
    issueNetwork: [
      ["Congressional committee", "House Financial Services Committee", "Compared coverage proposals", "At a November 2025 hearing, the committee considered changes to deposit insurance, including possible protection for more business deposits. It put costs and depositor confidence on the same agenda.", 0, ["Financial Services Committee hearing recap", "https://financialservices.house.gov/news/documentsingle.aspx?DocumentID=410910"]],
      ["Federal agency", "Federal Deposit Insurance Corporation (FDIC)", "Published reform options", "After the 2023 bank failures, the FDIC published options including higher coverage for certain business payment accounts. That gave Congress a concrete alternative to consider alongside broader coverage changes.", 1, ["FDIC reform options", "https://www.fdic.gov/analysis/options-deposit-insurance-reforms"]],
      ["Bank executive", "James Ryan, Old National Bancorp", "Urged targeted coverage", "Ryan asked Congress to expand coverage for business operating accounts. His testimony explained why a business account used for ordinary expenses might need different treatment from other large deposits.", -1, ["Financial Services Committee hearing recap", "https://financialservices.house.gov/news/documentsingle.aspx?DocumentID=410910"]],
      ["Community bank executive", "Jill Castilla, Citizens Bank of Edmond", "Described new reporting costs", "Castilla told lawmakers that collecting more detailed deposit data could require new software and staff time. That gave the committee a concrete example of what new reporting requirements could cost a small bank.", -1, ["Financial Services Committee hearing recap", "https://financialservices.house.gov/news/documentsingle.aspx?DocumentID=410910"]],
      ["Banking association", "Texas Bankers Association", "Urged further review", "The association’s president, Chris Furlow, told lawmakers that more work was needed before changing coverage. This put a cautionary industry view next to calls for targeted expansion.", 2, ["Financial Services Committee hearing recap", "https://financialservices.house.gov/news/documentsingle.aspx?DocumentID=410910"]]
    ],
    source: ['House hearing on deposit insurance with Texas Bankers Association testimony', 'https://financialservices.house.gov/calendar/eventsingle.aspx?EventID=410904']
  },
  {
    awardKey: 'truck',
    title: 'Commercial trucking',
    shortActors: ['House Small Business', 'FMCSA', 'Trucking Associations'],
    actors: ['House Small Business Contracting and Workforce Subcommittee', 'Federal Motor Carrier Safety Administration (FMCSA)', 'American Trucking Associations (ATA)'],
    exchanges: [
      ['Rule oversight', 'At a hearing about driving-hour limits, lawmakers can ask whether the rule is reducing fatigue and how it affects small trucking companies.'],
      ['Safety analysis', 'FMCSA can explain the crash data and fatigue research it used to set driving or rest limits.'],
      ['Trucking hearing', 'The subcommittee can invite ATA to explain what a required break means for a driver who is still waiting for a warehouse to unload the truck.'],
      ['Scheduling concerns', 'ATA can give lawmakers examples of routes disrupted by a rule and ask for more flexibility in when drivers take breaks.'],
      ['Driving-hour limits', 'FMCSA sets hours-of-service limits and can check records to see whether a carrier followed them.'],
      ['Fleet data', 'A trucking company can submit dispatch records and explain how a proposed break rule would work on a long route.']
    ],
    actions: [
      ['Question the hours rule', [0, 1, 2, 3], 'Lawmakers could compare agency fatigue research with carrier schedules. The hearing could inform a legislative proposal or a request for the agency to revisit its rule.'],
      ['Propose a rest rule', [4, 5, 1, 2], 'The agency could propose changing how drivers take rest breaks. More flexibility could help carriers handle delays, while poorly timed breaks could leave drivers more fatigued.'],
      ['Ask for flexible breaks', [5, 1, 2, 3], 'ATA could provide fleet data and ask regulators and lawmakers to consider different break schedules. Those proposals would still need to address safety risks.']
    ],
    issueNetwork: [
      ["Congressional subcommittee", "House Small Business Contracting and Workforce Subcommittee", "Heard from small trucking firms", "In November 2013, the subcommittee held a hearing on what new driving-hour rules meant for small businesses. It gave carriers and freight brokers a place to describe how the rules affected their work.", 0, ["House hearing on driving-hour rules", "https://smallbusiness.house.gov/calendar/eventsingle.aspx?EventID=350593"]],
      ["Federal agency", "Federal Motor Carrier Safety Administration (FMCSA)", "Changed rest requirements", "FMCSA’s rule required a driver using the 34-hour restart to take two overnight periods and limited use of the restart to once in seven days. The rules applied beginning in July 2013.", 1, ["FMCSA summary of the 2013 rule", "https://www.fmcsa.dot.gov/sites/fmcsa.dot.gov/files/docs/Visor_Cards_Summary_of_Hours-Of-Service_Regulations_July_2013.pdf"]],
      ["Freight brokers", "Transportation Intermediaries Association", "Testified on delivery effects", "A witness for freight brokers testified at the 2013 hearing. The committee heard from businesses arranging shipments as well as companies actually driving the trucks.", -1, ["House hearing on driving-hour rules", "https://smallbusiness.house.gov/calendar/eventsingle.aspx?EventID=350593"]],
      ["Congress", "House and Senate", "Suspended parts of the rule", "Congress used spending legislation to suspend parts of the restart requirements pending research. FMCSA later removed those provisions, showing a concrete way lawmakers affected implementation.", 0, ["FMCSA notice on the restart provisions", "https://www.fmcsa.dot.gov/regulations/federal-register-documents/2019-19648"]],
      ["Trucking association", "American Trucking Associations (ATA)", "Testified on carrier schedules", "Duane Long testified for ATA about the effects of the hours-of-service rule. His testimony gave lawmakers an example of how a federal rule changed day-to-day carrier operations.", 2, ["House hearing on driving-hour rules", "https://smallbusiness.house.gov/calendar/eventsingle.aspx?EventID=350593"]]
    ],
    source: ['House hearing on FMCSA driving-hour rules with ATA testimony', 'https://smallbusiness.house.gov/calendar/eventsingle.aspx?EventID=350593']
  },
  {
    awardKey: 'jet',
    title: 'F-35 Lightning II',
    shortActors: ['Senate Armed Services', 'F-35 Program Office', 'Lockheed Martin'],
    actors: ['Senate Armed Services Committee', 'Department of Defense F-35 Joint Program Office (JPO)', 'Lockheed Martin'],
    groupRole: 'Defense contractor',
    image: ['assets/iron-triangles/f35-lightning-ii.jpg', 'An F-35A Lightning II taking flight', 'Photo by Airman 1st Class Ericka Woolever', 'https://www.dvidshub.net/image/5410487/f-35a-lightning-ii-takes-flight-aviano-air-base'],
    exchanges: [
      ['Program oversight', 'The Senate Armed Services Committee can ask program officials about aircraft delays and recommend changes to what the defense bill authorizes.'],
      ['Cost and test reports', 'The program office can tell senators how many aircraft were scheduled for delivery and explain why any are behind schedule.'],
      ['Industry hearings', 'The committee can call Lockheed Martin to testify about how quickly its production line can deliver F-35s.'],
      ['Production testimony', 'Lockheed Martin can tell lawmakers whether ordering more planes at once would change unit costs or supplier staffing.'],
      ['Contracts and testing', 'The program office can set delivery and testing requirements in the contract and check whether aircraft meet them.'],
      ['Aircraft and updates', 'Lockheed Martin builds and delivers the aircraft and tells the program office how it plans to address problems found during production or testing.']
    ],
    actions: [
      ['Hold a cost hearing', [0, 1, 2, 3], 'The committee could compare the program office’s cost estimates with the contractor’s production plans. Lawmakers could then request more reporting or revise what the defense bill authorizes.'],
      ['Review a delivery delay', [4, 5, 1, 2], 'The program office could ask the contractor to explain a delay and propose a revised schedule. Accepting a delay can give workers time to address problems, but the services would receive aircraft later.'],
      ['Request a larger order', [3, 0, 1, 2], 'The contractor could explain how larger orders might affect costs. Lawmakers and the program office would weigh those estimates against other defense needs.']
    ],
    source: ['Senate hearing on the F-35 Joint Strike Fighter program', 'https://www.armed-services.senate.gov/hearings/16-04-26-f-35-joint-strike-fighter-program-']
  },
  {
    awardKey: 'aca',
    title: 'Affordable Care Act (Obamacare)',
    image: ['assets/presidents/barack-obama.jpg', 'President Barack Obama'],
    network: [
      ['Congress', '111th Congress', 'Passed the law', 'In 2010, Congress passed the ACA and President Obama signed it. One provision let young adults stay on a parent’s health plan until age 26. The statute gave federal agencies and states provisions to carry out.', 0, ['Text of the ACA', 'https://www.govinfo.gov/app/details/PLAW-111publ148']],
      ['Federal agencies', 'HHS and CMS', 'Opened HealthCare.gov', 'CMS operated the federal Marketplace so people in participating states could compare and select insurance plans. HHS tracked plan selections, publishing data that lawmakers and the public could use to evaluate the rollout.', 1, ['First enrollment report', 'https://aspe.hhs.gov/reports/health-insurance-marketplace-summary-enrollment-report-initial-annual-open-enrollment-period-1']],
      ['Professional association', 'American Medical Association (AMA)', 'Supported the reform', 'The AMA backed health reform in 2010. After passage, it published a guide explaining what the ACA meant for doctors and patients. It participated both as an advocate during debate and as a source of guidance during implementation.', 2, ['AMA guide for physicians', 'https://www.ama-assn.org/media/11121/download']],
      ['Congressional analysis', 'Congressional Budget Office', 'Estimated the cost', 'CBO and the Joint Committee on Taxation estimated how the bill would affect federal spending, revenues, and insurance coverage. That gave lawmakers a way to weigh expected costs and coverage before voting.', -1, ['CBO’s analysis', 'https://www.cbo.gov/publication/44008']],
      ['State government', 'Covered California', 'Ran a state marketplace', 'California set up its own marketplace. During the first enrollment period, Californians could shop for plans through Covered California, showing how a national law could be carried out through a state-run program.', -1, ['Enrollment by state', 'https://aspe.hhs.gov/reports/health-insurance-marketplace-summary-enrollment-report-initial-annual-open-enrollment-period-1']]
    ],
    source: ['CMS overview of Affordable Care Act insurance oversight', 'https://beta.cms.gov/marketplace/about/oversight']
  },
  {
    awardKey: 'artemis',
    title: 'Artemis Moon rocket',
    shortActors: ['Senate Commerce', 'NASA', 'Boeing'],
    actors: ['Senate Commerce, Science, and Transportation Committee', 'NASA', 'Boeing'],
    groupRole: 'Aerospace contractor',
    image: ['assets/iron-triangles/artemis-i.jpg', 'The Space Launch System rocket lifting off on Artemis I', 'NASA launch photograph', 'https://images.nasa.gov/details/KSC-20221116-PH-ILW01_0076'],
    exchanges: [
      ['Program authority', 'The committee can ask NASA where the Space Launch System fits in its lunar plans and propose changing the program’s direction in an authorization bill.'],
      ['Launch plans', 'NASA can tell lawmakers how late rocket hardware would affect a launch date and explain the costs of revising the schedule.'],
      ['Industry hearings', 'Lawmakers can invite Boeing or another contractor to explain what is slowing delivery of a rocket component.'],
      ['Production estimates', 'Boeing can tell lawmakers how much lead time it needs to order parts and hire workers for future rocket stages.'],
      ['Build contracts', 'NASA contracts with Boeing to build the core stage and oversees tests before it accepts the hardware for a mission.'],
      ['Rocket stages', 'Boeing delivers core stages to NASA and reports test results and production delays while the agency plans launches.']
    ],
    actions: [
      ['Review the launch schedule', [0, 1, 2, 3], 'Lawmakers can compare NASA’s schedule with what the contractor expects to deliver. They can request more reporting before deciding whether to change program direction.'],
      ['Review a late delivery', [4, 5, 1, 2], 'NASA could ask for a revised delivery plan. Extra time could let the contractor finish testing while delaying when a launch can happen.']
    ],
    source: ['NASA Artemis II press kit and contractor roles', 'https://www.nasa.gov/artemis-ii-press-kit/']
  },
  {
    awardKey: 'meals',
    title: 'School meals',
    shortActors: ['Senate Agriculture', 'USDA', 'School Nutrition Assn.'],
    actors: ['Senate Agriculture, Nutrition, and Forestry Committee', 'U.S. Department of Agriculture (USDA)', 'School Nutrition Association (SNA)'],
    image: ['assets/iron-triangles/school-meal.jpg', 'A school meal served on a tray', 'USDA school meals photograph', 'https://www.fna.usda.gov/schoolmeals'],
    exchanges: [
      ['Program oversight', 'Senators can ask whether federal reimbursements keep pace with meal costs and propose changes for Congress to enact.'],
      ['Meal program data', 'USDA can provide meal participation numbers and explain how schools are implementing nutrition standards.'],
      ['Cafeteria testimony', 'A Senate committee can invite a school nutrition director to describe the cost of preparing lunch for hundreds of students each day.'],
      ['Funding requests', 'The School Nutrition Association can ask Congress to raise reimbursements, explaining how food prices, wages, and equipment affect school kitchens.'],
      ['Meal standards', 'USDA can set meal standards and give districts guidance on how to meet them, such as how to phase in new nutrition requirements.'],
      ['Kitchen feedback', 'Cafeteria staff can tell USDA which ingredients are available from suppliers and whether changing a menu would require equipment they do not have.']
    ],
    actions: [
      ['Hold a school meals hearing', [0, 1, 2, 3], 'Senators could compare USDA participation data with reports from cafeteria directors. A higher reimbursement could help schools cover food and staff costs while increasing federal spending.'],
      ['Update meal standards', [4, 5, 1, 2], 'USDA can consider how schools would meet new standards. A gradual rollout gives kitchens time to adjust while taking longer to change what students are served.']
    ],
    source: ['School Nutrition Association testimony before Senate Agriculture', 'https://www.agriculture.senate.gov/imo/media/doc/Testimony_Bauscher.pdf']
  },
  {
    awardKey: 'tiktok',
    title: 'TikTok ownership law',
    image: ['assets/organization-logos/tiktok.png', 'TikTok logo'],
    network: [
      ['Congress', '118th Congress', 'Passed a divestiture law', 'Congress passed a law in April 2024 that barred app stores and hosting services from supporting TikTok unless it separated from ByteDance in a way that met the law’s requirements. That put a potential change of ownership at the center of the dispute.', 0],
      ['Federal executive', 'Justice Department', 'Defended the law in court', 'Government lawyers argued that ByteDance’s control could give China access to sensitive U.S. user data. That concern became a central reason the Supreme Court gave for upholding the challenged provisions.', 1],
      ['Company', 'TikTok and ByteDance', 'Challenged the law', 'TikTok and ByteDance sued, arguing that the law burdened their speech and would disrupt how TikTok selected videos for users. Their challenge brought Congress’s national security rationale before the courts.', 2],
      ['Users', 'TikTok creators', 'Filed their own challenge', 'Two groups of TikTok users and creators petitioned for review. They argued the law would take away a platform they used to speak and reach audiences. The Supreme Court considered their case alongside the companies’ case.', -1],
      ['Federal courts', 'U.S. Supreme Court', 'Upheld the challenged provisions', 'On January 17, 2025, the Court ruled that the challenged provisions did not violate these parties’ First Amendment rights. The ruling allowed the law to stand against their challenge.', -1]
    ],
    source: ['Supreme Court decision in TikTok Inc. v. Garland', 'https://www.supremecourt.gov/opinions/24pdf/24-656_ca7d.pdf']
  },
  {
    awardKey: 'ev',
    title: 'Electric vehicle charging',
    image: ['assets/iron-triangles/ev-charging.jpg', 'A public electric vehicle charging station', 'U.S. Department of Energy charging photograph', 'https://afdc.energy.gov/fuels/electricity-charging-public'],
    network: [
      ['Congress', '117th Congress', 'Created the charging program', 'The 2021 infrastructure law created the National Electric Vehicle Infrastructure Formula Program. It set aside federal money so states could build chargers along major routes.', 0, ['FHWA program overview', 'https://highways.fhwa.dot.gov/iija/fact-sheets/national-electric-vehicle-infrastructure-formula-program']],
      ['Federal agency', 'Federal Highway Administration', 'Set charging requirements', 'FHWA required federally funded charging stations to meet minimum standards. The federal program helped pay for the Ohio site, which opened with four fast-charging ports.', 1, ['Ohio’s first station', 'https://content.govdelivery.com/accounts/USEERE/bulletins/37ff771']],
      ['Charging operator', 'EVgo', 'Installed four fast chargers', 'EVgo installed the fast chargers at a Pilot Travel Center in London, Ohio. That turned federal and state plans into a place where drivers could plug in.', 2, ['DriveOhio opening announcement', 'https://drive.ohio.gov/about/news/december-2023-governor-dewine-odot-celebrate-opening-of-first-new-ev']],
      ['Site owner', 'Pilot Travel Centers', 'Provided the site and owned the chargers', 'Pilot owned the chargers and put them at an existing travel center off Interstate 70. Drivers gained a charging stop at a location already serving highway travelers.', -1, ['DriveOhio opening announcement', 'https://drive.ohio.gov/about/news/december-2023-governor-dewine-odot-celebrate-opening-of-first-new-ev']],
      ['State agency', 'Ohio Department of Transportation', 'Selected projects and opened the site', 'Ohio DOT selected charging sites for the federal program. In December 2023, it opened the London site, the first new charging station built under the program.', -1, ['Ohio deployment plan', 'https://dam.assets.ohio.gov/image/upload/drive.ohio.gov/programs/electric/presentations/2024-public-meeting.pdf']]
    ],
    source: ['FHWA overview of the national charging program', 'https://highways.fhwa.dot.gov/iija/fact-sheets/national-electric-vehicle-infrastructure-formula-program']
  }
];

const marks = {
  'House Aviation Subcommittee': 'house-transportation.png',
  'House Agriculture Committee': 'house-agriculture.png',
  'House Energy & Commerce Health Subcommittee': 'house-energy-commerce.png',
  'House Energy & Commerce Environment Subcommittee': 'house-energy-commerce.png',
  'House Communications and Technology Subcommittee': 'house-energy-commerce.png',
  'House Financial Services Committee': 'house-financial-services.svg',
  'House Small Business Contracting and Workforce Subcommittee': 'house-small-business.png',
  'Senate Armed Services Committee': 'senate-armed-services.svg',
  'Senate Commerce, Science, and Transportation Committee': 'senate-commerce.png',
  'Senate Agriculture, Nutrition, and Forestry Committee': 'senate-agriculture.svg',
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
const traceButton = byId('iron-play');
const caseControl = byId('iron-case');
const result = byId('iron-result');
const inspector = byId('iron-inspector');
const guide = byId('iron-guide');
const compare = byId('compare');
const worksheet = byId('worksheet');
let notes = false;
let selectedControl = null;
const list = byId('exchange-list');
const labelPanel = byId('arrow-labels');
const paths = [...map.querySelectorAll('[data-line]')];
const svgNamespace = 'http://www.w3.org/2000/svg';
const traceLayer = document.createElementNS(svgNamespace, 'svg');
traceLayer.setAttribute('viewBox', '0 0 600 450');
traceLayer.setAttribute('preserveAspectRatio', 'none');
traceLayer.setAttribute('aria-hidden', 'true');
traceLayer.classList.add('iron-trace-layer');
map.append(traceLayer);

const trails = paths.map(path => {
  const pulse = document.createElementNS(svgNamespace, 'path');
  pulse.setAttribute('d', ['M-11 -9H11V9H-11Z M-7 -4H7 M-7 1H7 M-7 5H2',
    'M-10 -10H10V10H-10Z M-6 6V1 M0 6V-4 M6 6V-7',
    'M-11 -8H11V8H-11Z M-11 -8L0 1L11 -8',
    'M-11 -9H11V5H0L-6 10V5H-11Z M-7 -3H7',
    'M-10 -11H10V11H-10Z M-6 0L-1 5L6 -5',
    'M-11 -9H11V5H1L-5 10V5H-11Z M-7 -3H7'][paths.indexOf(path)]);
  pulse.classList.add('iron-trail');
  traceLayer.append(pulse);
  const length = path.getTotalLength();
  const frames = Array.from({length: 17}, (_, index) => {
    const point = path.getPointAtLength(length * index / 16);
    return {transform: 'translate(' + point.x + 'px, ' + point.y + 'px)', opacity: 1, offset: index / 16 * .94};
  });
  frames.push({...frames.at(-1), opacity: 0, offset: 1});
  return {pulse, frames};
});
let current = scenarios[0];
let motion = [];
let traceTimer = null;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const workspace = map.closest('.iron-workspace');
const actorAt = index => actorControls[index].closest('.actor');

function stopTrace() {
  clearTimeout(traceTimer);
  traceTimer = null;

  traceButton.textContent = 'Trace action';
  workspace.classList.remove('is-tracing');
  paths.forEach(path => path.classList.remove('is-traced'));
}

function highlightExchange(index) {
  for (const animation of motion) animation.cancel();
  motion = [];
  paths.forEach((path, i) => path.classList.toggle('active', i === index));
  const direction = directions[index];
  actorControls.forEach((_, role) => {
    actorAt(role).classList.toggle('is-sending', direction?.[0] === role);
    actorAt(role).classList.toggle('is-receiving', direction?.[1] === role);
  });
  if (!direction || reducedMotion.matches) return;
  const {pulse, frames} = trails[index];
  motion.push(pulse.animate(frames, {duration: 1250, easing: 'linear'}));
  motion.push(actorAt(direction[1]).animate([
    {filter: 'drop-shadow(0 0 0 transparent)'},
    {filter: 'drop-shadow(0 0 13px #c38248)', offset: .32},
    {filter: 'drop-shadow(0 0 0 transparent)'}
  ], {duration: 500, delay: 1170, easing: 'ease-out'}));
}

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
    if (['senate-armed-services.svg', 'senate-agriculture.svg', 'house-financial-services.svg'].includes(file)) image.classList.add('mark-on-dark');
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

const reasons = [
  'Lawmakers need information to oversee programs. Agencies need legal authority and funding to keep working.',
  'Lawmakers want to hear how a policy affects people. The group wants a say before lawmakers act.',
  'The agency needs evidence from people affected by its rules. The group wants rules its members can follow.'
];

const ongoing = {
  'Airline safety': ['Reports on runway incidents help lawmakers decide where the FAA needs more support.', 'Lawmakers need examples from flights. Airlines want time to adapt to new safety rules.', 'Pilots spot problems with alerts. The FAA can use their reports to improve training rules.'],
  'Crop insurance': ['Congress needs results before changing coverage. The agency needs authority to try new plans.', 'Farmers want coverage that fits their crops. Lawmakers need to know where current plans fall short.', 'Growers know which losses are hard to prove. That helps the agency design coverage farmers can use.'],
  'Prescription drug review': ['Congress uses FDA review times to judge whether the fee program works.', 'Lawmakers need to know how fees affect drugmakers. Companies want predictable review times.', 'The FDA needs evidence about new drugs. Companies need to know what evidence to submit.'],
  'Air quality standards': ['Congress checks results. The EPA explains what the law lets it do.', 'Manufacturers want lawmakers to understand costs. Lawmakers need examples from factories.', 'The EPA needs data from plants. Manufacturers need clear rules for meeting the limits.'],
  'Wireless networks': ['Congress decides whether to allow auctions. The FCC knows which frequencies are available.', 'Lawmakers need estimates of demand. Carriers want access to more frequencies.', 'The FCC needs reports of interference. Carriers need licenses to operate.'],
  'Bank deposit insurance': ['Congress uses reports on bank failures to weigh changes in coverage.', 'Banks want a say in coverage changes. Lawmakers need to know how customers might react.', 'The FDIC needs bank data to measure risk. Banks need to know what they owe.'],
  'Commercial trucking': ['Lawmakers check whether driving limits improve safety. The agency supplies the evidence.', 'Truckers want workable schedules. Lawmakers need to hear how limits affect deliveries.', 'The agency needs real driving records. Carriers need to know when drivers must rest.'],
  'F-35 Lightning II': ['Senators need progress reports before recommending future spending. The office needs continued funding.', 'Senators need delivery estimates. The contractor wants future orders.', 'The office needs aircraft that pass its tests. The contractor needs clear terms to get paid.'],
  'Artemis Moon rocket': ['NASA needs support for future missions. Senators need reliable cost and launch estimates.', 'Lawmakers need realistic schedules. Boeing wants future work.', 'NASA depends on rocket deliveries. Boeing depends on NASA contracts.'],
  'School meals': ['Congress needs results to judge the program. USDA needs funding to run it.', 'Schools want enough money for meals. Lawmakers need to know what a meal costs.', 'USDA needs feedback from kitchens. Schools need standards they can meet.']
};

function exchangeRow(index, detail) {
  const [from,to] = directions[index];
  const [label, explanation] = current.exchanges[index];
  const row = element('div','');
  row.className = detail ? 'exchange-row' : 'exchange-row trace-row';
  row.append(element('strong', (index+1) + '. ' + label),
    element('span',current.shortActors[from]+' → '+current.shortActors[to]));
  if (detail) row.append(element('p',explanation));
  return row;
}

const arrowButtons = directions.map((_, i) => {
  const button = element('button', '');
  button.type = 'button';
  button.className = 'arrow-' + i;
  button.setAttribute('aria-controls', inspector.id);
  button.addEventListener('click', () => {
    const reverse = i ^ 1;
    showResult(current.exchanges[i][0], '', [i], button);
    if (inspector.hidden) return;
    const pair='triangle:'+current.awardKey+':'+Math.floor(i/2);
    void triangleEarned.then(mark=>mark(pair));
    paths[reverse].classList.add('paired');
    arrowButtons[reverse].classList.add('paired');
    result.replaceChildren(exchangeRow(i,true), exchangeRow(reverse,true),
      element('h4','Why they work together'),element('p',(ongoing[current.title] || reasons)[Math.floor(i/2)]));
    if (!reducedMotion.matches) {
      const {pulse,frames} = trails[reverse];
      motion.push(pulse.animate(frames,{duration:1250,delay:1300}));
    }
  });
  labelPanel.append(button);
  return button;
});

function showResult(title, explanation, active, trigger = null) {
  stopTrace();
  document.querySelectorAll('.iron-network-map path.selected').forEach(path => path.classList.remove('selected'));
  if (trigger && trigger === selectedControl && trigger !== traceButton) {
    showResult('', '', []);
    return;
  }
  selectedControl?.setAttribute('aria-expanded', 'false');
  selectedControl = trigger;
  selectedControl?.setAttribute('aria-expanded', 'true');
  inspector.hidden = !title;
  guide.hidden = !!title;
  paths.forEach(path => path.classList.remove('unrelated','paired'));
  arrowButtons.forEach(button => button.classList.remove('unrelated','paired'));
  result.replaceChildren(...(title ? [element('h3', title), element('p', explanation)] : []));
  highlightExchange(active[0]);
}

const networkView = byId('iron-network-view');
const triangleView = map.closest('.iron-layout');
const exchangeView = list.closest('.iron-exchanges');

// Roles follow the participants on the map. A blank role means influence on this decision.
const debates = {
  'Airline safety': [['Oversight','Training'], 'How can airports prevent collisions?', 'Controllers raised staffing concerns. Airlines wanted steady funding. Auditors pointed to aging equipment.', 'Congress decides funding. The FAA trains controllers and runs the air traffic system.'],
  'Crop insurance': [['Legislation','Program rules'], 'Which crops should insurance cover?', 'Growers proposed changes. Agents explained how policies work on farms. Researchers checked the risks.', 'Congress sets the program’s limits. USDA reviews coverage options within those limits.'],
  'Prescription drug review': [['Legislation','Drug approval'], 'How should drug reviews be funded?', 'Drugmakers wanted to renew fees that help pay for reviews. Doctors questioned the evidence used to approve drugs.', 'Congress decides whether to renew the fees. The FDA decides whether to approve a drug.'],
  'Air quality standards': [['Legislation','Air standards'], 'How clean must the air be?', 'The EPA tightened pollution limits. State officials explained how to meet them. Manufacturers raised concerns about permits.', 'The EPA sets standards under the Clean Air Act. Congress can change the law.'],
  'Wireless networks': [['Legislation','Civilian use','Federal use'], 'Who can use radio frequencies?', 'Wireless companies wanted more capacity. Smaller carriers wanted access too. Federal agencies also needed space on the airwaves.', 'The FCC manages use outside the federal government. NTIA manages federal use. Congress sets the law.'],
  'Bank deposit insurance': [['Legislation','Program rules'], 'Should more deposits be insured?', 'One banker wanted more protection for business accounts. Others raised costs or asked lawmakers to study the change first.', 'The FDIC presented options. Congress can change the legal coverage limit.'],
  'Commercial trucking': [['Oversight','Rest rules',null,'Legislation'], 'When must drivers rest?', 'The agency changed rest rules for safety. Drivers’ schedules and delivery times became part of the debate when trucking firms and brokers testified.', 'The agency wrote the rule. Congress later suspended parts of it through a spending law.'],
  'Affordable Care Act (Obamacare)': [['Legislation','Federal rollout',null,null,'State rollout'], 'How did people get coverage?', 'Doctors supported reform. Budget analysts estimated costs. Once Congress acted, federal and state officials took on new jobs.', 'Congress passed the law. Federal agencies opened HealthCare.gov. California ran its own marketplace.'],
  'TikTok ownership law': [['Legislation',null,null,null,'Judicial review'], 'Who could decide TikTok’s future?', 'TikTok and creators argued the law limited speech. The Justice Department defended it over data security concerns.', 'Congress passed the law. The Supreme Court rejected the First Amendment challenge in 2025.'],
  'Electric vehicle charging': [['Funding','Standards',null,null,'Project selection'], 'Where should chargers go?', 'After Congress funded charging stations, Ohio chose projects. Pilot provided a site and EVgo installed chargers.', 'Congress provided funding. Federal officials set standards. Ohio selected locations under those rules.']
};

function renderNetwork(show = false) {
  networkView.hidden = !show;
  triangleView.hidden = show;
  exchangeView.hidden = show;

  showResult('', '', []);
  compare.hidden = !current.issueNetwork || notes;
  compare.textContent = show ? 'Back to triangle' : 'Show issue network';
  byId('example-actions').hidden = show || notes || !current.actions?.length;
  guide.replaceChildren(element('h3',notes ? 'Worksheet' : 'Iron triangle'),
    element('p','A congressional committee, a federal agency and an interest group work together on the same issue over time.'),
    element('p',notes ? 'Choose a number to see both arrows.' : 'Choose an arrow to see what each side gives and receives.'));
  if (!show) return;
  const people = current.network || current.issueNetwork;
  const [roles, question, debate, decision] = debates[current.title];
  guide.replaceChildren(element('h3',question),element('p',debate),
    element('h4','Who decides?'),element('p',decision),element('h4','Issue network'),
    element('p','People join or leave as the issue changes. Groups that agree on one question may disagree on the next.'));
  // The two left-hand actors occupy the opposite rows from the original SVG order.
  const spokes = networkView.querySelectorAll('svg path');

  byId('iron-network-topic').textContent = current.title;
  setCaseImage('iron-network-image');
  byId('iron-network-actors').replaceChildren(...people.map(([role, name, label, detail, markRole, source],index) => {
    const item = element('li', '');
    const heading = element('button', '');
    const official = Boolean(roles[index]);
    const spoke = spokes[[0,1,4,3,2][index]];
    spoke.classList.toggle('influence',!official);
    spoke.classList.remove('selected');
    heading.type = 'button';
    heading.className = 'network-actor-heading';
    heading.addEventListener('click', () => {
      showResult(name, detail, [], heading);
      if (inspector.hidden) return;
      const participant='network:'+current.awardKey+':'+index;
      void triangleEarned.then(mark=>mark(participant));
      spoke.classList.add('selected');
      result.append(element('h4','Who decides?'),element('p',decision));
      if (source) {
        const link = element('a',source[0]);
        link.href = source[1];
        result.append(link);
      }
    });
    heading.setAttribute('aria-controls', inspector.id);
    heading.setAttribute('aria-expanded', 'false');
    const words = element('div', '');
    words.append(element('small', role), element('h3', name));
    const actorIndex = current.actors?.indexOf(name) ?? -1;
    heading.append(actorMark(name, markRole ?? actorIndex, current.shortActors?.[actorIndex]));
    heading.append(words);
    item.append(heading);
    if (label) heading.append(element('strong', label));
    const power = element('span',official ? roles[index] : 'Influence');
    power.className = official ? 'public-role' : 'public-input';
    heading.append(power);
    return item;
  }));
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
    corner.setAttribute('aria-label',current.actors[role] + ' · gives and receives');
    corner.prepend(actorMark(current.actors[role], role, current.shortActors[role]));
  });
  byId('example-actions').hidden = !current.actions?.length;
  actionControl.replaceChildren(...(current.actions || []).map(([title], i) => new Option(title, i)));
  list.replaceChildren();
  current.exchanges.forEach(([label, explanation], i) => {
    const [from, to] = directions[i];
    const direction = current.actors[from] + ' → ' + current.actors[to];
    const numberedLabel = (i + 1) + '. ' + label;
    const number = element('span', i + 1);
    number.className = 'iron-arrow-number';
    const caption = element('span', label);
    caption.className = 'iron-arrow-caption';
    arrowButtons[i].replaceChildren(number, caption);
      arrowButtons[i].setAttribute('aria-expanded', 'false');
    arrowButtons[i].setAttribute('aria-label', numberedLabel + ' · ' + direction);
    const item = element('li', '');
    item.append(element('h3', numberedLabel), element('strong', direction), element('p', explanation));
    list.append(item);
  });
  renderNetwork();
  if (animate) {
    map.classList.remove('changing');
    requestAnimationFrame(() => requestAnimationFrame(() => map.classList.add('changing')));
  }
}

const triangleCases = document.createElement('optgroup');
triangleCases.label = 'Iron triangles';
const networkCases = document.createElement('optgroup');
networkCases.label = 'Issue networks';
caseControl.add(new Option(scenarios[0].title, 0));
for (const [index, scenario] of scenarios.entries()) {
  if (index === 0) continue;
  const group = scenario.network ? networkCases : triangleCases;
  group.append(new Option(scenario.title, index));
}
caseControl.append(triangleCases, networkCases);
caseControl.addEventListener('change', () => {
  renderScenario(Number(caseControl.value), true);
});
traceButton.addEventListener('click', () => {
  if (traceTimer !== null) {
    showResult('', '', []);
    return;
  }
  const [title, route, outcome] = current.actions[Number(actionControl.value)];
  showResult(title, outcome, [], traceButton);
  const rows = route.map(index => exchangeRow(index,false));
  result.replaceChildren(element('h3',title),...rows,element('p',outcome));
  workspace.classList.add('is-tracing');
  traceButton.textContent = 'Stop trace';
  function nextStep(step) {
    rows.forEach((row,i) => row.classList.toggle('now',i === step));
    paths.forEach((path,index) => path.classList.toggle('is-traced',route.slice(0,step).includes(index)));
    highlightExchange(route[step]);
    if (step === route.length) {
      traceTimer = null;
      traceButton.textContent = 'Replay trace';
      return;
    }
    traceTimer = setTimeout(() => nextStep(step+1), 2800);
  }
  nextStep(0);
});
byId('iron-close').addEventListener('click', () => {
  const trigger = selectedControl;
  showResult('', '', []);
  trigger?.focus({preventScroll: true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !inspector.hidden) byId('iron-close').click();
});
traceButton.setAttribute('aria-controls', inspector.id);
traceButton.setAttribute('aria-expanded', 'false');
actionControl.addEventListener('change', () => showResult('', '', []));

compare.onclick = () => renderNetwork(networkView.hidden);
worksheet.onclick = () => {
  notes = !notes;
  worksheet.setAttribute('aria-pressed',String(notes));
  worksheet.textContent = notes ? 'Back to examples' : 'Notes';
  workspace.classList.toggle('notes',notes);
  if (notes) {
    worksheet.dataset.previous = caseControl.value;
    renderScenario(0);
  } else renderScenario(Number(worksheet.dataset.previous));
  caseControl.disabled = notes;
};

actorControls.forEach((node,role) => {
  const actor = actorAt(role);
  actor.setAttribute('role','button');
  actor.tabIndex = 0;
  actor.setAttribute('aria-controls', inspector.id);
  actor.onkeydown = event => {
    if (['Enter',' '].includes(event.key)) {
      event.preventDefault();
      actor.click();
    }
  };
  actor.onclick = () => {
    showResult(current.actors[role], '', [], actor);
    if (inspector.hidden) return;
    actor.classList.add('is-sending');
    for (const side of [0,1]) {
      result.append(element('h4',side ? 'Receives' : 'Gives'));
      directions.forEach((pair,i) => {
        if (!pair.includes(role)) {
          paths[i].classList.add('unrelated');
          arrowButtons[i].classList.add('unrelated');
        }
        if (pair[side] !== role) return;
        const row = element('button',(i+1) + '. ' + current.exchanges[i][0] +
          (side ? ' from ' : ' to ') + current.shortActors[pair[1-side]]);
        row.onclick = () => {
          arrowButtons[i].click();
          arrowButtons[i].focus({preventScroll:true});
        };
        result.append(row);
        if (!reducedMotion.matches) {
          const {pulse,frames} = trails[i];
          motion.push(pulse.animate(frames,{duration:1200,delay:side*1300}));
        }
      });
    }
  };
});
renderScenario(0);
