// Short synthesized Foley, armed only by a player gesture.
export function createBenchAudio() {
  let context;
  let noise;
  let reactionSource;
  const reactions = new Map();
  // CC0 human recordings, trimmed to fit the on-screen poses.
  // Grunts by takareads: https://freesound.org/people/takareads/sounds/841313/
  // Chuckle by jodybruchon: https://freesound.org/people/jodybruchon/sounds/459455/
  const reactionNames = ['grunt-one', 'grunt-two', 'chuckle'];
  const isAudible = () => context?.state === 'running' && !document.hidden;

  function arm() {
    try {
      if (!context) {
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        context = new AudioEngine();
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * .18), context.sampleRate);
        for (const name of reactionNames) {
          fetch('assets/beat-the-bench/reactions/' + name + '.wav')
            .then(response => {
              if (!response.ok) throw new Error('Reaction recording unavailable');
              return response.arrayBuffer();
            })
            .then(bytes => context.decodeAudioData(bytes))
            .then(buffer => reactions.set(name, buffer))
            .catch(() => { /* The other sounds can still play. */ });
        }
        const samples = noise.getChannelData(0);
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { /* The visual race works without audio. */ }
  }


  function knock(at, gain, from, to, duration) {
    const note = context.createOscillator();
    const envelope = context.createGain();
    note.type = 'sine';
    note.frequency.setValueAtTime(from, at);
    note.frequency.exponentialRampToValueAtTime(to, at + duration);
    envelope.gain.setValueAtTime(gain, at);
    envelope.gain.exponentialRampToValueAtTime(.001, at + duration);
    note.connect(envelope).connect(context.destination);
    note.start(at);
    note.stop(at + duration);
  }

  function paper(at, gain, cutoff, duration) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    envelope.gain.setValueAtTime(gain, at);
    envelope.gain.exponentialRampToValueAtTime(.001, at + duration);
    source.connect(filter).connect(envelope).connect(context.destination);
    source.start(at);
    source.stop(at + duration);
  }

  function play(cue, variation = 0) {
    if (!isAudible()) return;
    const at = context.currentTime;
    if (cue === 'deal') {
      paper(at, .22, 2800, .12);
      paper(at + .065, .12, 1400, .09);
    } else if (cue === 'reveal') {
      paper(at, .26, 1800, .075);
      knock(at, .12, 245, 106, .1);
    } else if (cue === 'slap') {
      paper(at, .32, 950, .13);
      knock(at, .27, 157, 57, .18);
    } else if (cue === 'correct') {
      const pitch = [440, 494, 523][variation];
      knock(at + .065, .075, pitch, pitch, .15);
      knock(at + .15, .10, pitch * 1.5, pitch * 1.5, .24);
      paper(at + .20, .065, 2100, .12);
    } else if (cue === 'grief') {
      paper(at, .046, 570, .26);
      knock(at, .045, 142, 88, .29);
    } else if (cue === 'marshal-slap') {
      paper(at, .30, 1600, .10);
      paper(at, .21, 650, .09);
      knock(at, .29, 120, 38, .22);
      knock(at + .063, .11, 79, 32, .15);
    } else if (cue === 'miss') {
      paper(at, .34, 1700, .10);
      knock(at, .20, 115, 49, .12);
      knock(at + .12, .15, 78, 32, .19);
    } else if (cue === 'pulse' || cue === 'pulse-urgent') {
      const urgent = cue === 'pulse-urgent';
      knock(at, urgent ? .075 : .044, urgent ? 65.4 : 55, urgent ? 65.4 : 55, .27);
      if (urgent) knock(at + .075, .028, 82.4, 82.4, .18);
    }
  }

  function stopReaction() {
    reactionSource?.stop();
    reactionSource = undefined;
  }

  function react(name, level = name === 'chuckle' ? .25 : .21) {
    const buffer = reactions.get(name);
    if (!isAudible() || !buffer) return;
    stopReaction();
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = buffer;
    volume.gain.value = level;
    source.connect(volume).connect(context.destination);
    reactionSource = source;
    source.addEventListener('ended', () => {
      if (reactionSource === source) reactionSource = undefined;
    });
    source.start();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopReaction();
  });

  return {arm, play, react};
}
