(() => {
  const start = Date.parse('2026-11-04');
  const target = Date.parse('2027-01-03');
  const day = 86400000;

  function updateCongressCountdown() {
    // Use the school's calendar day, including across daylight-saving changes.
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date()).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
    const today = Date.parse(`${parts.year}-${parts.month}-${parts.day}`);
    const days = (target - today) / day;
    const remaining = `${days} ${days === 1 ? 'day' : 'days'}`;
    const message = days > 0
      ? `${remaining} until the 120th Congress begins`
      : days === 0 ? 'The 120th Congress begins today' : 'The 120th Congress has begun';
    document.getElementById('election-countdown').textContent = message;
    const progress = document.getElementById('election-progress');
    progress.value = Math.max(0, Math.min(100, (today - start) / (target - start) * 100));
    progress.setAttribute('aria-valuetext', days > 0 ? `${remaining} remaining` : message);
  }

  updateCongressCountdown();
  setInterval(updateCongressCountdown, 60000);
})();
(async () => {
  'use strict';
  try {
    const response = await fetch('site-content.json', {cache:'no-cache'});
    if (!response.ok) return;
    const settings = await response.json();
    const unit = window.COURSE_DATA.units.find(item => item.id === settings.currentUnit);
    if (unit) {
      const syn = settings.currentLesson === "SYN" && unit.synthesis;
      const lesson = syn ? ["SYN",syn.title] : unit.lessonTitles?.find(([number]) => number === settings.currentLesson);
      const card = document.getElementById('current-unit');
      const unitUrl = /^gov-[12]$/.test(unit.id) ? 'unit' + unit.id.at(-1) + '.html' : 'units.html';
      const lessonUrl = syn ? syn.route : lesson && /^[12]\.[1-6]$/.test(lesson[0]) ? 'lesson-' + lesson[0].replace('.', '-') + '.html' : null;
      document.getElementById('current-label').textContent = lessonUrl ? (syn || lesson[0].endsWith('.6')) ? unit.number + ' Synthesis' : 'CURRENT LESSON · ' + lesson[0] : 'CURRENT UNIT';
      document.getElementById('current-title').textContent = lessonUrl ? lesson[1] : unit.title;
      const focus = document.getElementById('current-focus');
      if (focus && focus.dataset.lesson !== lesson?.[0]) focus.hidden = true;
      card.href = lessonUrl || unitUrl;
      card.querySelector('.current-action').firstChild.nodeValue = lessonUrl ? (syn || lesson[0].endsWith('.6')) ? 'Open ' + unit.number + ' Synthesis' : 'Open lesson' : 'Open unit';
      const artwork = card.querySelector('.current-unit-art');
      if (artwork) artwork.src = 'assets/unit-art/unit-' + unit.id.at(-1) + '.svg';
    }
    if (settings.classroomUrl) {
      const classroom = new URL(settings.classroomUrl);
      if (classroom.protocol === 'https:') document.getElementById('classroom-link').href = classroom.href;
    }
    const focus = document.getElementById('current-focus');
    if (focus?.hidden && settings.currentLesson) {
      const response = await fetch('lesson-essential-questions.json?v=lesson-preview');
      if (!response.ok) return;
      const {question} = (await response.json())[settings.currentLesson] || {};
      if (question) {
        document.getElementById('current-question').textContent = question;
        focus.dataset.lesson = settings.currentLesson;
        focus.hidden = false;
      }
    }
  } catch (_) { /* Keep the course-unit link and default Classroom URL available. */ }
})();
