// Short synthesized Foley, armed only by a player gesture.
export function createBenchAudio(control) {
  const key = 'apg-bench-muted';
  let muted = false;
  let context;
  let noise;
  let activeVoice;
  const voices = new Map();
  const voiceNames = ['think', 'ready', 'strike', 'recoil', 'confound', 'laugh'];
  const isAudible = () => !muted && context?.state === 'running' && !document.hidden;

  function stopVoice() {
    if (!activeVoice) return;
    activeVoice.stop();
    activeVoice = null;
  }
  try { muted = localStorage.getItem(key) === '1'; } catch {}

  function sync() {
    control.textContent = muted ? 'Sound off' : 'Sound on';
    control.setAttribute('aria-pressed', String(!muted));
  }

  function arm() {
    if (muted) return;
    try {
      if (!context) {
        const AudioEngine = window.AudioContext || window.webkitAudioContext;
        context = new AudioEngine();
        noise = context.createBuffer(1, Math.ceil(context.sampleRate * .18), context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
        for (const cue of voiceNames) {
          fetch('assets/beat-the-bench/voice/' + cue + '.wav')
            .then(response => {
              if (!response.ok) throw new Error('Voice clip unavailable');
              return response.arrayBuffer();
            })
            .then(bytes => context.decodeAudioData(bytes))
            .then(buffer => voices.set(cue, buffer))
            .catch(() => { /* Other cues remain available. */ });
        }
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    } catch { /* The visual race works without audio. */ }
  }

  control.addEventListener('click', () => {
    muted = !muted;
    if (muted) stopVoice();
    try { localStorage.setItem(key, muted ? '1' : '0'); } catch {}
    sync();
    arm();
  });
  sync();
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopVoice(); });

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

  function play(cue) {
    if (!isAudible()) return;
    const at = context.currentTime;
    if (cue === 'deal') {
      stopVoice();

      paper(at, .22, 2800, .12);
      paper(at + .065, .12, 1400, .09);
    } else if (cue === 'reveal') {
      paper(at, .26, 1800, .075);
      knock(at, .12, 245, 106, .1);
    } else if (cue === 'slap') {
      paper(at, .32, 950, .13);
      knock(at, .27, 157, 57, .18);
    } else if (cue === 'gavel') {
      paper(at, .21, 650, .09);
      knock(at, .29, 120, 38, .22);
      knock(at + .063, .11, 79, 32, .15);
    } else if (cue === 'miss') {
      paper(at, .19, 1120, .11);
      knock(at, .14, 97, 49, .12);
    } else if (cue === 'pulse') {
      knock(at, .085, 93, 41, .15);
      knock(at + .095, .055, 72, 36, .12);
    }
  }

  function voice(cue) {
    const clip = voices.get(cue);
    if (!isAudible() || !clip) return;
    stopVoice();
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = clip;
    gain.gain.value = .62;
    source.connect(gain).connect(context.destination);
    activeVoice = source;
    source.addEventListener('ended', () => { if (activeVoice === source) activeVoice = null; });
    source.start();
  }

  return {arm, play, voice};
}
