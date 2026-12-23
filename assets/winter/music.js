// Snow on the Mall • original 8-bar music-box waltz, MIDI pitches, six eighths per bar.
(() => {
  const bars = [
    [50,57,66, 78,81,85,86,0,81], [47,54,62, 83,0,81,78,0,74],
    [43,50,59, 76,79,83,86,0,83], [45,52,61, 81,0,76,73,0,0],
    [50,57,66, 78,81,85,86,90,88], [47,54,62, 86,0,81,83,0,78],
    [43,50,59, 79,83,86,81,76,73], [50,57,66, 74,0,81,86,0,0]
  ];
  const dialog = document.getElementById('gift');
  const button = document.getElementById('music');
  const step = 0.36;
  let context, end;
  function stop() {
    clearTimeout(end);
    context?.close();
    context = null;
    button.textContent = '♫ Play music';
    button.setAttribute('aria-pressed', 'false');
  }
  function tone(pitch, start, level, decay) {
    const bell = context.createOscillator();
    const envelope = context.createGain();
    bell.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + .012);
    envelope.gain.exponentialRampToValueAtTime(.00001, start + decay);
    bell.connect(envelope).connect(context.destination);
    bell.start(start);
    bell.stop(start + decay);
  }
  button.onclick = async () => {
    if (context) return stop();
    try {
      const player = context = new AudioContext();
      await player.resume();
      if (player !== context) return;
      const first = player.currentTime + .05;
      bars.forEach((bar, i) => {
        const beat = first + i * 6 * step;
        bar.slice(0,3).forEach((note,j) => tone(note,beat+j*step*2,.045,1.9));
        bar.slice(3).forEach((note,j) => {
          if (!note) return;
          const when = beat + j * step;
          tone(note,when,j === 0 ? .072 : .056,1.65);
          tone(note+12,when,.013,.7);
          tone(note+28,when,.004,.25);
        });
      });
      button.textContent = 'Stop music';
      button.setAttribute('aria-pressed','true');
      end = setTimeout(stop, (bars.length * 6 * step + 1.3)*1000);
    } catch {
      stop();
      button.textContent = 'Audio unavailable';
      button.disabled = true;
    }
  };
  dialog.onclose = () => {
    stop();
    if (parent === window) location.replace('../../index.html');
    else parent.postMessage({type:'apg-collectible-close',item:'winter-on-the-mall'},window.origin);
  };
  document.getElementById('close').onclick = document.getElementById('done').onclick = () => dialog.close();
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  dialog.showModal();
  if (parent !== window) parent.postMessage({type:'winter-open'},window.origin);
})();
