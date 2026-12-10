const atlasUrl = 'assets/beat-the-bench/courtroom-anime.webp';
const handsUrl = 'assets/beat-the-bench/player-hands.webp?v=ink-gloves';

export async function createIllustratedCourt(container) {
  const atlas = new Image();
  atlas.src = atlasUrl;
  await atlas.decode();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const artwork = document.createElement('div');
  artwork.className = 'anime-artwork';
  artwork.style.setProperty('--atlas-ratio', atlas.naturalWidth / atlas.naturalHeight);
  artwork.style.backgroundImage = 'url("' + atlasUrl + '")';
  artwork.dataset.pose = 'think';
  const hands = document.createElement('div');
  hands.className = 'anime-hands';
  for (const side of ['left', 'right']) {
    const arm = document.createElement('span');
    arm.className = 'anime-arm anime-arm-' + side;
    arm.style.backgroundImage = 'url("' + handsUrl + '")';
    hands.append(arm);
  }
  container.replaceChildren(artwork, hands);
  document.body.classList.add('anime-court');

  return {
    setHand() {},
    pose(progress, outcome, _card, playerReach = 0, playerCard = -1) {
      if (motion.matches) {
        artwork.dataset.pose = 'think';
        hands.dataset.side = '';
        return;
      }
      artwork.dataset.pose = outcome === 'marshal' ? 'strike'
        : outcome === 'player' && progress < .4 ? 'recoil'
        : progress > .91 ? 'strike'
        : progress > .54 ? 'windup' : 'think';
      hands.dataset.side = playerReach > .04 ? playerCard < 2 ? 'left' : 'right' : '';
      const offset = playerCard === 1 ? 1 : playerCard === 2 ? -1 : 0;
      hands.style.setProperty('--reach-y', playerReach * -18 + 'svh');
      hands.style.setProperty('--reach-x', offset * playerReach * 9 + 'vw');
    }
  };
}
