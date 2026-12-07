(function(root){'use strict';const J=typeof module!=='undefined'&&module.exports?require('./vape-case.js'):root.VapeCase;
function initial(){return{schema:1,node:'entrance',case:J.initial(),choices:{},trail:[],returns:0,judicialSeen:false,reflection:''};}
const route=(id,label,effect='')=>({id,label,effect});
function policy(p){return J.requirements(p).join(' ')+' Companies have '+p.deadline+' months to prepare.';}
const scenes={
  "entrance": {
    "institution": "CASE 004 / VAPE PACKAGING & RECORDS ACT",
    "title": "Congress wants to reduce teen vaping.",
    "why": "Congress is considering a bill to reduce teen vaping. The bill would require vape companies to clearly label their products. Follow the bill as it becomes a law, then follow the Food and Drug Administration (FDA) as it writes and carries out the rules.",
    "changed": "Congress passes the law. FDA writes the detailed rules. Companies change their products to follow the rules. FDA inspectors check whether they did.",
    "routes": [
      {
        "id": "enter",
        "label": "Start",
        "effect": ""
      }
    ]
  },
  "problem": {
    "institution": "PUBLIC PROBLEM → CONGRESS",
    "title": "This is a vape package, but it looks like candy.",
    "why": "The box says “Candy Cloud” and shows candy pictures. It does not clearly say that it contains a nicotine vape. The company’s online store uses a different name for the same product.",
    "changed": "Young people send Congress photos of these packages and store pages. Congress considers a law requiring clearer labels and company records that identify each product.",
    "routes": [
      {
        "id": "continue",
        "label": "Take the problem to Congress",
        "effect": ""
      }
    ]
  },
  "congress": {
    "institution": "CONGRESS / A NEW LAW",
    "title": "How many staff members will FDA have?",
    "why": "Congress is ready to pass a law telling FDA to write rules for vape labels and packaging. Congress also provides money for FDA staff.",
    "changed": "Roll the die to determine how many staff members FDA has available. These staff members will research the problem and inspect companies.",
    "routes": [
      {
        "id": "staffing",
        "label": "Determine FDA’s staffing",
        "effect": "Roll 1, 2 or 3 for six FDA staff members. Roll 4, 5 or 6 for nine FDA staff members."
      }
    ]
  },
  "statute": {
    "institution": "CONGRESS → FDA",
    "title": "The bill becomes law.",
    "why": "The House and Senate passed the bill. The President signed it. Now FDA has DELEGATED AUTHORITY: power Congress gave it to do this job.",
    "changed": "FDA now has staff available to research the problem and inspect companies.",
    "routes": [
      {
        "id": "continue",
        "label": "Bring the law to FDA",
        "effect": ""
      }
    ]
  },
  "agency": {
    "institution": "FDA / DECISIONS LEFT OPEN",
    "title": "What still needs deciding?",
    "why": "FDA must decide what the labels show, whether online stores follow the same rule, and how soon companies must change.",
    "changed": "That room to choose details within the law is DISCRETIONARY AUTHORITY.",
    "routes": [
      {
        "id": "continue",
        "label": "Ask the research team",
        "effect": ""
      }
    ]
  },
  "priority": {
    "institution": "PRESIDENT → FDA",
    "title": "The President wants this done sooner.",
    "why": "The President wants FDA to finish its research sooner. FDA can assign another staff member to research, but that leaves fewer people available for inspections.",
    "changed": "The President can direct FDA’s work within the law. FDA must still allow public comments.",
    "routes": [
      {
        "id": "parallel",
        "label": "Move staff to research now",
        "effect": "Assign another staff member to research. Fewer staff members will be available for inspections."
      },
      {
        "id": "staged",
        "label": "Keep staff for later",
        "effect": "Some research may wait. More help stays available for inspections."
      }
    ]
  },
  "research": {
    "institution": "FDA RESEARCH / EVIDENCE",
    "title": "Which questions should FDA study first?",
    "why": "FDA researchers examine vape labels and online store pages. They also study how long companies would need to change their packages and records.",
    "changed": "FDA uses the research to write its proposed rule. Researchers must also explain what their studies did not examine.",
    "routes": [
      {
        "id": "visibility",
        "label": "Check packages and store pages",
        "effect": "Use more staff to check more questions."
      },
      {
        "id": "feasibility",
        "label": "Check package labels and study how long changes would take",
        "effect": "Study how much time companies need to change labels and records. This study does not check online stores."
      }
    ]
  },
  "returns": {
    "institution": "FDA RESEARCH → DRAFT REQUIREMENTS",
    "title": "The researchers have finished their reports.",
    "why": "Copy the research reports so the FDA employees writing the proposed rule can read them. Keep each finding with the explanation of what the study did not examine.",
    "changed": "Staff members available: 0. Next: decide what the draft rule will require. The research used staff members that are no longer available for inspections.",
    "routes": [
      {
        "id": "continue",
        "label": "Use the findings to draft a rule",
        "effect": ""
      }
    ]
  },
  "scope": {
    "institution": "FDA / WHAT THE DRAFT COVERS",
    "title": "Packages only—or store pages too?",
    "why": "The package says “Strawberry,” but the online store calls the same product “Candy Cloud.” FDA considers requiring stores to use the same product information as the package.",
    "changed": "If the rule includes online stores, stores will need to update their product pages as well as companies updating their packages.",
    "routes": [
      {
        "id": "dry",
        "label": "Start with packages",
        "effect": "Online pages are not covered yet."
      },
      {
        "id": "wet",
        "label": "Include online store pages",
        "effect": "Stores must use the same flavor and package code."
      }
    ]
  },
  "measure": {
    "institution": "FDA / RECORD-CHECK METHOD",
    "title": "How will FDA check the company’s records?",
    "why": "Each package has a code, such as V17. FDA checks whether that code matches the company’s record for the product.",
    "changed": "FDA also checks whether the label clearly identifies a nicotine vape and names its flavor.",
    "routes": [
      {
        "id": "stop",
        "label": "Require every package code to match the company record",
        "effect": "Every code in the 20-product check must identify a matching company record."
      },
      {
        "id": "impact",
        "label": "Allow one link with a dated fix plan",
        "effect": "The company must finish the promised correction."
      }
    ]
  },
  "timing": {
    "institution": "FDA / PROPOSED DEADLINE",
    "title": "How long do companies get?",
    "why": "Companies need time to change labels and records. Choose 18 or 24 months.",
    "changed": "Sooner changes need more people working at once. More time delays the changes.",
    "routes": [
      {
        "id": "18",
        "label": "18 months",
        "effect": "Companies need extra people working at once."
      },
      {
        "id": "24",
        "label": "24 months",
        "effect": "More time to change labels and records."
      }
    ]
  },
  "proposal": {
    "institution": "FDA → PUBLIC / RULEMAKING",
    "title": "FDA shares its draft rule.",
    "why": "RULEMAKING turns Congress’s assignment into a proposed requirement. FDA shares the draft and the research so people can respond.",
    "changed": "The package example below shows the draft. It is not the final rule yet.",
    "routes": [
      {
        "id": "continue",
        "label": "Open public comments",
        "effect": ""
      }
    ]
  },
  "docket": {
    "institution": "PUBLIC COMMENTS / EVIDENCE AND EXPERIENCE",
    "title": "Here come the comments.",
    "why": "Young people, adult consumers, researchers, companies and stores all have something to say. Some bring evidence. Many send the same message.",
    "changed": "Comments are not votes. FDA must examine useful evidence, even if only one person sends it.",
    "routes": [
      {
        "id": "continue",
        "label": "Evaluate the evidence",
        "effect": ""
      }
    ]
  },
  "finding": {
    "institution": "PUBLIC COMMENT → FDA RESEARCH",
    "title": "The label names the flavor, but the package still shows candy.",
    "why": "Researchers submit photos of 20 packages. The labels say “Strawberry” and show the correct package code, but some packages still show candy pictures. Checking only the flavor name did not catch that problem.",
    "changed": "FDA asks another research team to check the pictures before deciding whether to change the proposed rule.",
    "routes": [
      {
        "id": "continue",
        "label": "Check the picture study",
        "effect": ""
      }
    ]
  },
  "glare": {
    "institution": "FDA RESEARCH / REPLICATION",
    "title": "A second study confirms that the candy pictures were missed.",
    "why": "Another research team finds the same problem. FDA considers adding a rule against candy pictures. If FDA keeps its original rule instead, it must explain why.",
    "changed": "The researchers checked 20 packages. Their findings do not describe every vaping product on the market.",
    "routes": [
      {
        "id": "add",
        "label": "Add a rule against candy pictures",
        "effect": "Companies must remove candy pictures from the packages covered by the rule."
      },
      {
        "id": "retain",
        "label": "Keep the rule focused on clear nicotine and flavor labels",
        "effect": "Explain why it stays narrower. Keep studying the pictures."
      }
    ]
  },
  "timingReview": {
    "institution": "COMMENT EVIDENCE → FDA",
    "title": "A company says 18 months is too short.",
    "why": "It sends a work schedule showing how long the changes would take. FDA must check that evidence.",
    "changed": "Keep 18 months with extra work at once, or give companies 24 months.",
    "routes": [
      {
        "id": "18",
        "label": "18 months",
        "effect": "Companies need extra people working at once."
      },
      {
        "id": "24",
        "label": "24 months",
        "effect": "More time to change labels and records."
      }
    ]
  },
  "coverage": {
    "institution": "FDA / REVISE OR EXPLAIN",
    "title": "Should FDA add online store pages?",
    "why": "Store owners and young people send examples where the online name does not match the package. FDA checks the supporting research.",
    "changed": "Adding store pages to a package-only draft sends that change back for public comments.",
    "routes": [
      {
        "id": "keep",
        "label": "Keep the current draft",
        "effect": "Explain what it covers and what it leaves out."
      },
      {
        "id": "expand",
        "label": "Add online store pages",
        "effect": "Use the research and ask for comments on the added requirement."
      }
    ]
  },
  "returned": {
    "institution": "FDA → REVISED PROPOSAL",
    "title": "Back to public comments.",
    "why": "FDA added a requirement for online store pages. Stores and companies would now have to make changes that the original proposal did not require.",
    "changed": "People need a chance to respond to the new part. The earlier comments stay in the file.",
    "routes": [
      {
        "id": "continue",
        "label": "Publish the changed draft",
        "effect": ""
      }
    ]
  },
  "renewedNotice": {
    "institution": "REVISED PROPOSAL → PUBLIC",
    "title": "A changed draft. Another comment round.",
    "why": "People can now comment on the online-store requirement.",
    "changed": "The first round still counts as part of the record. This round checks the change.",
    "routes": [
      {
        "id": "continue",
        "label": "Read comments on the change",
        "effect": ""
      }
    ]
  },
  "renewedReview": {
    "institution": "PUBLIC → FDA",
    "title": "What do the new comments show?",
    "why": "Stores describe how to match each page to a package. Companies send work schedules. FDA uses that evidence to decide what stays and what changes.",
    "changed": "Keep the decision and its reason with the comment that helped explain it.",
    "routes": [
      {
        "id": "continue",
        "label": "Prepare the final rule",
        "effect": ""
      }
    ]
  },
  "adoption": {
    "institution": "FDA / FINAL REGULATION",
    "title": "FDA publishes the final rule.",
    "why": "A REGULATION is a requirement written under a law. FDA publishes what companies must do and why.",
    "changed": "The rule takes effect after 30 days. Companies have 24 months to meet its requirements.",
    "routes": [
      {
        "id": "continue",
        "label": "Publish the final REGULATION",
        "effect": ""
      }
    ]
  },
  "summons": {
    "institution": "CONGRESS / CONGRESSIONAL OVERSIGHT",
    "title": "Congress wants answers.",
    "why": "A committee asks FDA about its deadline, research and staff. This is CONGRESSIONAL OVERSIGHT.",
    "changed": "The hearing checks the work. It does not itself change the rule or give FDA more money.",
    "routes": [
      {
        "id": "continue",
        "label": "Answer the committee’s call",
        "effect": ""
      }
    ]
  },
  "hearing": {
    "institution": "FDA WITNESS / COMMITTEE",
    "title": "Can FDA carry out its plan?",
    "why": "The committee asks about your 24-month deadline and the staff available to do the work.",
    "changed": "The committee can recommend more funding. Congress must pass a funding law to provide it.",
    "routes": [
      {
        "id": "continue",
        "label": "Return to FDA’s work",
        "effect": ""
      }
    ]
  },
  "petition": {
    "institution": "COURT / JUDICIAL REVIEW",
    "title": "A company takes its complaint to court.",
    "why": "The court asks FDA to explain its package-picture decision more clearly.",
    "changed": "The court checks the law, process and reasons. It does not pick its favorite packaging rule.",
    "routes": [
      {
        "id": "explain",
        "label": "Explain FDA’s narrower choice",
        "effect": "Keep the rule and show its reasons."
      },
      {
        "id": "amend",
        "label": "FDA adds the picture rule",
        "effect": "This change was already an option in the original proposal."
      }
    ]
  },
  "judicialReturn": {
    "institution": "FDA RESPONSE → IMPLEMENTATION",
    "title": "FDA answers the court.",
    "why": "The explanation goes into the same file. Any FDA change stays linked to its evidence.",
    "changed": "The current rule stays in place while FDA answers this order.",
    "routes": [
      {
        "id": "continue",
        "label": "Prepare to carry out the rule",
        "effect": ""
      }
    ]
  },
  "funding": {
    "institution": "CONGRESS / POWER OF THE PURSE",
    "title": "Congress adds staff—with a spending limit.",
    "why": "The House and Senate pass another funding bill, and the President signs it. This APPROPRIATION pays for two more FDA staff members to inspect companies.",
    "changed": "Use the money for inspections, not publicity. This is Congress’s POWER OF THE PURSE.",
    "routes": [
      {
        "id": "current",
        "label": "Use both staff members now",
        "effect": "More inspections this round."
      },
      {
        "id": "split",
        "label": "Save one staff member for follow-up",
        "effect": "Less help now; one block ready to check later corrections."
      }
    ]
  },
  "funds": {
    "institution": "FDA / COMPLIANCE MONITORING",
    "title": "Wait. That charge does not belong here.",
    "why": "Someone billed a publicity display to the inspection budget. The funding law only pays for inspections.",
    "changed": "COMPLIANCE MONITORING also checks spending. Fixing this bill is separate from checking a vape company.",
    "routes": [
      {
        "id": "correct",
        "label": "Remove the wrong charge",
        "effect": "Keep this money for inspections."
      }
    ]
  },
  "implementation": {
    "institution": "FDA / IMPLEMENTATION",
    "title": "Time to put the rule to work.",
    "why": "IMPLEMENTATION means carrying out the law and the final rule. FDA gives companies instructions and assigns inspectors. Companies change their labels, store pages and records.",
    "changed": "The instructions explain the rule. They cannot add a secret new requirement.",
    "routes": [
      {
        "id": "targeted",
        "label": "Start with two inspections",
        "effect": "Keep a clear focus for the first round."
      },
      {
        "id": "broad",
        "label": "Check more companies",
        "effect": "3 inspections; put any that must wait in the next round."
      }
    ]
  },
  "adaptation": {
    "institution": "FDA / INSPECTION SCHEDULE",
    "title": "FDA schedules inspections. Companies prepare.",
    "why": "FDA assigns inspectors to check companies. Companies prepare their labels, store pages and records before the deadline.",
    "changed": "FDA performs the inspections. Companies are responsible for making the required changes.",
    "routes": [
      {
        "id": "continue",
        "label": "FDA inspects after the deadline",
        "effect": ""
      }
    ]
  },
  "inspection": {
    "institution": "FDA / COMPLIANCE MONITORING",
    "title": "The deadline passed. FDA starts checking.",
    "why": "FDA chooses which company to inspect first. Compare what the company did with the final rule—not with the earlier draft.",
    "changed": "COMPLIANCE MONITORING checks whether the company followed the requirement.",
    "routes": [
      {
        "id": "reported",
        "label": "Inspect the reported company",
        "effect": "Check its changed packages and supporting records."
      },
      {
        "id": "routine",
        "label": "Do a routine inspection",
        "effect": "Check the company that reports no changes."
      }
    ]
  },
  "testReturn": {
    "institution": "FDA INSPECTOR / PRODUCT RECORDS",
    "title": "Does this company meet the rule?",
    "why": "Compare the inspection results with the requirements in FDA’s final rule.",
    "changed": "FDA must check the company’s records before deciding whether the company broke the rule.",
    "routes": [
      {
        "id": "continue",
        "label": "FDA checks the company records",
        "effect": ""
      }
    ]
  },
  "records": {
    "institution": "FDA → COMPANY RECORDS",
    "title": "A report is missing.",
    "why": "The company did not send a required report. FDA asks the company to send it before the inspector finishes checking the evidence.",
    "changed": "A missing report does not, by itself, prove that the company’s packages fail the rule.",
    "routes": [
      {
        "id": "continue",
        "label": "Read the missing report",
        "effect": ""
      }
    ]
  },
  "violation": {
    "institution": "FDA / ENFORCEMENT",
    "title": "FDA confirms the company broke the rule.",
    "why": "The inspection and the company’s full records support the finding. ENFORCEMENT responds to that verified violation.",
    "changed": "Send the evidence and proposed FINE. The company can respond and must still fix the problem.",
    "routes": [
      {
        "id": "continue",
        "label": "Prepare the proposed FINE",
        "effect": ""
      }
    ]
  },
  "followUp": {
    "institution": "COMPANY → FDA / FRESH CHECK",
    "title": "The company says it fixed the problem. FDA checks again.",
    "why": "The company sends changed packages and records. An inspector repeats the checks in the final rule.",
    "changed": "A promise is not a passing result.",
    "routes": [
      {
        "id": "continue",
        "label": "Run FDA’s follow-up checks",
        "effect": ""
      }
    ]
  },
  "compliant": {
    "institution": "FDA / COMPLIANCE FINDING",
    "title": "FDA’s check now passes.",
    "why": "The packages and records that FDA checked meet the final rule. FDA records the result instead of inventing a violation.",
    "changed": "FDA keeps the inspection results and continues checking other companies.",
    "routes": [
      {
        "id": "continue",
        "label": "Read the new report",
        "effect": ""
      }
    ]
  },
  "newRisk": {
    "institution": "NEW REPORT / LIMITS OF THE RULE",
    "title": "A new report raises a different problem.",
    "why": "The report concerns something this rule does not cover. FDA keeps it for research.",
    "changed": "FDA cannot punish a company for breaking a requirement that the rule does not contain.",
    "routes": [
      {
        "id": "reopen",
        "label": "Study the new problem",
        "effect": "A possible rule change needs research and public comments."
      },
      {
        "id": "continue",
        "label": "Keep the report for research",
        "effect": ""
      }
    ]
  },
  "reopenedResearch": {
    "institution": "MONITORING → RESEARCH",
    "title": "The rule may need another change.",
    "why": "Go back to research on online store pages. Then draft any change and ask for comments.",
    "changed": "The current rule stays in place during that work.",
    "routes": [
      {
        "id": "continue",
        "label": "Research a possible change",
        "effect": ""
      }
    ]
  },
  "record": {
    "institution": "PUBLIC RECORD / YOUR EXPLANATION",
    "title": "Explain what changed—and why.",
    "why": "Use one example of an FDA choice and one reason the work went back to an earlier step.",
    "changed": "Your case file is there to help. Leave your own explanation for the next reader.",
    "routes": [
      {
        "id": "continue",
        "label": "File my explanation",
        "effect": ""
      }
    ]
  },
  "penaltyNotice": {
    "institution": "FDA / FINE NOTICE",
    "title": "Send the company the evidence and proposed FINE.",
    "why": "FDA explains which requirement failed, how many violations its full check confirmed, and which dates count.",
    "changed": "The company can accept the amount or ask FDA to check the records again.",
    "routes": [
      {
        "id": "continue",
        "label": "Send the notice to the company",
        "effect": ""
      }
    ]
  },
  "companyResponse": {
    "institution": "COMPANY → FDA",
    "title": "The company responds.",
    "why": "A fine is not final just because an inspector wrote a number. Give the company a chance to respond.",
    "changed": "Record its response before collecting payment.",
    "routes": [
      {
        "id": "accept",
        "label": "The company accepts the amount",
        "effect": ""
      },
      {
        "id": "review",
        "label": "The company asks FDA to review it",
        "effect": "Check its challenge before the payment is due."
      }
    ]
  },
  "penaltyReview": {
    "institution": "FDA / REVIEW THE COMPANY RESPONSE",
    "title": "Check the company’s challenge.",
    "why": "FDA checks the records and dates again. In this case, they support the same amount.",
    "changed": "Keep FDA’s answer with the evidence. A company gets a response, not just a bill.",
    "routes": [
      {
        "id": "continue",
        "label": "Confirm the supported amount",
        "effect": ""
      }
    ]
  },
  "correction": {
    "institution": "FDA → COMPANY / CORRECTION",
    "title": "The FINE does not fix the package.",
    "why": "The company still has to correct the failed labels, store pages or pictures. Paying cannot replace that work.",
    "changed": "FDA will check the changed packages and records again.",
    "routes": [
      {
        "id": "continue",
        "label": "Send the corrected work back to FDA",
        "effect": ""
      }
    ]
  },
  "collection": {
    "institution": "FDA / FINE PAYMENT",
    "title": "Record the company’s payment.",
    "why": "The company has corrected the violations and passed FDA’s follow-up check. Put its payment in the Treasury tray.",
    "changed": "The FINE is one part of enforcement. The corrected package is the public result.",
    "routes": [
      {
        "id": "collect",
        "label": "Record the payment",
        "effect": ""
      }
    ]
  },
  "end": {
    "institution": "CASE 004 / FILED",
    "title": "Case closed. The checked company passed.",
    "why": "The inspected records met the rule. No fine was due.",
    "changed": "Your case file keeps the rule, evidence, response and result. Try again to meet a different company.",
    "routes": []
  }
};
function describe(s){const c=s.case,k=s.choices,p=c.rule||c.plan;const v=JSON.parse(JSON.stringify(scenes[s.node]));if(!v)throw Error('Unknown case step.');
if(s.node==='statute')v.changed='Congress approved '+(k.resources===6?'$600,000 of FDA’s $900,000 request. Some research and inspections will have to wait.':'the full $900,000 request. FDA can start more research and inspections together.');
if(s.node==='returns')v.changed='Research reports: '+Object.values(c.research).map(x=>x.title).join(', ')+'. FDA has '+c.capacity+' staff members still available for other work. '+(c.deferredResearch?'Some research waited for more staff.':'Staff used here cannot also do inspections.');
if(s.node==='proposal')v.changed='Draft: '+policy(c.proposal||c.plan)+' People can still ask FDA to change it.';
if(s.node==='timingReview')v.why='The company’s work schedule says the added checks need extra people to finish in 18 months. FDA examines that evidence.';
if(s.node==='coverage'){v.routes=c.plan.conditions==='wet'?[route('keep','Keep online store pages in the rule','Use matching flavor names and package codes.')]:[route('keep','Keep the rule on packages only','Explain the online gap.'),route('expand','Add online store pages','Publish the added requirement and ask for comments.')];}
if(s.node==='adoption')v.changed='Final rule: '+policy(c.plan)+' The rule takes effect after 30 days; companies must meet it by the '+c.plan.deadline+'-month deadline.';
if(s.node==='hearing')v.why='The committee asks why FDA gave companies '+p.deadline+' months to make changes and how FDA assigned its '+(c.law?.resources||0)+' staff members.';
if(s.node==='adaptation')v.changed='Companies have '+p.deadline+' months to prepare. They change the packages; FDA schedules and performs the inspections.';
if(s.node==='inspection')v.why=(c.company?.name||'A company')+' reported package changes. FDA can inspect that company or begin with a routine check elsewhere.';
if(s.node==='newRisk'){v.why=p.conditions==='dry'?'Someone reports misleading information on an online store page. The current rule only covers packages, so FDA keeps the report for new research.':'Someone reports a retailer using an influencer to promote vaping products. The current rule covers packages and store pages, not influencer promotions. FDA keeps this report for new research.';v.routes=p.conditions==='dry'&&!c.amendment&&!(c.penalty&&!c.penalty.paid)?[route('reopen','Study online store pages','Research, draft and comments would reopen.'),route('continue','Keep the report for research')]:[route('continue','Keep the report for research')];}
if(s.node==='end'){const e=J.publicEffect(c);v.title='The packages FDA checked now meet the rule.';v.why=e.public;v.changed=e.checked+(c.penalty?.paid?' The FINE payment is recorded too.':' No FINE was due.');}
v.place='office';v.phase=c.phase;if(s.node==='problem'){v.institution='PUBLIC PROBLEM';v.title='Flavored vapes that look like candy.';v.changed='People are concerned about youth vaping. Congress decides to take it on and considers a bill about vape labels and packaging.';}if(s.node==='funds'){v.institution='FDA / SPENDING CHECK';v.changed='FDA removes a publicity charge from money Congress provided for inspections. This checks public spending, not a company’s packages.';}return v;}
function summary(s){const c=s.case;return{law:c.law?.text||'Congress is considering the vape packaging and records bill.',requirement:c.rule?policy(c.rule)+' Effective 30 days after publication.':c.proposal?policy(c.proposal):c.phase>=3?policy(c.plan):'What the rule covers, how FDA checks it, and the deadline are still open.',status:c.rule?'FINAL REGULATION':c.proposal?'PROPOSED REGULATION':'POLICY QUESTIONS',rounds:c.round,authority:'Congress gave FDA DELEGATED AUTHORITY for this job. FDA must stay within the law.',results:c.cycles.map(x=>x.result),checks:c.checks.map(x=>x.kind),history:c.versions,notes:c.notes};}
function advance(old,action,input={}){const s=JSON.parse(JSON.stringify(old)),c=s.case,k=s.choices,v=describe(s);if(!v.routes.some(r=>r.id===action))return{ok:false,s:old,message:'That route is not available from here.'};const send=(type,p={})=>{const r=J.apply(s.case,type,p);if(!r.ok)throw Error(type+': '+r.message);s.case=r.s;return r.s;};const study=id=>{if(!s.case.research[id])send('study',{id});};const note=()=>policy(s.case.plan)+' FDA chose '+k.deadline+' months because companies need time to change labels and records. '+(k.deadline===18?'The plan requires extra people working at once.':'The longer deadline gives companies more preparation time.')+' '+(k.glare==='add'?'The 20-package study supports removing candy pictures.':'FDA kept the narrower rule and left the picture question open for research.');const reviews=()=>{const q=s.case;for(const id of J.issueIds)send('reviewIssue',{id,decision:id==='glare'?k.glare:id==='timing'?k.deadline:k.coverage,links:J.issueSources[id],note:id==='glare'?(k.glare==='add'?'Add a rule against candy pictures. The evidence comes from 20 packages, not every product.':'Keep the name-and-label rule. Explain the picture question and keep studying it.'):id==='timing'?'FDA chose '+k.deadline+' months with '+(k.deadline===18?'extra people checking labels and records at once.':'more time for label and record changes.'):'Keep '+(k.coverage==='wet'?'packages and online store pages':'package-only')+' in the rule. FDA checked the reports and the 20-package study. Duplicate comments are not votes.'});send('finishReview');};const eventNode=()=>{const e=J.nextEvent(s.case);return e?'summons':k.glare==='retain'&&!s.judicialSeen?'petition':s.case.funding?'implementation':'funding';};const testAll=()=>J.conditions(s.case).forEach(id=>send('test',{id}));try{const from=s.node;switch(s.node){
case 'entrance':s.node='problem';break;case 'problem':s.node='congress';break;
case 'congress':if(!Number.isInteger(input.staffRoll)||input.staffRoll<1||input.staffRoll>6)throw Error('Reveal the funding result first.');k.staffRoll=input.staffRoll;k.resources=input.staffRoll<=3?6:9;k.fundingBudget=k.resources===6?600000:900000;send('prepareBill',{resources:k.resources,problemAttached:true});send('passBill');send('signLaw');s.node='statute';break;
case 'statute':s.node='agency';break;
case 'agency':for(const [id,tray]of Object.entries({duty:'duty',details:'delegated',procedure:'duty',school:'outside'}))send('route',{id,tray});send('lead',{id:'engineer'});send('accept');s.node=J.nextEvent(s.case)?'priority':'research';break;
case 'priority':k.priority=action;send('answerCheck',{priority:action,links:['law'],note:action==='parallel'?'Move one staff member to research now. That leaves less help for inspections later. Public comments still happen.':'Keep staff for the later work. Research may wait, but public comments still happen.'});s.node='research';break;
case 'research':k.research=action;for(const id of action==='visibility'?['day','night','wet']:['day','cost'])study(id);send('finishResearch');s.node='returns';break;
case 'returns':s.node='scope';break;case 'scope':k.coverage=action;s.node='measure';break;case 'measure':k.measure=action;s.node='timing';break;
case 'timing':k.deadline=Number(action);send('plan',{conditions:k.coverage,measure:k.measure,deadline:k.deadline,glare:!!s.case.plan.glare,note:'Propose '+policy({conditions:k.coverage,measure:k.measure,deadline:k.deadline,glare:false})+' using the research and its limits.',links:Object.keys(s.case.research).map(id=>'study:'+id)});send('publishProposal',{parts:['text','record','invitation']});s.node='proposal';break;
case 'proposal':s.node='docket';break;
case 'docket':send('submit',{role:'engineering',links:['independent','supplier','timing'],note:'Researchers show candy pictures missed by the name check. Companies send work schedules. Young people send photos of packages and store pages. Campaign copies stay in the file.'});s.node='finding';break;
case 'finding':study('glare');s.returns++;s.node='glare';break;
case 'glare':k.glare=action;s.node=k.deadline===18?'timingReview':'coverage';break;
case 'timingReview':k.deadline=Number(action);s.node='coverage';break;
case 'coverage':if(action==='expand')k.coverage='wet';if(k.coverage==='wet')study('wet');reviews();s.node=s.case.phase===3?'returned':'adoption';if(s.node==='returned')s.returns++;break;
case 'returned':send('plan',{...s.case.plan,note:note()+' Added online store pages go back for public comments.',links:Object.keys(s.case.research).map(id=>'study:'+id)});send('publishProposal',{parts:['text','record','invitation']});s.node='renewedNotice';break;
case 'renewedNotice':send('submit',{role:'manufacturer',links:['timing','supplier'],note:'Stores and companies explain the time needed to match labels, store pages and files. FDA checks the new schedule.'});s.node='renewedReview';break;
case 'renewedReview':reviews();s.node='adoption';break;
case 'adoption':send('issue',{note:note(),parts:['text','evidence','responses','dates'],links:['law','responses','timing','calendar',...Object.keys(s.case.research).map(id=>'study:'+id)]});s.node=eventNode();break;
case 'summons':s.node='hearing';break;
case 'hearing':{const e=J.nextEvent(s.case);send('answerCheck',{links:e.kind==='court'?e.gaps:['timing','law'],note:note()+' The committee asks questions. Congress must pass a law to change the funding.'});s.node=eventNode();break;}
case 'petition':{s.judicialSeen=true;const q=s.case;if(action==='amend'){k.glare='add';q.plan.glare=true;q.rule.glare=true;q.rule.note+=' FDA adds the rule against candy pictures, a change the original proposal already covered.';q.finals.push(JSON.parse(JSON.stringify(q.rule)));q.versions.push({kind:'agency-amendment-after-record-return',...q.rule});}const record={kind:'court',closed:true,note:action==='amend'?'The court asked for clearer reasons. FDA used the repeated study to add the picture rule, an option already in the proposal. The court did not choose the rule.':'The court asked for clearer reasons. FDA kept the narrower rule, explained its limits and kept studying pictures. The court did not choose the rule.',links:['law','study:glare','responses']};q.checks.push(record);q.log.push(record.note);q.versions.push({kind:'judicial-record-supplement',note:record.note,policy:{...q.rule}});s.node='judicialReturn';s.returns++;break;}
case 'judicialReturn':s.node=s.case.funding?'implementation':'funding';break;
case 'funding':s.case.funding={enacted:true,purpose:'product-record inspections only',allocation:2,split:action,corrected:false};s.case.capacity+=action==='split'?1:2;s.case.followUpReserve=action==='split'?1:0;s.case.checks.push({kind:'appropriation',closed:true,note:'A later APPROPRIATION pays for two inspection staff members. '+(action==='split'?'FDA assigns one to inspections now and saves one for follow-up checks.':'FDA assigns both to inspections now.')});s.node='funds';break;
case 'funds':s.case.funding.corrected=true;s.case.checks.push({kind:'funds',closed:true,note:'FDA removed a publicity charge from the inspection budget. That checks spending, not whether a company followed the package rule.'});s.node='implementation';break;
case 'implementation':k.monitor=action;send('implement',{monitor:action,delivered:['text','guidance','protocol','calendar']});s.node='adaptation';break;
case 'adaptation':s.node='inspection';break;
case 'inspection':k.inspection=action;{const q=s.case;if(!q.company)q.company={name:'Regional supplier',recordsPerCheck:12,daysLate:3,sampleErrors:3,reference:'004'};q.company.checkVersion=2;q.company.defects=action==='reported'?(q.company.sampleErrors===1?['day']:['day','night',...(q.rule.conditions==='wet'?['wet']:[]),...(q.rule.glare?['glare']:[])]):[];q.company.recordPlan=action==='reported'&&q.company.sampleErrors===1?{dueDays:30,action:'Provide the missing matching company product record.'}:null;q.company.resolved=false;if(action==='routine'||q.company.sampleErrors===1){if(J.requiredTasks(q.rule).length>J.slots(q))send('crew',{id:'extra'});for(const id of J.requiredTasks(s.case.rule).filter(id=>action==='routine'||id!=='certificate'))if(!s.case.build.tasks.includes(id))send('fit',{id});}else {for(const id of ['sensor','night'])if(!s.case.build.tasks.includes(id))send('fit',{id});}send('releaseBuild');testAll();s.node='testReturn';}break;
case 'testReturn':send('finding',{recordsAttached:true});s.node=s.case.recordRequest?'records':s.case.corrective?'violation':'compliant';break;
case 'records':if(s.case.build.tasks.length>=J.slots(s.case))send('crew',{id:'extra'});send('fit',{id:'certificate'});send('returnRecords');send('finding',{recordsAttached:true});s.node=s.case.corrective?'violation':'compliant';break;
case 'violation':send('assessPenalty');s.node='penaltyNotice';break;
case 'penaltyNotice':send('notifyPenalty');s.node='companyResponse';break;
case 'companyResponse':send('respondPenalty',{response:action});s.node=action==='review'?'penaltyReview':'correction';break;
case 'penaltyReview':send('reviewPenalty');s.node='correction';break;
case 'correction':if(s.case.followUpReserve){s.case.followUpUsed=s.case.followUpReserve;s.case.log.push('FDA used the saved staff member to check the company’s correction.');s.case.followUpReserve=0;}if(J.requiredTasks(s.case.rule).length>J.slots(s.case))send('crew',{id:'extra'});for(const id of J.requiredTasks(s.case.rule))if(!s.case.build.tasks.includes(id))send('fit',{id});send('returnCorrection');s.returns++;s.node='followUp';break;
case 'followUp':testAll();send('finding',{recordsAttached:true});s.node='compliant';break;
case 'compliant':send('referRisk');s.node='newRisk';break;
case 'newRisk':if(action==='reopen'){send('reopenRisk');s.returns++;s.node='reopenedResearch';}else{send('closeMonitoring');s.node='record';}break;
case 'reopenedResearch':study('wet');send('finishResearch');s.node='scope';break;
case 'record':if(!input.choice?.trim()||!input.returnReason?.trim())throw Error('Write an answer in both boxes before filing the case.');s.reflection={choice:input.choice.trim(),returnReason:input.returnReason.trim()};if(s.case.penalty&&!s.case.penalty.paid){s.node='collection';}else{send('finish',{law:s.reflection.choice,change:s.reflection.returnReason});s.node='end';}break;
case 'collection':send('collectPenalty',{reference:input.reference,amount:input.amount});send('finish',{law:s.reflection.choice,change:s.reflection.returnReason});s.node='end';break;
}s.trail.push({from,to:s.node,institution:describe(s).institution,changed:describe(s).changed});return{ok:true,s};}catch(e){return{ok:false,s:old,message:e.message};}}
const api={initial,describe,advance,summary,policy};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VapeStory=api;
})(typeof window==='undefined'?globalThis:window);
