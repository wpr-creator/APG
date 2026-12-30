  async function loadConfig() {
    try {
      siteContent = structuredClone(await window.loadCourseSettings());
      const local = localStorage.getItem(CONTENT_STORAGE_KEY);
      if (local) {
        const preview = JSON.parse(local);
        const previewAssignmentUrls = { ...(preview.assignmentUrls || {}) };
        siteContent = {
          ...siteContent,
          ...preview,
          assignmentUnlocks: { ...(siteContent.assignmentUnlocks || {}), ...(preview.assignmentUnlocks || {}) },
          assignmentUrls: { ...(siteContent.assignmentUrls || {}), ...previewAssignmentUrls },
          unitUnlocks: { ...(siteContent.unitUnlocks || {}), ...(preview.unitUnlocks || {}) }
        };
      }
      siteContent.assignmentUnlocks = siteContent.assignmentUnlocks || {};
      siteContent.assignmentUrls = siteContent.assignmentUrls || {};
      siteContent.assignmentUnlockAt = siteContent.assignmentUnlockAt || {};
      siteContent.unitUnlocks = siteContent.unitUnlocks || {};
      if (data.units.some(unit => unit.id === siteContent.currentUnit)) currentUnitId = siteContent.currentUnit;
    } catch (error) {
      console.warn("Using default course content.", error);
    }
    const requestedGlossaryUnit = new URLSearchParams(window.location.search).get("unit");
    if (/^[1-5]$/.test(requestedGlossaryUnit || "")) glossaryFilter = `gov-${requestedGlossaryUnit}`;
    renderExitTicket();
    scheduleAssignmentRefresh();
    renderUnits();
    // Rebuild settings-dependent views after a teacher preview changes.
    for (const key of ["words", "foundations"]) initialized.delete(key);
    route();
    openLinkedGlossaryEntry();
  }

  function addAdminUpcoming(item = {}) {
    const row = document.createElement("div");
    row.className = "admin-upcoming-row";
    const title = document.createElement("input");
    title.placeholder = "ASSIGNMENT TITLE";
    title.value = item.title || "";
    title.dataset.field = "title";
    const date = document.createElement("input");
    date.placeholder = "DATE";
    date.value = item.date || "";
    date.dataset.field = "date";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove assignment");
    remove.addEventListener("click", () => row.remove());
    row.append(title, date, remove);
    document.getElementById("admin-upcoming").appendChild(row);
  }

  function openAdmin() {
    document.getElementById("admin-current-unit").replaceChildren();
    data.units.forEach(unit => {
      const option = document.createElement("option");
      option.value = unit.id;
      option.textContent = `${unit.number.toUpperCase()} · ${unit.title.toUpperCase()}`;
      option.selected = unit.id === currentUnitId;
      document.getElementById("admin-current-unit").appendChild(option);
    });
    document.getElementById("admin-current-unit").onchange = event => {
      document.querySelectorAll("[data-unit-unlock]").forEach(checkbox => {
        const isCurrent = checkbox.dataset.unitUnlock === event.target.value;
        checkbox.disabled = isCurrent;
        if (isCurrent) checkbox.checked = true;
        const label = checkbox.nextElementSibling;
        const unit = data.units.find(item => item.id === checkbox.dataset.unitUnlock);
        label.textContent = `${unit.number.toUpperCase()} · ${unit.title.toUpperCase()}${isCurrent ? " · CURRENT" : ""}`;
      });
    };
    document.getElementById("admin-exit-question").value = siteContent.exitQuestion || "";
    document.getElementById("admin-classroom-link").value = siteContent.classroomUrl || "";
    document.getElementById("admin-agenda-title").value = siteContent.agendaTitle || "AGENDA";
    document.getElementById("admin-agenda-text").value = siteContent.agendaText || "";
    const unitUnlockContainer = document.getElementById("admin-unit-unlocks");
    unitUnlockContainer.replaceChildren();
    data.units.forEach(unit => {
      const row = document.createElement("label");
      row.className = "admin-unlock-row admin-unit-unlock-row";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.dataset.unitUnlock = unit.id;
      checkbox.checked = unit.id === currentUnitId || Boolean(siteContent.unitUnlocks?.[unit.id]);
      checkbox.disabled = unit.id === currentUnitId;
      const labelText = document.createElement("span");
      labelText.textContent = `${unit.number.toUpperCase()} · ${unit.title.toUpperCase()}${unit.id === currentUnitId ? " · CURRENT" : ""}`;
      row.append(checkbox, labelText);
      unitUnlockContainer.appendChild(row);
    });
    document.getElementById("admin-upcoming").replaceChildren();
    (siteContent.upcoming || []).forEach(addAdminUpcoming);
    const assignmentUnlockContainer = document.getElementById("admin-assignment-unlocks");
    assignmentUnlockContainer.replaceChildren();
    data.units.flatMap(unit => unit.resources || []).forEach(resource => {
      const row = document.createElement("div");
      row.className = "admin-unlock-row admin-assignment-unlock-row";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.dataset.assignmentUnlock = resource.id;
      const currentUrl = siteContent.assignmentUrls?.[resource.id] ?? resource.url;
      checkbox.checked = Boolean(currentUrl && assignmentIsUnlocked(resource.id));
      const labelText = document.createElement("span");
      labelText.textContent = resource.title;
      const urlInput = document.createElement("input");
      urlInput.type = "text";
      urlInput.inputMode = "url";
      urlInput.placeholder = "PASTE A LINK OR USE #PAGE-NAME";
      urlInput.value = currentUrl || "";
      urlInput.dataset.assignmentUrl = resource.id;
      checkbox.disabled = !currentUrl;
      urlInput.addEventListener("input", () => {
        checkbox.disabled = !urlInput.value.trim();
        if (checkbox.disabled) checkbox.checked = false;
      });
      row.append(checkbox, labelText, urlInput);
      assignmentUnlockContainer.appendChild(row);
    });
    adminOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("admin-close").focus();
  }

  function closeAdmin() {
    adminOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  function buildAdminContent() {
    const upcoming = Array.from(document.querySelectorAll(".admin-upcoming-row")).map(row => ({
      title: row.querySelector('[data-field="title"]').value.trim().toUpperCase(),
      date: row.querySelector('[data-field="date"]').value.trim().toUpperCase()
    })).filter(item => item.title);
    const assignmentUnlocks = {};
    document.querySelectorAll("[data-assignment-unlock]").forEach(checkbox => {
      assignmentUnlocks[checkbox.dataset.assignmentUnlock] = checkbox.checked && !checkbox.disabled;
    });
    const assignmentUrls = {};
    document.querySelectorAll("[data-assignment-url]").forEach(input => {
      assignmentUrls[input.dataset.assignmentUrl] = input.value.trim();
    });
    const unitUnlocks = {};
    document.querySelectorAll("[data-unit-unlock]").forEach(checkbox => {
      unitUnlocks[checkbox.dataset.unitUnlock] = checkbox.checked || checkbox.dataset.unitUnlock === document.getElementById("admin-current-unit").value;
    });
    return {
      currentUnit: document.getElementById("admin-current-unit").value,
      currentLesson: siteContent.currentLesson || "",
      unitUnlocks,
      exitQuestion: document.getElementById("admin-exit-question").value.trim(),
      upcoming,
      classroomUrl: document.getElementById("admin-classroom-link").value.trim(),
      agendaTitle: document.getElementById("admin-agenda-title").value.trim().toUpperCase() || "AGENDA",
      agendaText: document.getElementById("admin-agenda-text").value.trim(),
      assignmentUnlocks,
      assignmentUrls,
      assignmentUnlockAt: { ...(siteContent.assignmentUnlockAt || {}) },
    };
  }
