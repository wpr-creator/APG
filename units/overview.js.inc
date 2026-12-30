  function unitState(unit) {
    if (unit.id === currentUnitId) return "current";
    if (Object.prototype.hasOwnProperty.call(siteContent.unitUnlocks || {}, unit.id)) {
      return siteContent.unitUnlocks[unit.id] ? "open" : "locked";
    }
    const currentIndex = data.units.findIndex(item => item.id === currentUnitId);
    const unitIndex = data.units.findIndex(item => item.id === unit.id);
    if (unitIndex < currentIndex) return "open";
    return "locked";
  }

  function renderUnits() {
    unitGrid.replaceChildren();
    const displayUnits = [...data.units].sort((a, b) => (a.id === "gov-0") - (b.id === "gov-0"));
    displayUnits.forEach(unit => {
      const state = unitState(unit);
      const isClosedUnit = unit.id === "gov-0" && state === "locked";
      const card = document.createElement("article");
      card.className = "unit-card " + state;
      const top = document.createElement("div");
      top.className = "unit-top";
      top.innerHTML = `<span class="unit-index">${unit.number}</span><span class="unit-state">${isClosedUnit ? "◇ CLOSED" : state === "locked" ? "◇ LOCKED" : state === "current" ? "✓ OPEN · CURRENT" : "✓ OPEN"}</span>`;
      const title = document.createElement("h2");
      title.textContent = unit.title.toUpperCase();
      const question = document.createElement("p");
      question.textContent = unit.question;
      const standards = document.createElement("p");
      standards.className = "standards";
      standards.textContent = `${unit.timing ? `${unit.timing.toUpperCase()} · ` : ""}${unit.standards}`;
      const button = document.createElement("button");
      button.type = "button";
      button.disabled = state === "locked";
      button.textContent = isClosedUnit ? "UNIT CLOSED" : state === "locked" ? "NOT OPEN YET" : "OPEN UNIT →";
      if (!button.disabled) button.addEventListener("click", () => { location.hash = unit.id; });
      card.append(top, title, question, standards, button);
      unitGrid.appendChild(card);
    });
  }


  function renderUnitDetail(id) {
    const unit = data.units.find(item => item.id === id);
    if (!unit || unitState(unit) === "locked") { location.hash = "units"; return; }
    const container = document.getElementById("unit-detail-content");
    container.replaceChildren();
    const header = document.createElement("header");
    header.className = "unit-detail-header";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = `${unit.number}${unit.timing ? ` · ${unit.timing.toUpperCase()}` : ""}`;
    const title = document.createElement("h1");
    title.textContent = unit.title.toUpperCase();
    const question = document.createElement("p");
    question.textContent = unit.question;
    header.append(eyebrow, title, question);

    if (id === "gov-2") {
      const unitResources = document.createElement("details");
      unitResources.className = "unit-resource-group unit-lesson-group unit-quick-resources";
      unitResources.id = "unit2-resources";
      const resourceSummary = document.createElement("summary");
      resourceSummary.className = "unit-resource-summary";
      const resourceTitle = document.createElement("h2");
      resourceTitle.textContent = "UNIT RESOURCES";
      const resourceCount = document.createElement("span");
      resourceCount.className = "unit-resource-count";
      resourceCount.textContent = "2 RESOURCES";
      resourceSummary.append(resourceTitle, resourceCount);

      const resourceRow = document.createElement("section");
      resourceRow.className = "unit-resource-row";
      const resourceGrid = document.createElement("div");
      resourceGrid.className = "unit-resource-grid";
      [
        { title: "UNIT 2 GLOSSARY", note: "TERMS BY BRANCH", url: "index.html?unit=2#words" },
        { title: "UNIT 2 SLIDESHOWS", note: "ALL LESSON SLIDES", url: "https://slides.com/westonrogers/decks/apg-u2", external: true }
      ].forEach(resource => {
        const link = document.createElement("a");
        link.className = "unit-resource";
        link.href = resource.url;
        if (resource.external) {
          link.target = "_blank";
          link.rel = "noopener";
        }
        const title = document.createElement("strong");
        title.textContent = resource.title;
        const note = document.createElement("span");
        note.textContent = resource.note;
        link.append(title, note);
        resourceGrid.appendChild(link);
      });
      resourceRow.appendChild(resourceGrid);
      unitResources.append(resourceSummary, resourceRow);

      const pathHeading = document.createElement("div");
      pathHeading.className = "unit-path-heading";
      const pathTitle = document.createElement("h2");
      pathTitle.textContent = "LESSON PATH";
      const pathDescription = document.createElement("p");
      pathDescription.textContent = "Open a lesson to find its notes, slides, readings, and practice.";
      pathHeading.append(pathTitle, pathDescription);

      const lessonList = document.createElement("ol");
      lessonList.className = "unit-lessons lesson-list unit-lesson-list";
      lessonList.setAttribute("aria-label", "Unit 2 lesson path");
      (unit.lessonTitles || []).forEach(([number, lessonTitle]) => {
        const lessonResources = unit.lessonResources?.[number] || [];
        const item = document.createElement("li");
        const group = document.createElement("details");
        group.className = "unit-resource-group unit-lesson-group";
        group.id = number === "2.1" ? "unit2-concept-practice" : `lesson-${number}`;
        group.open = id === "gov-2" && number === "2.2";
        group.tabIndex = -1;
        const summary = document.createElement("summary");
        summary.className = "unit-resource-summary";
        const heading = document.createElement("h2");
        heading.textContent = `${/^[12]\.6$/.test(number) ? "Unit " + number[0] + " Synthesis" : number} — ${lessonTitle}`;
        const count = document.createElement("span");
        count.className = "unit-resource-count";
        count.textContent = `${lessonResources.length} ${lessonResources.length === 1 ? "RESOURCE" : "RESOURCES"}`;
        summary.append(heading, count);
        group.appendChild(summary);
        if (lessonResources.length) {
          const resourceGroups = new Map();
          lessonResources.forEach(resource => {
            const groupTitle = resource.group || "Guided Notes & Practice";
            if (!resourceGroups.has(groupTitle)) resourceGroups.set(groupTitle, []);
            resourceGroups.get(groupTitle).push(resource);
          });
          resourceGroups.forEach((resources, groupTitle) => {
            const resourceRow = document.createElement("section");
            resourceRow.className = "unit-resource-row unit-resource-row-guided-notes";
            const rowTitle = document.createElement("h3");
            rowTitle.textContent = groupTitle.toUpperCase();
            const resourceGrid = document.createElement("div");
            resourceGrid.className = "unit-resource-grid";
            resources.forEach(resource => {
              const isConceptPractice = resource.id === "u2-21-22-concept-practice" || resource.category === "concept-practice";
              const resourceUrl = siteContent.assignmentUrls?.[resource.id] ?? resource.url;
              const unlocked = !isConceptPractice || Boolean(resourceUrl && assignmentIsUnlocked(resource.id));
              const card = document.createElement(unlocked ? "a" : "div");
              card.className = "unit-resource unit-resource-guided-notes";
              if (unlocked) {
                card.href = resourceUrl;
                const destination = new URL(resourceUrl, location.href);
                const internal = destination.origin === location.origin && destination.pathname.startsWith(new URL("./", location.href).pathname);
                if (!internal) {
                  card.target = "_blank";
                  card.rel = "noopener";
                }
                if (internal) {
                  card.addEventListener("click", () => {
                    try { sessionStorage.setItem("apg-return-lesson", JSON.stringify({ unit: id, lesson: group.id, destination: destination.pathname })); } catch (_) {}
                  });
                }
              } else {
                card.classList.add("placeholder");
                card.setAttribute("aria-disabled", "true");
              }
              const resourceTitle = document.createElement("strong");
              resourceTitle.textContent = resource.title;
              card.appendChild(resourceTitle);
              if (resource.note) {
                const resourceNote = document.createElement("span");
                resourceNote.textContent = resource.note;
                card.appendChild(resourceNote);
              }
              if (isConceptPractice && !unlocked) {
                const status = document.createElement("span");
                status.textContent = resource.status || "COMING SOON";
                card.appendChild(status);
              }
              resourceGrid.appendChild(card);
            });
            resourceRow.append(rowTitle, resourceGrid);
            group.appendChild(resourceRow);
          });
        } else {
          const empty = document.createElement("p");
          empty.className = "unit-lesson-empty";
          empty.textContent = "Lesson resources will be added here.";
          group.appendChild(empty);
        }
        item.appendChild(group);
        lessonList.appendChild(item);
      });

      container.append(header, pathHeading, lessonList, unitResources);
      restoreRequestedLesson();
      return;
    }

    const unitSources = document.createElement("section");
    unitSources.className = "unit-sources";
    unitSources.setAttribute("aria-label", "Sources for this unit");
    const sourceHeading = document.createElement("div");
    sourceHeading.className = "section-heading";
    sourceHeading.innerHTML = "<div><p class=\"eyebrow\">OPEN AS YOU NEED THEM</p><h2>UNIT SOURCES</h2></div>";
    const sourceGrid = document.createElement("div");
    sourceGrid.className = "unit-source-grid";
    foundations.documents.filter(documentData => documentData.units.includes(unit.id)).forEach(documentData => {
      const link = document.createElement("a");
      link.className = "unit-source";
      link.href = documentData.file;
      const label = document.createElement("strong");
      label.textContent = documentData.title;
      const meta = document.createElement("span");
      meta.textContent = `${documentData.year} · DOCUMENT GUIDE`;
      link.append(label, meta);
      sourceGrid.appendChild(link);
    });
    if (foundations.amendments.some(amendment => amendment[4].includes(unit.id))) {
      const amendmentsButton = document.createElement("button");
      amendmentsButton.type = "button";
      amendmentsButton.className = "unit-source";
      const label = document.createElement("strong");
      label.textContent = unit.id === "gov-3" ? "BILL OF RIGHTS · AMENDMENTS 1–10" : "AMENDMENTS FOR THIS UNIT";
      const meta = document.createElement("span");
      meta.textContent = "OPEN AMENDMENT GUIDE";
      amendmentsButton.append(label, meta);
      amendmentsButton.addEventListener("click", () => {
        amendmentFilter = unit.id === "gov-3" ? "rights" : `unit:${unit.id}`;
        renderAmendments();
        switchFoundationTab("amendments");
        location.hash = "foundations";
      });
      sourceGrid.appendChild(amendmentsButton);
    }
    unitSources.append(sourceHeading, sourceGrid);

    const resources = document.createElement("section");
    resources.className = "unit-resources";
    resources.setAttribute("aria-label", "Assignments by lesson");
    if (unit.resources?.length) {
      const resourceGroups = new Map();
      unit.resources.forEach(resource => {
        const lesson = resource.lesson || "ASSIGNMENTS";
        if (!resourceGroups.has(lesson)) resourceGroups.set(lesson, []);
        resourceGroups.get(lesson).push(resource);
      });
      const resourceGroupEntries = Array.from(resourceGroups.entries());
      if (resourceGroupEntries.some(([lesson]) => /^\d+\.\d+/.test(lesson))) {
        resourceGroupEntries.sort(([lessonA], [lessonB]) => {
          if (lessonA === "ASSESSMENTS") return -1;
          if (lessonB === "ASSESSMENTS") return 1;
          if (lessonA === "START HERE") return -1;
          if (lessonB === "START HERE") return 1;
          if (lessonA.includes("CONCEPT PRACTICE")) return -1;
          if (lessonB.includes("CONCEPT PRACTICE")) return 1;
          const numberedA = /^\d+\.\d+/.test(lessonA);
          const numberedB = /^\d+\.\d+/.test(lessonB);
          if (numberedA && numberedB) return lessonA.localeCompare(lessonB, undefined, { numeric: true });
          return Number(numberedB) - Number(numberedA);
        });
      }
      resourceGroupEntries.forEach(([lesson, lessonResources]) => {
        const group = document.createElement("details");
        group.className = "unit-resource-group";
        group.id = `lesson-${lessonResources[0].id}`;
        group.tabIndex = -1;
        if (lesson === "ASSESSMENTS") group.classList.add("unit-resource-group-assessments");
        if (lesson === "CONCEPT PRACTICE") group.classList.add("unit-resource-group-practice");
        const groupSummary = document.createElement("summary");
        groupSummary.className = "unit-resource-summary";
        const lessonTitle = document.createElement("h2");
        lessonTitle.textContent = lesson === "CONCEPT PRACTICE" ? `${unit.number.toUpperCase()} CONCEPT PRACTICE` : lesson;
        const lessonCount = document.createElement("span");
        lessonCount.className = "unit-resource-count";
        lessonCount.textContent = `${lessonResources.length} ${lessonResources.length === 1 ? "RESOURCE" : "RESOURCES"}`;
        groupSummary.append(lessonTitle, lessonCount);
        group.appendChild(groupSummary);
        const categories = [
          { key: "guided-notes", label: "NOTES & HANDOUTS" },
          { key: "slides", label: "LESSON SLIDES" },
          { key: "assignment", label: "ACTIVITIES & PROJECTS" },
          { key: "reading", label: "READINGS & CASES" },
          { key: "practice", label: "PRACTICE" },
          { key: "assessment", label: "ASSESSMENTS" }
        ];
        const categorizedResources = new Map(categories.map(category => [category.key, []]));
        lessonResources.forEach(resource => {
          const resourceType = (resource.note || "").toUpperCase();
          let category = categories.some(item => item.key === resource.category) ? resource.category : "reading";
          if (!resource.category && (lesson === "ASSESSMENTS" || resourceType.includes("ASSESSMENT") || resourceType.includes("TEST"))) category = "assessment";
          else if (!resource.category && (resourceType.includes("GUIDED NOTES") || resourceType.includes("PRACTICE") || resourceType.includes("REVIEW"))) category = "guided-notes";
          else if (!resource.category && (resourceType.includes("ASSIGNMENT") || resourceType.includes("PROJECT") || resourceType.includes("INTERACTIVE"))) category = "assignment";
          // Separate teaching materials from practice even when older data groups both as notes.
          if (lesson === "CONCEPT PRACTICE" || /CONCEPT.PRACTICE/.test(resource.id) || resourceType.includes("PRACTICE") || resourceType.includes("REVIEW")) category = "practice";
          if (/LESSON SLIDES/.test(resource.title) || resourceType.includes("SLIDE REVIEW")) category = "slides";
          else if (category === "guided-notes" && resourceType.includes("INTERACTIVE")) category = "assignment";
          categorizedResources.get(category).push(resource);
        });
        categories.forEach(category => {
          const categoryResources = categorizedResources.get(category.key);
          if (!categoryResources.length) return;
          if (category.key === "guided-notes") {
            categoryResources.sort((resourceA, resourceB) => {
              const aIsNotes = /GUIDED NOTES/.test((resourceA.note || "").toUpperCase());
              const bIsNotes = /GUIDED NOTES/.test((resourceB.note || "").toUpperCase());
              return Number(bIsNotes) - Number(aIsNotes);
            });
          }
          const resourceRow = document.createElement("section");
          resourceRow.className = `unit-resource-row unit-resource-row-${category.key}`;
          const rowTitle = document.createElement("h3");
          rowTitle.textContent = lesson === "CONCEPT PRACTICE" && category.key === "guided-notes" ? "PRACTICE" : category.label;
          const resourceGrid = document.createElement("div");
          resourceGrid.className = "unit-resource-grid";
          categoryResources.forEach(resource => {
            const resourceUrl = siteContent.assignmentUrls?.[resource.id] ?? resource.url;
            const unlocked = Boolean(resourceUrl && assignmentIsUnlocked(resource.id));
            const card = document.createElement(unlocked ? "a" : "div");
            card.className = `unit-resource unit-resource-${category.key}`;
            const isConceptPractice = resource.lesson === "CONCEPT PRACTICE";
            if (isConceptPractice) card.classList.add("unit-resource-concept-practice");
            if (unlocked) {
              card.href = resourceUrl;
              const destination = new URL(resourceUrl, location.href);
              const courseRoot = new URL("./", location.href).pathname;
              const internal = destination.origin === location.origin && destination.pathname.startsWith(courseRoot);
              if (!internal) {
                card.target = "_blank";
                card.rel = "noopener";
              }
              card.addEventListener("click", () => {
                try { sessionStorage.setItem("apg-return-lesson", JSON.stringify({ unit: unit.id, lesson: group.id, destination: destination.pathname })); } catch (_) {}
              });
              if (resource.id === "course-site") {
                card.addEventListener("click", event => {
                  event.preventDefault();
                  const device = `${navigator.platform || ""} ${navigator.userAgent || ""}`;
                  const appleDevice = /Mac|iPhone|iPad|iPod/i.test(device);
                  const chromebook = /CrOS/i.test(device);
                  const shortcut = appleDevice ? "⌘D" : "Ctrl+D";
                  const deviceNote = chromebook ? " on your Chromebook" : "";
                  window.location.hash = "home";
                  window.setTimeout(function () {
                    window.alert(`Press ${shortcut}${deviceNote} to bookmark this course website.`);
                  }, 100);
                });
              }
            } else {
              card.classList.add("placeholder");
              card.setAttribute("aria-disabled", "true");
            }
            const resourceTitle = document.createElement("strong");
            resourceTitle.textContent = resource.title;
            if (resource.visualType === "foundational-text" || resource.visualType === "scotus-case") {
              const resourceKind = document.createElement("span");
              resourceKind.className = "unit-resource-kind";
              resourceKind.textContent = resource.visualType === "foundational-text" ? "FOUNDATIONAL TEXT" : "SUPREME COURT CASE";
              card.append(resourceKind);
            }
            card.append(resourceTitle);
            if (resource.note) {
              const resourceNote = document.createElement("span");
              resourceNote.textContent = resource.note;
              card.append(resourceNote);
            }
            if (!unlocked) {
              const resourceStatus = document.createElement("span");
              resourceStatus.textContent = resource.status || "COMING SOON";
              card.append(resourceStatus);
            }
            const item = document.createElement("div");
            item.className = "unit-resource-item";
            if (isConceptPractice) item.classList.add("unit-resource-item-concept-practice");
            item.append(createCompletionStar(resource, unlocked), card);
            resourceGrid.appendChild(item);
          });
          resourceRow.append(rowTitle, resourceGrid);
          group.appendChild(resourceRow);
        });
        resources.append(group);
      });
    }

    container.appendChild(header);
    if (!["gov-0", "gov-1"].includes(unit.id) && sourceGrid.children.length) container.append(unitSources);
    if (unit.resources?.length) {
      const pathHeading = document.createElement("div");
      pathHeading.className = "unit-path-heading";
      const pathTitle = document.createElement("h2");
      pathTitle.textContent = "LESSON PATH";
      const pathDescription = document.createElement("p");
      pathDescription.textContent = "Open a lesson to find its notes, slides, readings, and practice.";
      pathHeading.append(pathTitle, pathDescription);
      container.append(pathHeading, resources);
    }
    restoreRequestedLesson();
  }

  function restoreRequestedLesson() {
    if (routeName === "skills" || routeName === "election-2026") { location.replace(routeName === "skills" ? "review.html" : "election-results-2026.html"); return; }
    const requestedLesson = new URL(location.href).searchParams.get("lesson");
    if (requestedLesson) {
      const target = document.getElementById(requestedLesson);
      if (target) requestAnimationFrame(() => {
        if (target instanceof HTMLDetailsElement) target.open = true;
        target.scrollIntoView();
        target.focus({ preventScroll: true });
      });
    }
  }
