const artworkPath = 'assets/beat-the-bench/';
const sheets = {
  idle: 'marshall-idle.webp',
  ponder: 'marshall-reactions.webp',
  resolve: 'marshall-reactions.webp',
  recover: 'marshall-reactions.webp',
  frustrated: 'marshall-reactions.webp',
  laugh: 'marshall-laugh.webp'
};

export function createIllustratedCourt(scene) {
  const camera = scene.querySelector('.anime-camera');
  const hands = scene.querySelector('.anime-hands');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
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
    incoming.hidden = false;
    current = 1 - current;
    if (!motion.matches) {
      const impact = pose === 'strike' || pose === 'recoil';
      fade = incoming.animate([{opacity: 0}, {opacity: 1}], {
        duration: impact ? 95 : 210, easing: 'ease-out'
      });
    }
  }

  for (const sheet of new Set(Object.values(sheets))) {
    const image = new Image();
    image.src = artworkPath + sheet;
    image.decode().then(() => {
      loaded.add(sheet);
      showPose();
    }).catch(() => {});
  }

  function pose(progress, outcome, playerReach = 0, playerCard = -1) {
    fallback = 'think';
    if (motion.matches) {
      requested = 'think';
      hands.dataset.side = '';
      showPose();
      return;
    }

    if (outcome === 'marshal-win' || outcome === 'marshal-recover') {
      requested = outcome === 'marshal-win' ? 'laugh' : 'recover';
      fallback = 'strike';
    } else if (outcome === 'marshal') requested = 'strike';
    else if (outcome === 'player') {
      requested = progress > .57 ? 'recoil' : 'frustrated';
      fallback = 'recoil';
    } else if (progress > .92) requested = 'strike';
    else if (progress > .66) requested = 'windup';
    else if (progress > .48) requested = 'resolve';
    else if (progress > .23) requested = 'ponder';
    else requested = progress > 0 ? 'idle' : 'think';

    const scale = outcome === 'marshal' ? 1.065 : 1 + progress * .035;
    camera.style.setProperty('--camera-scale', scale.toFixed(3));
    showPose();
    hands.dataset.side = playerReach > .04 ? playerCard < 2 ? 'left' : 'right' : '';
    const offset = playerCard === 1 ? 1 : playerCard === 2 ? -1 : 0;
    hands.style.setProperty('--reach-y', playerReach * -18 + 'svh');
    hands.style.setProperty('--reach-x', offset * playerReach * 9 + 'vw');
  }

  motion.addEventListener('change', () => {
    fade?.cancel();
    camera.style.removeProperty('--camera-scale');
    pose(0);
  });
  return {pose};
}
