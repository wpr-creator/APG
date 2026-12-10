const atlasUrl = 'assets/beat-the-bench/courtroom-anime.webp';
const idleUrl = 'assets/beat-the-bench/marshall-idle.webp';
const reactionUrl = 'assets/beat-the-bench/marshall-reactions.webp';
const laughUrl = 'assets/beat-the-bench/marshall-laugh.webp';
const handsUrl = 'assets/beat-the-bench/player-hands.webp?v=ink-gloves';

export async function createIllustratedCourt(container) {
  const atlas = new Image();
  atlas.src = atlasUrl;
  await atlas.decode();
  const loaded = new Set([atlasUrl]);
  for (const url of [idleUrl, reactionUrl, laughUrl]) {
    const image = new Image();
    image.src = url;
    image.decode().then(() => {
      loaded.add(url);
      if (url === idleUrl && artwork.dataset.pose === 'think' && !motion.matches) showPose('idle');
    }).catch(() => {});
  }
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
  const sheets = {
    idle: idleUrl, ponder: reactionUrl, resolve: reactionUrl, recover: reactionUrl, frustrated: reactionUrl, laugh: laughUrl
  };
  function showPose(requested, fallback = 'think') {
    const pose = loaded.has(sheets[requested] || atlasUrl) ? requested : fallback;
    if (artwork.dataset.pose === pose) return;
    artwork.dataset.pose = pose;
    artwork.style.backgroundImage = 'url("' + (sheets[pose] || atlasUrl) + '")';
  }
  container.replaceChildren(artwork, hands);
  document.body.classList.add('anime-court');

  return {
    setHand() {},
    pose(progress, outcome, _card, playerReach = 0, playerCard = -1) {
      if (motion.matches) {
        showPose('think');
        hands.dataset.side = '';
        return;
      }
      if (outcome === 'marshal-win') showPose('laugh', 'strike');
      else if (outcome === 'marshal-recover') showPose('recover', 'strike');
      else if (outcome === 'marshal') showPose('strike');
      else if (outcome === 'player') {
        if (progress > .57) showPose('recoil');
        else showPose('frustrated', 'recoil');
      } else if (progress > .92) showPose('strike');
      else if (progress > .66) showPose('windup');
      else if (progress > .48) showPose('resolve');
      else if (progress > .23) showPose('ponder');
      else showPose('idle');
      hands.dataset.side = playerReach > .04 ? playerCard < 2 ? 'left' : 'right' : '';
      const offset = playerCard === 1 ? 1 : playerCard === 2 ? -1 : 0;
      hands.style.setProperty('--reach-y', playerReach * -18 + 'svh');
      hands.style.setProperty('--reach-x', offset * playerReach * 9 + 'vw');
    }
  };
}
