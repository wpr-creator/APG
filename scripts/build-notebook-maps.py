#!/usr/bin/env python3
"""Build concise student notebook maps from the verified course-notes outline."""
from html import escape
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]

# Each map is a compact notebook model. The full Google Doc remains the course reference.
MAPS = [
    ("1.1", "The Founding Promise", "How do founding texts express democratic ideals?", "1miD29ZfEz4ag8IvzqMLRSo9DRrfT2ItyPBD5pFr3AR0",
     ["The Declaration connects NATURAL RIGHTS to CONSENT: government exists to protect rights people already possess.", "The Constitution turns those ideals into elected institutions and limits on power.", "The Gettysburg Address renews EQUALITY and POPULAR SOVEREIGNTY during the Civil War."],
     "Declaration: rights + consent → Constitution: institutions + limits → Gettysburg: renewed promise",
     "A government repeatedly violating rights could lose the people’s consent.",
     "Founding texts express ideals by naming rights and popular authority, building a limited government to protect them, and later calling the nation back to equality and government by the people."),
    ("1.2", "Democracy, Filtered", "How does representative democracy decide whose voices matter?", "1Aq_lAJypODHhX0IUcOTzjL4Olp8jVyIF95c-evf_6vs",
     ["REPUBLICANISM means people elect representatives to decide public issues.", "PARTICIPATORY democracy emphasizes broad direct action, such as voting and petitions.", "PLURALIST democracy emphasizes organized groups competing for influence.", "ELITE democracy emphasizes the influence of a smaller group with greater resources or access."],
     "People → direct action / organized groups / influential leaders → public decisions",
     "A neighborhood may petition officials directly, while an organized association hires advocates to press the same issue.",
     "Representative democracy offers several routes to officials, but resources and access make some voices louder. Identify who speaks, the route they use, and why officials listen."),
    ("1.3", "The History Lesson", "How did the United States replace a weak national government without creating another tyranny?", "1zQTQgg852JUmoB1uvhUK9JC4G8Z-wM90IRSutxl4QUs",
     ["The Declaration said legitimate government protects rights and rests on consent.", "The ARTICLES OF CONFEDERATION left Congress unable to tax reliably, regulate commerce, or enforce national decisions.", "The Constitution supplied those national tools, a president, and federal courts.", "RATIFICATION debate tested whether divided power and explicit rights protections were enough to prevent tyranny."],
     "Declaration → Articles → national problems → Constitution → ratification → Bill of Rights",
     "A Congress responsible for national debts but unable to collect taxes could ask states for money, yet could not ensure payment.",
     "The Constitution strengthened national action while listing powers, dividing authority, requiring ratification, and adding a BILL OF RIGHTS to protect liberty."),
    ("1.4", "Ambition Checks Ambition", "How does constitutional friction prevent tyranny?", "1CVG72iOlvr0ruEF0qR5exUA79S7AkepZXXi6xkloRpI",
     ["SEPARATION OF POWERS assigns Congress, the president, and federal courts different jobs.", "CHECKS AND BALANCES let each branch restrain another branch’s action.", "FEDERALIST NO. 51 argues that officials need both motives and tools to resist overreach.", "The same friction can slow policy and give people several ACCESS POINTS."],
     "Congress makes law ↔ president acts on law ↔ courts review challenged action",
     "A president can veto a bill; Congress can override the veto with the required supermajority.",
     "No branch controls every stage of policy. Each can resist another branch’s overreach, making concentrated power harder even when decisions take longer."),
    ("1.5", "…But a Composition of Both", "What is federalism, and how is government power divided?", "1IY5uFpgcX44exOioGEW4v9htJZGOkj87WntMy735lwY",
     ["FEDERALISM divides authority between national and state governments.", "National ENUMERATED and related IMPLIED POWERS coexist with state RESERVED POWERS; both levels can hold CONCURRENT POWERS.", "The SUPREMACY CLAUSE gives valid federal law priority in a direct conflict; it does not give Congress unlimited authority.", "Grants, mandates, and courts shape the working boundary; people gain MULTIPLE ACCESS POINTS."],
     "National powers | shared powers | state powers → overlap, bargaining, and limits",
     "McCulloch supports a broad related national power; Lopez shows that the commerce power still has limits.",
     "The Constitution divides and sometimes overlaps national and state powers. Valid federal law prevails in conflict, while courts, funding rules, and cooperation shape how both levels govern."),
    ("2.1", "Two Houses, One Congress", "How does the structure of Congress shape the way national policy is made?", "1aldBSNJylpZtq3e2y8C4PKA5YEew7t3VARyFD80CkVU",
     ["BICAMERALISM makes a proposal pass the House and Senate, which represent people differently.", "House leadership and floor rules control which proposals receive debate and votes; senators have more ways to delay or negotiate.", "Committees revise bills; both chambers must agree on identical text before presidential action.", "Spending choices and bargaining affect what a law can accomplish."],
     "Idea → committee → House + Senate same text → president → law or veto",
     "A school-bus grant could gain House support, face Senate changes, and require a compromise on cost.",
     "Different representation and procedures create several decision points. Negotiation over text, spending, and support shapes which proposals become national policy."),
    ("2.2", "Whose Congress?", "How do districts and political pressures shape representation in Congress?", "1rDlqEEdjtR8hnBb6KR_jGlxya4Sgt4TjqVs-m95Pef4",
     ["House district lines determine which communities share a representative; senators represent people statewide.", "Unequal populations give voters unequal weight. GERRYMANDERING can favor some interests even among similarly sized districts.", "Members may act as DELEGATES, TRUSTEES, or POLITICOS while weighing constituents, judgment, reelection, and party.", "POLARIZATION and DIVIDED GOVERNMENT can make compromise difficult and lead to GRIDLOCK."],
     "District lines → constituents → member’s choices → congressional action",
     "Moving a district boundary could place a neighborhood with a different representative, changing the concerns that member hears.",
     "Districts shape whom members serve. Elections, party goals, and personal judgment shape their decisions; those pressures can also affect whether Congress acts."),
    ("2.3", "The Energetic Executive", "How can a president lead decisively without opening the door to tyranny?", "1RQht3EUtblFY8--n6kCwOQRMhRFzSkcL8JGb05aH5oQ",
     ["FEDERALIST NO. 70 connects energetic leadership to one identifiable president who can be held accountable.", "The president uses lawful FORMAL POWERS, bargaining, and public persuasion to pursue an agenda.", "Congress’s laws, funding, and oversight; Senate confirmation; courts; and elections check presidential action.", "An urgent goal or popular support does not supply missing legal authority."],
     "President proposes or acts → Congress / courts / public check → action continues, changes, or stops",
     "A president may threaten a veto to bargain over a bill, but Congress still decides whether to pass it.",
     "A single president can give clear direction and be held responsible. Legal authority and checks by Congress, courts, and voters limit that leadership."),
    ("2.4", "The Fourth Branch", "How do federal agencies turn laws into action, and who shapes or checks that work?", "1n9XhYsERbjyjQdznk1v6pHbo4sASVQ59JnC_rjFIX_I",
     ["Congress DELEGATES AUTHORITY through law; agencies work out details needed to carry it out.", "CIVIL SERVICE staff use expertise and DISCRETIONARY AUTHORITY to write rules, act, and check compliance.", "The president sets lawful priorities; Congress oversees agencies and controls funding.", "Interest groups and other STAKEHOLDERS provide information and press for choices through ISSUE NETWORKS or IRON TRIANGLES."],
     "Law → agency rule and implementation → oversight, funding, and public input",
     "A law requiring safer drinking water needs an agency to specify standards and monitor compliance.",
     "Agencies turn broad laws into working rules and actions. Presidents, Congress, courts, and outside groups shape or check that work through their distinct roles."),
    ("2.5", "The Least Dangerous?", "How do courts shape policy, and what limits their power?", "1RogksLLsDfpT--_DxZq4XDAjsCQ3esuD4ZwVDp30fHo",
     ["JUDICIAL REVIEW lets courts reject unconstitutional government action in a case they have authority to hear.", "PRECEDENT and STARE DECISIS guide later rulings, though a court can change a rule for strong legal reasons.", "JUDICIAL INDEPENDENCE protects judgment from routine political control; appointments change a court over time.", "Other branches can change laws, jurisdiction, appointments, or implementation, within constitutional limits."],
     "Legal dispute → court’s authority → ruling and precedent → implementation and response",
     "In Marbury v. Madison, the Court asserted review but could not grant a remedy outside its jurisdiction.",
     "Courts shape policy through rulings and precedent, but jurisdiction, the cases brought, other branches’ lawful responses, and implementation limit their reach."),
]

CSS = """@import url('editorial-base.css');
@import url('course-fonts.css');
:root{--paper:#f7f2e7;--ink:#203144;--accent:#a63f36;--gold:#c5a15e}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:'Public Sans',Arial,sans-serif;line-height:1.45}
.top{background:var(--ink);color:#fff;padding:1rem max(1.5rem,calc((100vw - 1120px)/2));display:flex;gap:1.5rem;flex-wrap:wrap;align-items:center}.top a{color:#fff;text-decoration:underline;text-underline-offset:3px}
main{max-width:1120px;margin:auto;padding:2.25rem 1.5rem 5rem}.eyebrow{font-size:.8rem;letter-spacing:.13em;text-transform:uppercase;color:var(--accent);font-weight:700;margin:0 0 .5rem}h1{font-family:'Newsreader',Georgia,serif;font-size:clamp(2.5rem,5vw,4.5rem);line-height:1.05;margin:.25rem 0 1rem}h2{font-family:'Newsreader',Georgia,serif;font-size:1.65rem;margin:.2rem 0 .75rem}.intro{font-size:1.12rem;max-width:65ch}.eq{border-left:5px solid var(--accent);padding:.65rem 1.2rem;background:#fff;margin:1.6rem 0}.eq strong{display:block;text-transform:uppercase;font-size:.77rem;letter-spacing:.1em;color:var(--accent)}.eq p{font-family:'Newsreader',Georgia,serif;font-size:1.3rem;margin:.3rem 0}
.two{display:grid;grid-template-columns:1.4fr 1fr;gap:1.3rem}.panel{background:#fff;border:1px solid #d9d0c2;padding:1.25rem 1.5rem}.claims{margin:0;padding-left:1.35rem}.claims li{margin:.6rem 0;padding-left:.2rem}.flow{display:block;background:#f0e4cb;border-left:4px solid var(--gold);padding:1rem;font-weight:700}.example{margin-top:1.2rem}.answer{margin-top:1.3rem;border-top:3px solid var(--ink);padding-top:1rem}.tools{display:flex;gap:.8rem;flex-wrap:wrap;margin:1.3rem 0}.button{display:inline-block;background:var(--ink);color:#fff;padding:.7rem 1rem;text-decoration:none;font-weight:700}.button.secondary{background:transparent;color:var(--ink);border:2px solid var(--ink)}.list{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:.8rem}.list a{display:block;background:#fff;border:1px solid #d9d0c2;padding:1.1rem;color:var(--ink);text-decoration:none}.list a:hover,.list a:focus{outline:3px solid var(--gold)}.list small{display:block;color:var(--accent);font-weight:700;letter-spacing:.08em}.list strong{font-family:Georgia,serif;font-size:1.25rem}.note{font-size:.95rem;color:#455466}
@media(max-width:760px){.two{grid-template-columns:1fr}main{padding:1.4rem 1rem 3rem}}
@media print{@page{size:letter;margin:.5in}body{background:#fff;font-size:10pt}.top,.tools{display:none}main{padding:0;max-width:none}h1{font-size:26pt}.two{grid-template-columns:1.35fr 1fr;gap:.12in}.panel{padding:.1in;border-color:#777}.claims li{margin:.3em 0}.answer{margin-top:.12in}.eq{margin:.12in 0}.intro{display:none}}
"""

def render_map(row):
    code, title, eq, doc, claims, flow, example, answer = row
    claim_html = ''.join(f'<li>{escape(c)}</li>' for c in claims)
    unit = code.split('.')[0]
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="A concise handwritten notebook map for AP Government lesson {code}."><title>{escape(code)} Notebook Map · {escape(title)} · AP Government</title><link rel="icon" href="favicon.ico"><link rel="stylesheet" href="course-header.css"><script src="course-header.js" defer></script><link rel="stylesheet" href="notebook-maps.css"></head><body><nav class="top" aria-label="Notebook navigation"><a href="index.html?unit={unit}">AP Government</a><a href="notebook-maps.html">All notebook maps</a><a href="lesson-{code.replace('.', '-')}.html">Lesson {code}</a></nav><main><p class="eyebrow">UNIT {unit} / LESSON {code} / NOTEBOOK MAP</p><h1>{escape(title)}</h1><p class="intro">The short version to put in a notebook. Use the <a href="https://docs.google.com/document/d/{doc}/edit" target="_blank" rel="noopener">Course Notes</a> for explanations, details, and review.</p><div class="eq"><strong>EQ</strong><p>{escape(eq)}</p></div><div class="two"><section class="panel" aria-labelledby="claims"><h2 id="claims">Core ideas</h2><ol class="claims">{claim_html}</ol></section><div><section class="panel" aria-labelledby="connection"><h2 id="connection">Sketch the connection</h2><span class="flow">{escape(flow)}</span></section><section class="panel example" aria-labelledby="example"><h2 id="example">Example to remember</h2><p>{escape(example)}</p></section></div></div><section class="answer" aria-labelledby="answer"><h2 id="answer">Answer the EQ</h2><p>{escape(answer)}</p></section><div class="tools"><a class="button" href="https://docs.google.com/document/d/{doc}/edit" target="_blank" rel="noopener">Course Notes · full reference ↗</a><a class="button secondary" href="lesson-{code.replace('.', '-')}.html">Return to lesson</a><button class="button secondary" onclick="window.print()" type="button">Print this map</button></div><p class="note">Notebook Maps are concise models for handwriting. Course Notes contain the full lesson explanation.</p></main></body></html>'''

(ROOT / 'notebook-maps.css').write_text(CSS)
for row in MAPS:
    (ROOT / f'notebook-map-{row[0].replace(".", "-")}.html').write_text(render_map(row))

groups = []
for unit in ('1', '2'):
    links = ''.join(f'<a href="notebook-map-{r[0].replace(".", "-")}.html"><small>LESSON {r[0]}</small><strong>{escape(r[1])}</strong></a>' for r in MAPS if r[0].startswith(unit + '.'))
    groups.append(f'<section aria-labelledby="unit{unit}"><h2 id="unit{unit}">Unit {unit}</h2><div class="list">{links}</div></section>')
(ROOT / 'notebook-maps.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Short notebook maps and detailed course notes for AP Government Units 1 and 2."><title>Notebook Maps · AP Government</title><link rel="icon" href="favicon.ico"><link rel="stylesheet" href="course-header.css"><script src="course-header.js" defer></script><link rel="stylesheet" href="notebook-maps.css"></head><body><nav class="top" aria-label="Site navigation"><a href="index.html">AP Government</a><a href="index.html?unit=1">Unit 1</a><a href="index.html?unit=2">Unit 2</a></nav><main><p class="eyebrow">AP GOVERNMENT / STUDY TOOLS</p><h1>Notebook Maps</h1><p class="intro">Two ways to study each lesson. <strong>Notebook Maps</strong> give the core ideas, one connection to sketch, and an example in a short form to handwrite. <strong>Course Notes</strong> are the detailed lesson reference, linked from each map and lesson page. Choose the version that helps you study; you do not need to copy both.</p>{''.join(groups)}</main></body></html>''')

# Add a distinct Notebook Map link beside the existing detailed notes. Keep all
# existing resource IDs and URLs intact for compatibility with site content.
for row in MAPS:
    code = row[0]
    path = ROOT / f'lesson-{code.replace(".", "-")}.html'
    page = path.read_text()
    if f'notebook-map-{code.replace(".", "-")}.html' in page:
        resource_id = f'u{code[0]}-{100 + int(code[-1]) if code[0] == "1" else 200 + int(code[-1])}-notebook-map'
        page = page.replace(f'<a href="notebook-map-{code.replace(".", "-")}.html">', f'<a data-resource-id="{resource_id}" href="notebook-map-{code.replace(".", "-")}.html">')
        path.write_text(page)
        continue
    page = re.sub(r'(?i)Guided <br>notes|Guided notes', 'Course notes', page)
    page = re.sub(r'(?i)OPEN GUIDED NOTES', 'OPEN COURSE NOTES', page)
    needle = '</nav></section>' if code.startswith('1.') else '</nav>'
    resource_id = f'u{unit}-{100 + int(code[-1]) if unit == "1" else 200 + int(code[-1])}-notebook-map' if (unit := code[0]) else ''
    inset = f'<div class="notebook-map-callout"><div><strong>Notebook Map · short version to handwrite</strong><p>Core ideas, a connection to sketch, and an example. The Course Notes above are the full lesson reference.</p></div><a data-resource-id="{resource_id}" href="notebook-map-{code.replace(".", "-")}.html">OPEN NOTEBOOK MAP <span aria-hidden="true">→</span></a></div>'
    pos = page.find(needle, page.find('class="primary-materials"'))
    if pos < 0:
        raise RuntimeError(f'Could not locate material nav in {path}')
    page = page[:pos] + page[pos:pos+6] + inset + page[pos+6:]
    page = page.replace('</head>', '<link rel="stylesheet" href="notebook-map-callout.css"></head>', 1)
    path.write_text(page)

(ROOT / 'notebook-map-callout.css').write_text('''.notebook-map-callout{display:flex;align-items:center;justify-content:space-between;gap:1.5rem;margin:1.25rem 0 0;padding:1.1rem 1.3rem;background:#f6ebd3;border-left:5px solid #ad483c;color:#203144}.notebook-map-callout strong{font-size:1.05rem}.notebook-map-callout p{margin:.3rem 0 0}.notebook-map-callout a{flex:none;color:#203144;font-weight:800;text-underline-offset:3px}@media(max-width:650px){.notebook-map-callout{display:block}.notebook-map-callout a{display:inline-block;margin-top:.7rem}}''')
subprocess.run(['node', 'scripts/sync-course-header.cjs', '--write'], cwd=ROOT, check=True)
