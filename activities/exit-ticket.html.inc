    <section class="view exit-ticket-view" id="exit-ticket" data-view="exit-ticket" hidden>
      <header class="exit-page-header">
        <div><p class="eyebrow">END OF CLASS</p><h1>Exit ticket</h1></div>
        <span class="exit-page-number" aria-hidden="true">✎</span>
      </header>
      <article class="dashboard-card exit-card">
        <section class="exit-prompt-panel" aria-labelledby="exit-question-title"><h2 id="exit-question-title">Your question</h2><div class="exit-question" id="exit-question">NO EXIT TICKET TODAY.</div></section>
        <form id="exit-ticket-form" class="exit-form" hidden>
          <div class="exit-form-heading"><h2>Your response</h2></div>
          <div class="exit-identity">
            <label for="exit-period" class="course-choice-label">Period<select id="exit-period" class="course-choice" required><option value="">Choose your period</option></select></label>
            <label for="exit-student" class="course-choice-label">Name<select id="exit-student" class="course-choice" required disabled><option value="">Choose a period first</option></select></label>
          </div>
          <label for="exit-response">Your response</label>
          <textarea id="exit-response" rows="5" placeholder="Write your response here…" required minlength="5"></textarea>
          <button class="exit-submit" type="submit" disabled>SUBMIT EXIT TICKET <span aria-hidden="true">→</span></button>
        </form>
        <figure class="exit-ticket-success" id="exit-ticket-success" hidden>
          <img loading="lazy" decoding="async" src="assets/exit-ticket-submitted.png" alt="Ticket submitted" width="1000" height="500">
        </figure>
        <p class="system-note" id="exit-status" role="status"></p>
      </article>
    </section>
