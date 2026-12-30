  function renderExitTicket() {
    const question = (siteContent.exitQuestion || "").trim();
    const form = document.getElementById("exit-ticket-form");
    const periodSelect = document.getElementById("exit-period");
    const status = document.getElementById("exit-status");
    document.getElementById("exit-ticket-success").hidden = true;
    document.getElementById("exit-question").innerHTML = question ? formatExitQuestion(question) : "NO EXIT TICKET TODAY.";
    form.hidden = !question;
    form.closest(".exit-card").classList.toggle("is-empty", !question);
    const shortcut = document.querySelector('[data-view-link="exit-ticket"]');
    if (shortcut) {
      shortcut.hidden = !question;
      if (question) shortcut.href = "#exit-ticket";
      else shortcut.removeAttribute("href");
    }
    status.textContent = question ? "Choose your class period and name. Your response will be sent to Mr. Rogers." : "";
    if (!question) return;
    if (!exitRoster.length) status.textContent = "Use Student check-in to submit your exit ticket.";
    const selected = periodSelect.value;
    periodSelect.replaceChildren(new Option("Choose your period", ""));
    exitRoster.forEach(period => periodSelect.add(new Option(period.label, period.id)));
    if (exitRoster.some(period => period.id === selected)) periodSelect.value = selected;
    populateExitStudents();
  }

  function formatExitQuestion(value) {
    const escapeAndFormat = text => String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
    const blocks = String(value).trim().split(/\n\s*\n/);
    return blocks.map((block, index) => {
      const lines = block.split("\n").map(line => line.trim()).filter(Boolean);
      const iconMatch = lines[0]?.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
      const icon = iconMatch?.[1] || (index === 0 ? "✎" : "⚖️");
      const question = (lines[0] || "").replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, "");
      const supporting = lines.slice(1).map(line => {
        const type = /^\*\*OR\*\*$/i.test(line) ? "exit-or" : /^\p{Extended_Pictographic}/u.test(line) ? "exit-side" : "exit-direction";
        return `<p class="exit-support ${type}">${escapeAndFormat(line)}</p>`;
      }).join("");
      const label = blocks.length === 1 ? "EXIT TICKET" : `QUESTION ${index + 1}`;
      return `<section class="exit-prompt"><div class="exit-prompt-marker"><span aria-hidden="true">${icon}</span><b>${label}</b></div><div class="exit-prompt-copy"><p>${escapeAndFormat(question)}</p>${supporting}</div></section>`;
    }).join("");
  }

  function populateExitStudents() {
    const periodId = document.getElementById("exit-period").value;
    const studentSelect = document.getElementById("exit-student");
    const period = exitRoster.find(item => item.id === periodId);
    studentSelect.replaceChildren(new Option(period ? "Choose your name" : "Choose a period first", ""));
    (period?.students || []).forEach(name => studentSelect.add(new Option(name, name)));
    studentSelect.disabled = !period;
    validateExitTicket();
  }

  function validateExitTicket() {
    const ready = Boolean(
      document.getElementById("exit-period").value &&
      document.getElementById("exit-student").value &&
      document.getElementById("exit-response").value.trim().length >= 5
    );
    document.querySelector(".exit-submit").disabled = !ready;
  }

  async function loadExitRoster() {
    try {
      exitRoster = await (await import("./course-roster.js?v=self-r272090780616")).fetchCourseRoster();
    } catch (error) {
      console.warn("Exit-ticket roster could not be loaded.", error);
      document.getElementById("exit-status").textContent = "THE EXIT TICKET IS TEMPORARILY UNAVAILABLE. SEE MR. ROGERS.";
    }
    renderExitTicket();
  }

  async function submitExitTicket(event) {
    event.preventDefault();
    const button = document.querySelector(".exit-submit");
    const status = document.getElementById("exit-status");
    const payload = {
      date: new Date().toLocaleDateString("en-US"),
      period: document.getElementById("exit-period").value,
      name: document.getElementById("exit-student").value,
      question: (siteContent.exitQuestion || "").trim(),
      response: document.getElementById("exit-response").value.trim()
    };
    if (!payload.period || !payload.name || payload.response.length < 5 || !payload.question) return;
    const fingerprint = JSON.stringify(payload);
    if (!pendingExitSubmission || pendingExitSubmission.fingerprint !== fingerprint) {
      pendingExitSubmission = {
        fingerprint,
        submissionId: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
      };
    }
    payload.submissionId = pendingExitSubmission.submissionId;
    button.disabled = true;
    button.textContent = "SUBMITTING…";
    document.getElementById("exit-ticket-success").hidden = true;
    status.textContent = "Sending your response…";
    try {
      const body = JSON.stringify(payload);
      let accepted = false;
      if (typeof navigator.sendBeacon === "function") {
        accepted = navigator.sendBeacon(
          EXIT_TICKET_URL,
          new Blob([body], { type: "text/plain;charset=utf-8" })
        );
      } else {
        await fetch(EXIT_TICKET_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body
        });
        accepted = true;
      }
      if (!accepted) throw new Error("Submission was not accepted for delivery");
      document.getElementById("exit-ticket-form").hidden = true;
      document.getElementById("exit-ticket-success").hidden = false;
      pendingExitSubmission = null;
      status.textContent = `SUBMITTED TO MR. ROGERS FOR ${payload.name.toUpperCase()}.`;
    } catch (error) {
      button.disabled = false;
      button.textContent = "SUBMIT EXIT TICKET";
      status.textContent = "THE TICKET COULD NOT BE SENT. YOUR RESPONSE IS STILL HERE. CHECK YOUR CONNECTION, THEN TRY AGAIN.";
    }
  }
