const artworkPath = 'assets/beat-the-bench/';
const actingSheet = 'marshall-acting.jpg';
const recoilSheet = 'marshall-recoil-sequence.jpg';
const recoilFrames = Array.from({length: 12}, (_, index) => 'recoil-' + index);
// Brief anticipation and recoil, then slower follow-through as he settles.
const recoilStarts = [0, 55, 115, 175, 240, 320, 415, 510, 615, 735, 880, 1030];

const actingPoses = [
  'glance-left', 'glance-right', 'study', 'alert',
  'draw-back', 'raise-hand', 'reach', 'startled',
  'flinch', 'wipe-brow', 'exhale', 'acknowledge'
];
const sheets = {
  ...Object.fromEntries(recoilFrames.map(pose => [pose, recoilSheet])),
  ...Object.fromEntries(actingPoses.map(pose => [pose, actingSheet])),
  idle: 'marshall-idle.webp',
  ponder: 'marshall-reactions.webp',
  resolve: 'marshall-reactions.webp',
  recover: 'marshall-reactions.webp',
  frustrated: 'marshall-reactions.webp',
  laugh: 'marshall-laugh.webp'
};

export function createIllustratedCourt(scene) {
  const camera = scene.querySelector('.anime-camera');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hands = scene.querySelector('.anime-hands');
  const firstPanel = camera.firstElementChild;
  const nextPanel = firstPanel.cloneNode();
  nextPanel.hidden = true;
  camera.append(nextPanel);
  const panels = [firstPanel, nextPanel];
  let current = 0;
  let requested = 'think';
  let fallback = 'think';
  let fade;
  const loaded = new Set();

  function showPose() {
    const sheet = sheets[requested];
    const pose = sheet && !loaded.has(sheet) ? fallback : requested;
    if (panels[current].dataset.panel === pose) return;

    fade?.cancel();
    const outgoing = panels[current];
    const incoming = panels[1 - current];
    outgoing.style.zIndex = '0';
    incoming.style.zIndex = '1';
    incoming.dataset.panel = pose;
    incoming.style.backgroundImage = sheets[pose] ? 'url("' + artworkPath + sheets[pose] + '")' : '';
    const frame = sheets[pose] === recoilSheet ? recoilFrames.indexOf(pose) : actingPoses.indexOf(pose);
    incoming.style.backgroundSize = frame < 0 ? '' : '400% 300%';
    incoming.style.backgroundPosition = frame < 0 ? '' :
      (frame % 4) * 100 / 3 + '% ' + Math.floor(frame / 4) * 50 + '%';
    incoming.hidden = false;
    current = 1 - current;
    const impact = pose === 'strike' || pose === 'recoil';
    if (frame >= 0 || reducedMotion.matches) return;
    fade = incoming.animate([{opacity: 0}, {opacity: 1}], {
      duration: impact ? 95 : 210, easing: 'ease-out'
    });
  }

  for (const sheet of new Set(Object.values(sheets))) {
    const image = new Image();
    image.src = artworkPath + sheet;
    image.decode().then(() => {
      loaded.add(sheet);
      showPose();
    }).catch(() => {});
  }

  function pose(progress, outcome, playerReach = 0, playerCard = -1, elapsed = 0) {
    fallback = 'think';
    if (outcome === 'marshal-win' || outcome === 'marshal-recover') {
      requested = outcome === 'marshal-win' ? 'laugh' : 'recover';
      fallback = 'strike';
    } else if (outcome === 'marshal') requested = 'strike';
    else if (outcome === 'player') {
      fallback = loaded.has(actingSheet) ? 'acknowledge' : 'recoil';
      requested = reducedMotion.matches ? 'acknowledge' :
        recoilFrames[Math.max(0, recoilStarts.findLastIndex(start => elapsed >= start))];
    } else if (progress > .93) requested = 'reach';
    else if (progress > .80) requested = 'raise-hand';
    else if (progress > .67) requested = 'draw-back';
    else if (progress > .52) requested = 'alert';
    else if (progress > 0 && !reducedMotion.matches) {
      requested = ['glance-left', 'study', 'glance-right', 'study'][Math.floor(elapsed / 1050) % 4];
    } else requested = 'think';

    const mood = outcome === 'player' ? 'flustered' : progress > .66 && !outcome ? 'pressure' : '';
    if (scene.dataset.mood !== mood) scene.dataset.mood = mood;
    showPose();
    hands.dataset.side = playerReach > .04 ? playerCard < 2 ? 'left' : 'right' : '';
    const offset = playerCard === 1 ? 1 : playerCard === 2 ? -1 : 0;
    hands.style.setProperty('--reach-y', playerReach * -18 + 'svh');
    hands.style.setProperty('--reach-x', offset * playerReach * 9 + 'vw');
  }

  return {pose, recoilDuration: recoilStarts.at(-1)};
}
