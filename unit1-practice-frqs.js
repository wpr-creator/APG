(() => {
  const key = 'apg-unit1-rubric-scores-v2';
  const sections = [...document.querySelectorAll('.rubric')];
  let saved = [];
  try {
    // Read existing checks without overwriting earlier written drafts.
    saved = JSON.parse(localStorage.getItem(key) || localStorage.getItem('apg-unit1-practice-frqs-v1') || '[]');
  } catch {}
  const controls = sections.map((section,i) => {
    const boxes = [...section.querySelectorAll('input[type=checkbox]')];
    boxes.forEach((box,j) => box.checked = !!saved?.[i]?.checks?.[j]);
    const levels = [...section.querySelectorAll('input[type=radio]')];
    const level = levels.find(input => input.value === saved?.[i]?.evidence);
    if (level) level.checked = true;
    return {section,boxes,levels};
  });
  function requirePoint(box, allowed) {
    box.disabled = !allowed;
    if (!allowed) box.checked = false;
  }
  function update(save) {
    let total = 0;
    const records = controls.map(({section,boxes,levels}) => {
      const thesis = boxes[0].checked;
      if (section.id === 'amendments') requirePoint(boxes[1],thesis);
      if (section.id === 'education') requirePoint(boxes[2],thesis);
      if (levels.length) {
        if (!thesis && levels[3].checked) levels[2].checked = true;
        levels[3].disabled = !thesis;
        requirePoint(boxes[1], !levels[0].checked);
      }
      const evidence = levels.find(input => input.checked)?.value || '0';
      const checks = boxes.map(box => box.checked);
      const points = Math.min(Number(section.dataset.cap), checks.filter(Boolean).length + Number(evidence));
      section.querySelector('output').textContent = points + ' / ' + section.dataset.cap + ' points';
      total += points;
      return {checks,evidence};
    });
    document.querySelector('#total-score').textContent = 'Total · ' + total + ' / 10';
    if (save) {
      try { localStorage.setItem(key,JSON.stringify(records)); }
      catch { document.querySelector('#save-status').textContent = 'This browser could not save your scores.'; }
    }
  }
  sections.forEach(section => section.addEventListener('change', () => update(true)));
  update(false);
})();
