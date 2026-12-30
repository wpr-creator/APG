import {milestone} from '../../achievement-events.js?v=rf85c5909055d';
import {gameProgress} from '../../game-progress.js?v=shared-progress-ra98072bca5b0';
import {createIllustratedCourt} from './beat-the-bench-anime.js?v=cartoon-recoil-r252fea2275d4';
import {createBenchAudio} from './beat-the-bench-audio.js?v=cartoon-recoil-r7ed1a376b470';

const terms = {
  precedent: 'Precedent',
  stare: 'Stare decisis',
  activism: 'Judicial activism',
  restraint: 'Judicial restraint',
  review: 'Judicial review',
  original: 'Original jurisdiction',
  appellate: 'Appellate jurisdiction',
  district: 'District court',
  circuit: 'Circuit court',
  cert: 'Writ of certiorari',
  four: 'Rule of Four',
  docket: 'Docket',
  oral: 'Oral argument',
  majority: 'Majority opinion',
  concurrence: 'Concurring opinion',
  dissent: 'Dissenting opinion',
  standing: 'Standing',
  amicus: 'Amicus brief',
  solicitor: 'Solicitor general',
  independence: 'Judicial independence',
  tenure: 'Life tenure',
  federalist: 'Federalist No. 78'
};

const marbury = ['Marbury v. Madison (1803)', 'Marshall’s Court concluded that a provision of federal law conflicted with the Constitution and could not be applied. What power did the Court exercise?', 'review', 'Judicial review is the power to assess whether government action is constitutional. In Marbury, the Court held that it could not exercise original jurisdiction beyond what the Constitution allowed.'];

const clues = [
  ['The park at dusk', 'An earlier ruling about park closures guides a new speech case. What is that earlier decision called?', 'precedent', 'An earlier decision can supply a legal rule for later cases. That decision is the precedent.'],
  ['Back to the park', 'A park speech dispute raises an issue the court has already decided. The judges apply the earlier ruling because they generally follow settled decisions in similar cases. What practice is this?', 'stare', 'Stare decisis is the practice of adhering to precedent. The earlier decision itself is the precedent.'],
  ['The school petition', 'Judges resolve a student speech dispute on narrow grounds. They leave the broader school policy in place and defer to elected officials where the Constitution allows discretion. Which judicial philosophy fits?', 'restraint', 'Judicial restraint favors a narrower decision and deference to elected branches where possible.'],
  ['The school speech policy', 'In a student speech dispute, the judges announce a broad new interpretation of student speech rights and use it to overturn a longstanding policy. Which judicial philosophy does this illustrate?', 'activism', 'This clue emphasizes the court’s expansive interpretation and willingness to reshape policy. Invalidating a policy alone does not settle the label.'],
  ['The station search', 'A judge cites an earlier appellate decision that laid down a rule for searches at transit stations. What is the cited decision an example of?', 'precedent', 'The cited decision is a precedent. It supplies a rule that can guide the current case.'],
  ['A second station search', 'The judge thinks a different rule would be better but applies the settled search rule because the facts are materially similar. What practice is the judge following?', 'stare', 'Following a settled rule in a materially similar case is an example of stare decisis.'],
  ['The courthouse fee', 'The court adopts a sweeping interpretation of a constitutional protection and uses it to reshape how courts across the state collect fees. Which approach does the clue illustrate?', 'activism', 'The breadth of the court’s interpretation and policy change make this an example of judicial activism.'],
  ['One disputed fee', 'The court decides a narrow question about one fee and leaves the broader fee system for the legislature to revise. Which judicial philosophy fits?', 'restraint', 'The court chose a limited ruling and left the wider policy choice to lawmakers.'],
  marbury,
  ['The executive order', 'Judges rule that an executive order violates the Constitution. Which power allows them to do that?', 'review', 'Judicial review allows courts to determine whether government actions are constitutional.'],
  ['First hearing', 'This court can hear a dispute before any other court has ruled on it. What authority is that?', 'original', 'Original jurisdiction is the authority to hear a case first.'],
  ['Second look', 'A court has authority to review a ruling already made by a lower court. What authority is that?', 'appellate', 'Appellate jurisdiction is the authority to review a lower court’s decision.'],
  ['Witness on the stand', 'A federal trial begins. Witnesses testify and lawyers introduce evidence. Which level of federal court is hearing it?', 'district', 'Federal district courts are the trial courts of the federal system.'],
  ['Up from district court', 'An appeal from a federal trial court goes to a regional federal appeals court. What is that court called?', 'circuit', 'A circuit court is a federal court of appeals. It reviews rulings from district courts.'],
  ['Send up the record', 'The Supreme Court issues an order directing a lower court to send up its case record. What is the order called?', 'cert', 'A writ of certiorari calls up the record of a lower court for review.'],
  ['Four votes', 'Four justices vote to hear a petition. What custom makes those votes enough to take the case?', 'four', 'Under the Rule of Four, four justices can vote to grant review.'],
  ['On the calendar', 'The clerk checks the court’s list of pending cases. What is that list called?', 'docket', 'A docket is the court’s list of pending cases.'],
  ['Questions from the bench', 'Lawyers appear before the justices to present their positions and answer questions aloud. What stage is this?', 'oral', 'During oral argument, attorneys present their positions and answer judges’ questions.'],
  ['Five join the reasoning', 'Five justices sign one opinion explaining the decision and its reasoning. What kind of opinion is it?', 'majority', 'A majority opinion states the reasoning agreed to by a majority of the Court and guides later cases.'],
  ['Same outcome, different reason', 'A justice agrees with who won but writes separately to explain a different legal reason. What did the justice write?', 'concurrence', 'A concurring opinion agrees with the outcome while offering separate reasoning.'],
  ['On the losing side', 'A justice writes separately to explain why the Court should have ruled for the other side. What did the justice write?', 'dissent', 'A dissenting opinion explains disagreement with the Court’s decision.'],
  ['Who can sue?', 'A federal plaintiff claims a concrete injury caused by the defendant that the court can remedy. What requirement is at issue?', 'standing', 'Standing concerns who may sue. In federal court an injury must also be traceable to the defendant and redressable by the court.'],
  ['A friend of the court', 'A teachers’ association is outside the case but files a written argument to help the justices. What did it file?', 'amicus', 'An amicus curiae brief offers information or argument from someone outside the case.'],
  ['For the United States', 'Which federal official supervises the government’s Supreme Court litigation and often argues for the United States?', 'solicitor', 'The solicitor general represents the federal government before the Supreme Court.'],
  ['No orders from the president', 'Judges can decide cases without taking directions from elected officials. Which principle does that illustrate?', 'independence', 'Judicial independence allows judges to decide cases without direct political control.'],
  ['During good behavior', 'Article III judges can remain in office during good behavior without running for reelection. What protection does this describe?', 'tenure', 'Life tenure during good behavior helps protect federal judges from political pressure.'],
  ['Neither sword nor purse', 'Hamilton describes the judiciary as having judgment and argues for judges serving during good behavior. Which reading is this?', 'federalist', 'In Federalist No. 78, Hamilton defends an independent federal judiciary.'],
  ['The rule from yesterday', 'Fill the gap: The earlier ruling becomes a _____ that later judges can use to decide similar disputes.', 'precedent', 'A precedent is an earlier judicial decision used as a guide in later cases.'],
  ['Why stick with it?', 'Two similar cases receive the same treatment because the court sticks to its earlier rule. Name the practice.', 'stare', 'Stare decisis promotes consistency by treating earlier judicial decisions as a guide.'],
  ['A sweeping decision', 'Which judicial approach fits a court that reads a constitutional guarantee broadly and uses it to reshape an established state policy?', 'activism', 'This is an example of activism because the court adopts an expansive interpretation and changes policy.'],
  ['Leave the policy choice', 'A judge says elected lawmakers should decide among constitutional policy options. Which approach does that reasoning reflect?', 'restraint', 'Judicial restraint emphasizes deference to elected branches when the Constitution leaves them room to act.'],
  ['The Constitution controls', 'Congress passes a statute. A court holds that it conflicts with the Constitution and declines to enforce it. Name the power used.', 'review', 'Judicial review lets courts determine whether government action complies with the Constitution.'],
  ['Two states in court', 'The Supreme Court is the first court to hear a border dispute between two states. What kind of jurisdiction is it exercising?', 'original', 'Original jurisdiction means hearing the case in the first instance. The Court has original jurisdiction in disputes between states.'],
  ['Review without a new trial', 'A panel uses the existing record to decide whether the trial judge applied the law correctly. What kind of jurisdiction is this?', 'appellate', 'Appellate jurisdiction allows a court to review a lower court’s decision.'],
  ['Where the trial starts', 'Federal prosecutors bring a criminal case and ask a jury to decide what happened. Which federal court normally conducts that trial?', 'district', 'Federal district courts conduct federal trials and oversee the presentation of evidence.'],
  ['Three judges on appeal', 'Three judges hear an ordinary appeal from a U.S. district court. Which level of the federal judiciary are they sitting on?', 'circuit', 'Federal courts of appeals, also called circuit courts, commonly hear cases in three-judge panels.'],
  ['The order after the vote', 'The justices agree to review a lower court case. Match the term for the order that calls up its record.', 'cert', 'The Supreme Court uses a writ of certiorari to call up the record for review.'],
  ['Three is one short', 'Only three justices vote to hear a petition. Which custom explains why that is too few?', 'four', 'The Rule of Four requires at least four votes to grant review.'],
  ['A case comes off the list', 'The court disposes of a pending case. Which list of cases is the clerk updating?', 'docket', 'The docket records the court’s pending cases and their progress.'],
  ['“Counsel, suppose…”', 'A justice poses a hypothetical while the lawyers are at the lectern. Match the part of the case you are watching.', 'oral', 'At oral argument, attorneys answer questions and explain their legal positions to the justices.'],
  ['Which reasoning controls?', 'A later judge needs the reasoning that most justices signed in the earlier case. Which opinion should the judge read first?', 'majority', 'A majority opinion gives the reasoning of a majority and can supply a binding precedent.'],
  ['Join the judgment only', 'A justice votes with the winners but writes, “I reach that result on a different ground.” Identify the separate opinion.', 'concurrence', 'A concurrence agrees with the result and gives additional or different reasoning.'],
  ['“I would affirm”', 'The Court reverses the lower court. A justice writes separately that the lower court should have been upheld. Which opinion is that?', 'dissent', 'A dissent disagrees with the judgment and explains why the justice would decide differently.'],
  ['A personal stake', 'A person challenges a law in federal court but points to no personal injury. Which requirement is missing?', 'standing', 'Standing generally requires a concrete injury connected to the defendant’s conduct that a court can remedy.'],
  ['Advice from an outsider', 'A professional association offers legal analysis in writing even though neither side in the case represents it. Name the filing.', 'amicus', 'An amicus brief gives an outside party a way to provide information or arguments to the court.'],
  ['Who argues for the government?', 'The United States is a party at the Supreme Court. Which official typically directs its presentation to the justices?', 'solicitor', 'The solicitor general oversees the federal government’s Supreme Court litigation.'],
  ['A ruling under pressure', 'Members of Congress criticize a pending case. Judges decide it without taking instructions from Congress. Which principle is at work?', 'independence', 'Judicial independence protects judges’ ability to decide cases without political direction.'],
  ['No term expires', 'A federal judge issues an unpopular ruling and still holds office during good behavior. What protection is illustrated?', 'tenure', 'Article III judges hold office during good behavior, which allows them to serve for life.'],
  ['Hamilton’s defense', 'Which reading argues that the judiciary is the least dangerous branch because it relies on judgment and lacks command of the purse or sword?', 'federalist', 'Federalist No. 78 argues that the judiciary depends on judgment and defends judicial independence.'],
  ['An earlier case with new facts', 'The judge asks whether the rule from a past decision applies to a dispute over a different city’s ordinance. What is the past decision serving as?', 'precedent', 'The earlier decision is a precedent. A court considers whether its reasoning applies to the new facts.'],
  ['A change in membership', 'New justices would have voted differently in an older case, but follow its rule to keep the law stable. What principle explains that choice?', 'stare', 'Stare decisis encourages courts to follow established precedents even when judges might have chosen another rule.'],
  ['Why the commission was withheld', 'Marbury asked the Supreme Court to hear his claim first. Which term names the kind of authority he needed the Court to have?', 'original', 'Marbury sought to start in the Supreme Court. It held that it lacked original jurisdiction to issue the requested order.']
];

const termGroups = [
  ['precedent', 'stare', 'activism', 'restraint', 'review'],
  ['original', 'appellate', 'district', 'circuit', 'standing'],
  ['cert', 'four', 'docket', 'oral', 'amicus', 'solicitor'],
  ['majority', 'concurrence', 'dissent', 'amicus', 'oral'],
  ['independence', 'tenure', 'federalist', 'review', 'restraint']
];

const $ = id => document.getElementById(id);
const hand = $('hand');
const audio = createBenchAudio();
const modes = $('match-modes');
const advance = $('advance');
const continuous = $('continuous');
const finish = $('finish');
const strip = $('round-strip');
const review = $('review-misses');
const matchLength = 10;
const suits = ['♠', '♥', '♣', '♦'];
const wrongSlapLines = ['“Objection sustained.”', '“The bench rests its case.”', '“Overruled.”'];

let deck, round, unlimited, phase = 'intro', began, deadline, dealUntil;
let playerPoints, marshalPoints, frame, strikeFrame, hiddenAt;
let buttons = [];
let results = [];
let dragged, playedCard, nextDeal, feedbackUntil, nextPulse, reactionTimer, choosingCue;
const pile = $('play-pile');
const courtroom = createIllustratedCourt($('court-scene'));

const saveStatus = document.createElement('p');
saveStatus.setAttribute('role', 'status');
modes.after(saveStatus);
const progress = gameProgress('beat-the-bench', {label: saveStatus});
const resumeMatch = document.createElement('button');
resumeMatch.type = 'button';
resumeMatch.className = 'action deal-deck';
resumeMatch.textContent = 'Resume match';
resumeMatch.hidden = true;
modes.append(resumeMatch);
let savedMatch, matchKey;

function saveMatch(completed = false) {
  if (!progress.account) return;
  if (completed && !unlimited && results.length===matchLength) {
    milestone(progress.account,'bench:'+matchKey+':'+playerPoints);
    results.forEach((result,i)=>{
      if (result.outcome==='player') milestone(progress.account,'term:'+deck[i][2]);
    });
  }
  progress.save({
    matchKey,
    unlimited, deck: deck.map(clue => clue[0]), round: completed ? round : results.length,
    results: results.map(({title, outcome}) => [title, outcome]), playerPoints, marshalPoints, completed
  }, completed);
}

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function cardHand(keys) {
  hand.replaceChildren();
  buttons = keys.map((key, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'term';
    button.setAttribute('aria-keyshortcuts', String(index + 1));
    const shortcut = document.createElement('kbd');
    shortcut.textContent = (index + 1) + suits[index];
    button.dataset.suit = index % 2 ? 'red' : 'black';
    shortcut.setAttribute('aria-hidden', 'true');
    const label = document.createElement('strong');
    label.textContent = terms[key];
    const corner = shortcut.cloneNode(true);
    corner.className = 'opposite-corner';
    button.append(shortcut, label, corner);
    button.dataset.term = key;
    button.addEventListener('click', event => { if (event.detail === 0) slap(button); });
    button.addEventListener('pointerdown', event => grabCard(event, index));
    hand.append(button);
    return button;
  });
}

function grabCard(event, index) {
  if (phase !== 'active' || dragged || event.button !== 0) return;
  event.preventDefault();
  const card = buttons[index];
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const ghost = card.cloneNode(true);
  ghost.removeAttribute('aria-keyshortcuts');
  ghost.tabIndex = -1;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.classList.add('dragged-card');
  ghost.style.width = Math.max(105, rect.width) + 'px';
  document.body.append(ghost);
  card.classList.add('card-held');
  dragged = {id: event.pointerId, card, ghost, x: event.clientX, y: event.clientY, moved: false};
  moveCard(event);
}

function moveCard(event) {
  if (!dragged || event.pointerId !== dragged.id) return;
  dragged.moved ||= Math.hypot(event.clientX - dragged.x, event.clientY - dragged.y) > 9;
  dragged.ghost.hidden = !dragged.moved;
  dragged.card.classList.toggle('card-held', dragged.moved);
  dragged.ghost.style.left = event.clientX + 'px';
  dragged.ghost.style.top = event.clientY + 'px';
  const rect = pile.getBoundingClientRect();
  const over = event.clientX >= rect.left && event.clientX <= rect.right &&
    event.clientY >= rect.top && event.clientY <= rect.bottom;
  pile.classList.toggle('drag-target', dragged.moved);
  pile.classList.toggle('receiving', dragged.moved && over);
}

function clearDrag() {
  if (!dragged) return;
  dragged.card.classList.remove('card-held');
  dragged.ghost.remove();
  pile.classList.remove('receiving', 'drag-target');
  dragged = null;
}

document.addEventListener('pointermove', moveCard);
document.addEventListener('pointercancel', clearDrag);
document.addEventListener('pointerup', event => {
  if (!dragged || event.pointerId !== dragged.id) return;
  const card = dragged.card;
  const played = !dragged.moved || pile.classList.contains('receiving');
  clearDrag();
  if (played) slap(card);
});

function renderRoundStrip() {
  const total = unlimited ? results.length : matchLength;
  const first = Math.max(0, total - matchLength);
  const marks = Array.from({length: total - first}, (_, offset) => {
    const index = first + offset;
    const mark = document.createElement('li');
    const result = results[index];
    mark.dataset.outcome = result?.outcome ?? 'pending';
    mark.textContent = result ? {player: '✓', miss: '×', timeout: 'M'}[result.outcome] : String(index + 1);
    mark.style.setProperty('--stamp-delay', offset * 38 + 'ms');
    const description = 'Round ' + (index + 1) + ': ' + (result ? {
      player: 'You won', miss: 'Wrong card', timeout: 'Marshall was faster'
    }[result.outcome] : 'Pending');
    mark.title = description;
    mark.setAttribute('aria-label', description);
    return mark;
  });
  strip.setAttribute('aria-label', first ? 'Last ten round results' : 'Round results');
  strip.replaceChildren(...marks);
  strip.hidden = !marks.length;
}

function renderMissedClues() {
  const list = $('missed-clues');
  const misses = results.filter(result => result.outcome !== 'player');
  list.replaceChildren(...misses.map(({title, clue, answer, explanation, outcome}) => {
    const item = document.createElement('li');
    const heading = document.createElement('strong');
    heading.textContent = title + ' · ' + (outcome === 'miss' ? 'Wrong card' : 'Marshall was faster');
    const question = document.createElement('p');
    question.textContent = clue;
    const feedback = document.createElement('p');
    feedback.textContent = answer + ' · ' + explanation;
    item.append(heading, question, feedback);
    return item;
  }));
  $('review-summary').textContent = 'Review missed clues (' + misses.length + ')';
  review.open = false;
  review.hidden = misses.length === 0;
}

const dealDuration = 850;
function marshalTime(index) {
  const normal = Math.max(4700, 8300 - index * 365) + Math.random() * 900;
  const reactionTime = Math.random() < 1 / 30 ? Math.max(3000, normal * .60) : normal;
  return reactionTime + 11250;
}

function openRound() {
  cancelAnimationFrame(strikeFrame);
  clearTimeout(nextDeal);
  clearTimeout(reactionTimer);
  clearDrag();
  playedCard?.remove();
  pile.dataset.state = 'dealing';
  document.body.classList.remove('bench-urgent');
  audio.play('deal');
  phase = 'deal';
  hiddenAt = null;
  $('folio').textContent = unlimited ? 'CASE ' + (round + 1) : 'CASE ' + (round + 1) + ' / ' + matchLength;
  $('case-title').textContent = 'Case incoming…';
  $('clue').textContent = 'Wait for the case slip to flip.';
  $('ruling').hidden = true;
  $('call').textContent = '';
  $('race').hidden = true;
  $('reach').style.transform = 'scaleX(0)';
  const answer = deck[round % deck.length][2];
  const alternatives = termGroups.find(group => group.includes(answer)).filter(key => key !== answer);
  cardHand(shuffle([answer, ...shuffle(alternatives).slice(0, 3)]));
  hand.hidden = false;
  for (const button of buttons) button.setAttribute('aria-disabled', 'true');
  dealUntil = performance.now() + dealDuration;
  frame = requestAnimationFrame(tick);
}

function revealRound() {
  phase = 'active';
  pile.dataset.state = 'ready';
  audio.play('reveal');
  const [title, clue] = deck[round % deck.length];
  $('case-title').textContent = title;
  $('clue').textContent = clue;
  $('call').textContent = 'Slap a card!';
  $('race').hidden = false;
  for (const button of buttons) button.removeAttribute('aria-disabled');
  $('case-title').tabIndex = -1;
  $('case-title').focus({preventScroll: true});
  courtroom.pose(0);
  began = performance.now();
  const readingAllowance = Math.max(0, clue.split(/\s+/).length - 16) * 160;
  deadline = began + marshalTime(round) + readingAllowance;
  nextPulse = began + 340;
  choosingCue = 0;
  frame = requestAnimationFrame(tick);
}

function tick(now) {
  if (hiddenAt !== null) return;
  if (phase === 'deal') {
    if (now >= dealUntil) revealRound();
    else {
      courtroom.pose(0);
      frame = requestAnimationFrame(tick);
    }
    return;
  }
  if (phase !== 'active') return;
  if (now >= deadline) {
    resolveRound('marshal', 'Marshall slapped first.');
    return;
  }
  const progress = Math.max(0, (now - began) / (deadline - began));
  $('reach').style.transform = 'scaleX(' + progress + ')';
  document.body.classList.toggle('bench-urgent', progress > .68);
  if (now >= nextPulse) {
    audio.play(progress > .7 ? 'pulse-urgent' : 'pulse');
    nextPulse = now + 670 - 310 * progress;
  }
  if (progress >= .72 && choosingCue < 2) {
    choosingCue = 2;
    audio.react('grunt-two', .10);
  } else if (progress >= .39 && choosingCue === 0) {
    choosingCue = 1;
    audio.react(round % 2 ? 'grunt-one' : 'chuckle', .10);
  }
  courtroom.pose(progress, undefined, 0, -1, now - began);
  frame = requestAnimationFrame(tick);
}

function slap(button) {
  if (phase !== 'active' || hiddenAt !== null) return;
  const now = performance.now();
  if (now >= deadline) {
    resolveRound('marshal', 'Marshall slapped first.');
    return;
  }
  if (button.dataset.term === deck[round % deck.length][2]) {
    resolveRound('player', 'You beat Marshall to the card.', button);
    return;
  }
  button.dataset.result = 'miss';
  const gloat = wrongSlapLines[Math.floor(Math.random() * wrongSlapLines.length)];
  resolveRound('marshal', 'Wrong card. Marshall takes the point. ' + gloat, button);
}

function winningCard() {
  return buttons.findIndex(button => button.dataset.term === deck[round % deck.length][2]);
}

function animatePlayedCard(card) {
  const from = card.getBoundingClientRect();
  const to = pile.getBoundingClientRect();
  const sprite = document.createElement('div');
  sprite.className = 'term played-card';
  sprite.dataset.suit = card.dataset.suit;
  sprite.setAttribute('aria-hidden', 'true');
  sprite.append(...Array.from(card.children, child => child.cloneNode(true)));
  Object.assign(sprite.style, {
    left: from.left + 'px', top: from.top + 'px',
    width: from.width + 'px', height: from.height + 'px'
  });
  playedCard = sprite;
  document.body.append(sprite);
  const x = to.left + (to.width - from.width) / 2 - from.left;
  const y = to.top + (to.height - from.height) / 2 - from.top;
  const flight = sprite.animate([
    {transform: 'translate(0, 0) rotate(0) scale(1)', opacity: 1},
    {transform: 'translate(' + x * .72 + 'px, ' + (y * .72 - 24) + 'px) rotate(-9deg) scale(.84)', opacity: 1, offset: .67},
    {transform: 'translate(' + x + 'px, ' + y + 'px) rotate(-5deg) scale(.60)', opacity: 0}
  ], {duration: 270, easing: 'ease-out'});
  flight.finished.then(() => sprite.remove(), () => sprite.remove());
}

function resolveRound(winner, message, selectedCard) {
  const wrongSlap = winner === 'marshal' && Boolean(selectedCard);
  phase = 'ruling';
  clearDrag();
  pile.dataset.state = winner;
  document.body.classList.remove('bench-urgent');
  audio.play(wrongSlap ? 'miss' : winner === 'marshal' ? 'marshal-slap' : 'slap');
  audio.react(winner === 'marshal' || playerPoints % 2 ? 'grunt-one' : 'grunt-two');
  if (winner === 'player') audio.play('correct', playerPoints % 3);
  cancelAnimationFrame(frame);
  if (winner === 'player') playerPoints++;
  else marshalPoints++;
  $('player-score').textContent = playerPoints;
  $('marshal-score').textContent = marshalPoints;
  $('call').textContent = message;
  const [title, clue, correct, explanation] = deck[round % deck.length];
  results.push({
    title, clue, answer: terms[correct], explanation,
    outcome: winner === 'player' ? 'player' : wrongSlap ? 'miss' : 'timeout'
  });
  renderRoundStrip();
  saveMatch(!unlimited && results.length === matchLength);
  const lastMark = strip.children[unlimited ? strip.childElementCount - 1 : round];
  lastMark.animate([
    {transform: 'rotate(-12deg) scale(1.32)', opacity: .55},
    {transform: 'rotate(0) scale(1)', opacity: 1}
  ], {duration: 310, easing: 'cubic-bezier(.18,.72,.32,1)'});
  $(winner === 'player' ? 'player-score' : 'marshal-score').animate([
    {transform: 'translateY(.25em) scale(.85)'},
    {transform: 'translateY(-.09em) scale(1.28)'},
    {transform: 'translateY(0) scale(1)'}
  ], 360);
  $('ruling').textContent = terms[correct] + ' · ' + explanation;
  $('ruling').hidden = false;
  $('race').hidden = true;
  for (const button of buttons) {
    button.setAttribute('aria-disabled', 'true');
    if (button.dataset.term === correct) button.dataset.result = 'correct';
  }
  const card = winningCard();
  animatePlayedCard(selectedCard ?? buttons[card]);
  if (winner === 'player') {
    // Finish the player's slap before Marshall settles back into his chair.
    const now = performance.now();
    let sighed = false;
    const react = time => {
      const elapsed = time - now;
      const fraction = Math.min(1, elapsed / 360);
      const playerReach = fraction < .38 ? fraction / .38 : 1 - ((fraction - .38) / .62);
      courtroom.pose(0, winner, playerReach, card, elapsed);
      if (elapsed >= 735 && !sighed) {
        sighed = true;
        audio.play('grief');
      }
      if (elapsed < courtroom.recoilDuration) strikeFrame = requestAnimationFrame(react);
    };
    strikeFrame = requestAnimationFrame(react);
  } else {
    courtroom.pose(winner === 'marshal' ? 1 : 0, winner);
  }
  if (winner === 'marshal') {
    reactionTimer = setTimeout(() => {
      if (phase !== 'ruling' || document.hidden) return;
      courtroom.pose(0, 'marshal-recover');
      reactionTimer = setTimeout(() => {
        if (phase !== 'ruling' || document.hidden) return;
        courtroom.pose(0, 'marshal-win');
        audio.react('chuckle');
      }, 350);
    }, 330);
  }
  const explanationTime = explanation.split(/\s+/).length * 265;
  const readingTime = Math.max(5000, Math.min(9500, explanationTime))
    + (winner === 'marshal' ? 2500 : 0);
  feedbackUntil = performance.now() + readingTime;
  nextDeal = setTimeout(advanceCase, readingTime);
}

function advanceCase() {
  if (phase !== 'ruling') return;
  clearTimeout(nextDeal);
  round++;
  if (!unlimited && round === matchLength) {
    showVerdict();
    return;
  }
  if (unlimited && round % deck.length === 0) {
    const lastClue = deck.at(-1);
    const nextDeck = shuffle(clues);
    if (nextDeck[0] === lastClue) [nextDeck[0], nextDeck[1]] = [nextDeck[1], nextDeck[0]];
    deck = nextDeck;
  }
  openRound();
}

function showVerdict() {
  phase = 'verdict';
  saveMatch(true);
  resumeMatch.hidden = true;
  cancelAnimationFrame(frame);
  cancelAnimationFrame(strikeFrame);
  clearTimeout(nextDeal);
  clearTimeout(reactionTimer);
  clearDrag();
  playedCard?.remove();
  document.body.classList.remove('bench-urgent');
  pile.dataset.state = '';
  hand.hidden = true;
  const outcome = playerPoints === marshalPoints ? 'tie' : playerPoints > marshalPoints ? 'player' : 'marshal';
  document.body.dataset.verdict = outcome;
  courtroom.pose(0, outcome === 'marshal' ? 'marshal-win' : outcome === 'player' ? 'player' : undefined, 0, -1, courtroom.recoilDuration);
  $('race').hidden = true;
  $('folio').textContent = 'FINAL VERDICT';
  $('case-title').textContent = playerPoints === marshalPoints ? 'The match is tied.'
    : playerPoints > marshalPoints ? 'You beat the bench.' : 'Marshall takes the docket.';
  $('clue').textContent = results.length + (results.length === 1 ? ' round played' : ' rounds played');
  $('ruling').hidden = true;
  $('call').textContent = '';
  finish.hidden = true;
  renderMissedClues();
  modes.hidden = false;
  $('case-title').tabIndex = -1;
  $('case-title').focus({preventScroll: true});
}

function start(keepPlaying) {
  audio.arm();
  matchKey = crypto.randomUUID();
  unlimited = keepPlaying;
  deck = shuffle(clues);
  if (!unlimited) deck.length = matchLength;
  round = 0;
  results = [];
  delete document.body.dataset.verdict;
  review.hidden = true;
  $('missed-clues').replaceChildren();
  renderRoundStrip();
  playerPoints = marshalPoints = 0;
  $('player-score').textContent = $('marshal-score').textContent = '0';
  modes.hidden = true;
  finish.hidden = !unlimited;
  resumeMatch.hidden = true;
  saveMatch();
  openRound();
}

advance.disabled = continuous.disabled = false;
advance.addEventListener('click', () => start(false));
continuous.addEventListener('click', () => start(true));
finish.addEventListener('click', showVerdict);
progress.ready.then(checkpoint => {
  if (phase !== 'intro' || !checkpoint || checkpoint.completed ||
      !Array.isArray(checkpoint.deck) || !Array.isArray(checkpoint.results) ||
      !Number.isInteger(checkpoint.round) || checkpoint.round < 0 ||
      (!checkpoint.unlimited && checkpoint.round >= matchLength)) return;
  const titles = new Map(clues.map(clue => [clue[0], clue]));
  const restored = checkpoint.deck.map(title => titles.get(title));
  if (!restored.length || restored.some(clue => !clue)) return;
  const records = checkpoint.results.map(([title, outcome]) => {
    const clue = titles.get(title);
    if (!clue || !['player', 'miss', 'timeout'].includes(outcome)) return null;
    return {title, clue: clue[1], answer: terms[clue[2]], explanation: clue[3], outcome};
  });
  if (records.some(result => !result) || records.length !== checkpoint.round ||
      !Number.isInteger(checkpoint.playerPoints) || !Number.isInteger(checkpoint.marshalPoints)) return;
  savedMatch = {...checkpoint, deck: restored, results: records};
  resumeMatch.hidden = false;
});
resumeMatch.addEventListener('click', () => {
  if (!savedMatch || phase !== 'intro') return;
  const {playerPoints: player, marshalPoints: marshal} = savedMatch;
  matchKey=savedMatch.matchKey || crypto.randomUUID();
  ({unlimited, deck, round, results} = savedMatch);
  playerPoints = player;
  marshalPoints = marshal;
  $('player-score').textContent = playerPoints;
  $('marshal-score').textContent = marshalPoints;
  modes.hidden = true;
  finish.hidden = !unlimited;
  renderRoundStrip();
  if (unlimited && round > 0 && round % deck.length === 0) {
    const lastClue = deck.at(-1);
    deck = shuffle(clues);
    if (deck[0] === lastClue) [deck[0], deck[1]] = [deck[1], deck[0]];
  }
  audio.arm();
  openRound();
});

document.addEventListener('keydown', event => {
  if (phase !== 'active' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.matches?.('input, textarea, select') || !/^[1-4]$/.test(event.key)) return;
  event.preventDefault();
  slap(buttons[Number(event.key) - 1]);
});

document.addEventListener('visibilitychange', () => {
  if (phase === 'ruling') {
    if (document.hidden) {
      hiddenAt = performance.now();
      clearTimeout(nextDeal);
    } else if (hiddenAt !== null) {
      const remaining = Math.max(0, feedbackUntil - hiddenAt);
      feedbackUntil = performance.now() + remaining;
      hiddenAt = null;
      nextDeal = setTimeout(advanceCase, remaining);
    }
    return;
  }
  if (!['active', 'deal'].includes(phase)) return;
  if (document.hidden) {
    hiddenAt = performance.now();
    cancelAnimationFrame(frame);
  } else if (hiddenAt !== null) {
    const pause = performance.now() - hiddenAt;
    if (phase === 'deal') dealUntil += pause;
    else {
      began += pause;
      deadline += pause;
      nextPulse += pause;
    }
    hiddenAt = null;
    frame = requestAnimationFrame(tick);
  }
});
