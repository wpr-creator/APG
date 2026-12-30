  function renderPresidentialPower() {
    const workspace = document.getElementById("power-workspace");
    const progress = document.getElementById("power-progress");
    workspace.replaceChildren();
    if (presidentialPowerIndex >= presidentialPowerCases.length) {
      progress.textContent = `${presidentialPowerCases.length} OF ${presidentialPowerCases.length}`;
      const finish = document.createElement("div");
      finish.className = "explorer-finish";
      const heading = document.createElement("h2");
      heading.id = "power-question";
      heading.textContent = "WHAT THESE ACTIONS SHOW";
      const summary = document.createElement("p");
      summary.textContent = "Presidential power can be strong, but laws, Congress, and the courts place limits on what a president may do alone.";
      const restart = document.createElement("button");
      restart.type = "button";
      restart.textContent = "START AGAIN";
      restart.addEventListener("click", () => {
        presidentialPowerIndex = 0;
        renderPresidentialPower();
      });
      finish.append(heading, summary, restart);
      workspace.appendChild(finish);
      restart.focus();
      return;
    }

    const item = presidentialPowerCases[presidentialPowerIndex];
    progress.textContent = `${presidentialPowerIndex + 1} OF ${presidentialPowerCases.length}`;
    const card = document.createElement("article");
    card.className = "power-case";
    const visual = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    visual.setAttribute("viewBox", "0 0 160 120");
    visual.setAttribute("role", "img");
    visual.setAttribute("aria-label", item.iconAlt);
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `assets/power/presidential-power-icons.svg#${item.icon}`);
    visual.appendChild(use);
    const copy = document.createElement("div");
    const meta = document.createElement("p");
    meta.className = "eyebrow";
    meta.textContent = `${item.president} · ${item.year}`;
    const action = document.createElement("p");
    action.className = "power-action";
    action.textContent = item.action;
    const question = document.createElement("h2");
    question.id = "power-question";
    question.tabIndex = -1;
    question.textContent = item.question;
    const options = document.createElement("div");
    options.className = "power-options";
    const feedback = document.createElement("div");
    feedback.className = "power-feedback";
    feedback.setAttribute("role", "status");
    feedback.hidden = true;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "explorer-next";
    next.textContent = presidentialPowerIndex === presidentialPowerCases.length - 1 ? "FINISH" : "NEXT ACTION →";
    next.hidden = true;
    next.addEventListener("click", () => {
      presidentialPowerIndex += 1;
      renderPresidentialPower();
      document.getElementById("power-question").focus({ preventScroll: true });
    });

    item.options.forEach((optionText, optionIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = optionText;
      button.addEventListener("click", () => {
        options.querySelectorAll("button").forEach((optionButton, index) => {
          optionButton.disabled = true;
          if (index === item.answer) optionButton.dataset.answer = "correct";
          if (index === optionIndex && index !== item.answer) optionButton.dataset.answer = "selected";
        });
        const result = document.createElement("strong");
        result.textContent = optionIndex === item.answer ? "YOUR CALL MATCHES THE CONSTITUTIONAL RESULT." : `THE RESULT WAS ${item.options[item.answer]}.`;
        const ruling = document.createElement("p");
        ruling.textContent = item.ruling;
        const limits = document.createElement("div");
        limits.className = "power-limits";
        limits.innerHTML = `<p><b>THE POWER</b>${item.power}</p><p><b>THE CHECK</b>${item.check}</p>`;
        const source = document.createElement("a");
        source.href = item.source;
        source.target = "_blank";
        source.rel = "noopener";
        source.textContent = `${item.sourceLabel} · SOURCE ↗`;
        feedback.replaceChildren(result, ruling, limits, source);
        feedback.hidden = false;
        next.hidden = false;
        next.focus();
      });
      options.appendChild(button);
    });
    copy.append(meta, action, question, options);
    card.append(visual, copy);
    workspace.append(card, feedback, next);
  }

  function resetBillJourney() {
    billJourneyState = { proposal: null, stageIndex: 0, history: [], amended: false, outcome: null };
    renderBillJourney();
  }

  function appendGovernmentLevels(container, levelIds) {
    levelIds.forEach(levelId => {
      const level = federalismMapData.levels.find(item => item.id === levelId);
      const chip = document.createElement("span");
      chip.className = "government-level";
      chip.dataset.level = levelId;
      chip.textContent = level.label;
      container.appendChild(chip);
    });
  }

  function renderFederalismDetail() {
    const location = federalismMapData.locations.find(item => item.id === federalismLocationId);
    const detail = document.getElementById("federalism-detail");
    detail.replaceChildren();
    const top = document.createElement("div");
    top.className = "federalism-detail-top";
    const count = document.createElement("p");
    count.className = "eyebrow";
    count.textContent = `${federalismVisited.size} OF ${federalismMapData.locations.length} EXPLORED`;
    const title = document.createElement("h2");
    title.id = "federalism-location-title";
    title.tabIndex = -1;
    title.textContent = location.mapLabel;
    const levelRow = document.createElement("div");
    levelRow.className = "government-levels";
    appendGovernmentLevels(levelRow, location.levels);
    top.append(count, title, levelRow);

    const sections = [
      ["WHO ACTS?", location.who],
      ["WHAT DO THEY DO?", location.what],
      ["WHY THIS LEVEL?", location.why]
    ];
    const facts = document.createElement("div");
    facts.className = "federalism-facts";
    sections.forEach(([headingText, bodyText]) => {
      const section = document.createElement("section");
      const heading = document.createElement("h3");
      heading.textContent = headingText;
      const body = document.createElement("p");
      body.textContent = bodyText;
      section.append(heading, body);
      facts.appendChild(section);
    });
    const connection = document.createElement("blockquote");
    connection.textContent = location.connection;
    const source = document.createElement("a");
    source.href = location.source;
    source.target = "_blank";
    source.rel = "noopener";
    source.textContent = `${location.sourceLabel} · CHECK THE SOURCE ↗`;
    detail.append(top, facts, connection, source);
  }

  function openFederalismLocation(locationId, moveFocus = true) {
    federalismLocationId = locationId;
    federalismVisited.add(locationId);
    document.querySelectorAll(".map-location").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.locationId === locationId));
      button.dataset.visited = String(federalismVisited.has(button.dataset.locationId));
    });
    renderFederalismDetail();
    if (moveFocus) document.getElementById("federalism-location-title").focus({ preventScroll: true });
  }

  function renderFederalismMap() {
    const key = document.getElementById("federalism-key");
    const map = document.getElementById("community-map");
    key.replaceChildren();
    map.replaceChildren();
    federalismMapData.levels.forEach(level => {
      const item = document.createElement("div");
      item.className = "federalism-key-item";
      const chip = document.createElement("span");
      chip.className = "government-level";
      chip.dataset.level = level.id;
      chip.textContent = level.label;
      const meaning = document.createElement("p");
      meaning.textContent = level.meaning;
      item.append(chip, meaning);
      key.appendChild(item);
    });
    const mapHeading = document.createElement("div");
    mapHeading.className = "community-map-heading";
    const mapEyebrow = document.createElement("p");
    mapEyebrow.className = "eyebrow";
    mapEyebrow.textContent = "SAN DIEGO COMMUNITY";
    const mapTitle = document.createElement("h2");
    mapTitle.textContent = "OPEN A LOCATION";
    mapHeading.append(mapEyebrow, mapTitle);
    map.appendChild(mapHeading);
    federalismMapData.locations.forEach((location, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "map-location";
      button.dataset.locationId = location.id;
      button.dataset.mapPosition = String(index + 1);
      button.dataset.icon = location.icon;
      button.dataset.visited = String(federalismVisited.has(location.id));
      button.setAttribute("aria-pressed", String(location.id === federalismLocationId));
      const structure = document.createElement("span");
      structure.className = "map-structure";
      structure.setAttribute("aria-hidden", "true");
      const name = document.createElement("strong");
      name.textContent = location.mapLabel;
      const levels = document.createElement("span");
      levels.className = "map-location-levels";
      levels.textContent = location.levels.filter(level => level !== "shared").map(level => level.toUpperCase()).join(" · ");
      button.append(structure, name, levels);
      button.addEventListener("click", () => openFederalismLocation(location.id));
      map.appendChild(button);
    });
    openFederalismLocation(federalismLocationId, false);
  }

  function renderBillRoute() {
    const routeMap = document.getElementById("bill-route");
    routeMap.replaceChildren();
    const visibleStages = billJourneyData.stages.filter(stage => stage.id !== "conference" || billJourneyState.history.some(item => item.id === "second-vote" && item.conference));
    visibleStages.forEach((stage, index) => {
      const marker = document.createElement("div");
      marker.className = "bill-route-stop";
      const actualIndex = billJourneyData.stages.findIndex(item => item.id === stage.id);
      if (billJourneyState.proposal && actualIndex === billJourneyState.stageIndex && !billJourneyState.outcome) marker.dataset.state = "current";
      if (billJourneyState.history.some(item => item.id === stage.id)) marker.dataset.state = "passed";
      const number = document.createElement("span");
      number.textContent = String(index + 1).padStart(2, "0");
      const label = document.createElement("strong");
      if (stage.id === "first-vote" && billJourneyState.chamber) label.textContent = billJourneyState.chamber.toUpperCase();
      else if (stage.id === "second-vote" && billJourneyState.chamber) label.textContent = billJourneyState.chamber === "House" ? "SENATE" : "HOUSE";
      else label.textContent = stage.place;
      marker.append(number, label);
      routeMap.appendChild(marker);
    });
  }

  function renderBillFolder() {
    const proposal = billJourneyState.proposal;
    const folder = document.createElement("aside");
    folder.className = "bill-folder";
    folder.setAttribute("aria-label", "Your bill record");
    const tab = document.createElement("span");
    tab.className = "bill-folder-tab";
    tab.textContent = proposal.shortTitle;
    const label = document.createElement("p");
    label.className = "eyebrow";
    label.textContent = "YOUR BILL";
    const title = document.createElement("h2");
    title.textContent = proposal.title;
    const billNumber = document.createElement("strong");
    billNumber.className = "bill-number";
    billNumber.textContent = billJourneyState.chamber === "Senate" ? "S. 142" : billJourneyState.chamber === "House" ? "H.R. 142" : "DRAFT";
    const purpose = document.createElement("p");
    purpose.textContent = proposal.purpose;
    folder.append(tab, label, title, billNumber, purpose);
    if (billJourneyState.amended) {
      const change = document.createElement("div");
      change.className = "bill-change";
      const changeLabel = document.createElement("strong");
      changeLabel.textContent = "CHANGE ADDED";
      const changeText = document.createElement("p");
      changeText.textContent = proposal.amendment;
      change.append(changeLabel, changeText);
      folder.appendChild(change);
    }
    const stamps = document.createElement("div");
    stamps.className = "bill-stamps";
    billJourneyState.history.forEach(item => {
      const stamp = document.createElement("span");
      stamp.textContent = item.stamp;
      stamps.appendChild(stamp);
    });
    folder.appendChild(stamps);
    return folder;
  }

  function renderBillOutcome() {
    const workspace = document.getElementById("bill-workspace");
    const outcome = billJourneyState.outcome;
    const panel = document.createElement("div");
    panel.className = `bill-outcome ${outcome.law ? "became-law" : "bill-stopped"}`;
    const mark = document.createElement("div");
    mark.className = "bill-outcome-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = outcome.law ? "LAW" : "STOP";
    const copy = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = outcome.law ? "THE PROCESS IS COMPLETE" : "THIS BILL’S JOURNEY ENDED";
    const title = document.createElement("h2");
    title.id = "bill-stage-title";
    title.tabIndex = -1;
    title.textContent = outcome.law ? "YOUR BILL BECAME A LAW" : outcome.stamp;
    const result = document.createElement("p");
    result.textContent = outcome.result;
    const truth = document.createElement("p");
    truth.className = "bill-outcome-note";
    truth.textContent = outcome.law
      ? "Every federal law must pass both chambers in the same form. It then needs the president’s signature or a successful veto override."
      : "Stopping is normal. Members of Congress introduce thousands of bills, but only a small share complete every step.";
    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "primary-action";
    restart.textContent = "TRY ANOTHER BILL";
    restart.addEventListener("click", resetBillJourney);
    copy.append(eyebrow, title, result, truth, restart);
    panel.append(mark, copy);
    workspace.replaceChildren(panel, renderBillFolder());
    renderBillRoute();
    title.focus({ preventScroll: true });
  }

  function renderBillStage() {
    const workspace = document.getElementById("bill-workspace");
    const stage = billJourneyData.stages[billJourneyState.stageIndex];
    const layout = document.createElement("div");
    layout.className = "bill-stage-layout";
    const stageCard = document.createElement("article");
    stageCard.className = `bill-stage bill-stage-${stage.id}`;
    const place = document.createElement("p");
    place.className = "eyebrow";
    if (stage.id === "first-vote" && billJourneyState.chamber) place.textContent = billJourneyState.chamber.toUpperCase();
    else if (stage.id === "second-vote" && billJourneyState.chamber) place.textContent = billJourneyState.chamber === "House" ? "SENATE" : "HOUSE";
    else place.textContent = stage.place;
    const title = document.createElement("h2");
    title.id = "bill-stage-title";
    title.tabIndex = -1;
    title.textContent = stage.title;
    const explanation = document.createElement("p");
    explanation.className = "bill-stage-explanation";
    explanation.textContent = stage.explanation;
    if (stage.id === "committee") {
      const note = document.createElement("div");
      note.className = "bill-hearing-note";
      note.innerHTML = `<strong>CHANGE UNDER DISCUSSION</strong><p>${billJourneyState.proposal.amendment}</p>`;
      stageCard.append(place, title, explanation, note);
    } else if (stage.id === "president") {
      const note = document.createElement("div");
      note.className = "bill-hearing-note";
      note.innerHTML = `<strong>THE PRESIDENT’S CONCERN</strong><p>${billJourneyState.proposal.concern}</p>`;
      stageCard.append(place, title, explanation, note);
    } else {
      stageCard.append(place, title, explanation);
    }
    const prompt = document.createElement("h3");
    prompt.textContent = stage.prompt;
    const choices = document.createElement("div");
    choices.className = "bill-choices";
    const feedback = document.createElement("div");
    feedback.className = "bill-feedback";
    feedback.setAttribute("role", "status");
    feedback.hidden = true;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "explorer-next";
    next.hidden = true;
    next.textContent = "MOVE THE BILL →";

    stage.choices.forEach(choice => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice.label;
      button.addEventListener("click", () => {
        choices.querySelectorAll("button").forEach(item => { item.disabled = true; });
        button.dataset.selected = "true";
        if (choice.chamber) billJourneyState.chamber = choice.chamber;
        if (choice.amend) billJourneyState.amended = true;
        billJourneyState.history.push({ id: stage.id, stamp: choice.stamp, conference: Boolean(choice.conference) });
        const stamp = document.createElement("strong");
        stamp.textContent = choice.stamp;
        const result = document.createElement("p");
        result.textContent = choice.result;
        feedback.replaceChildren(stamp, result);
        feedback.hidden = false;
        next.textContent = choice.stop || choice.law ? "SEE THE RESULT →" : "MOVE THE BILL →";
        next.hidden = false;
        next.onclick = () => {
          if (choice.stop || choice.law) {
            billJourneyState.outcome = choice;
            renderBillOutcome();
            return;
          }
          if (stage.id === "second-vote") billJourneyState.stageIndex = choice.conference ? 4 : 5;
          else if (stage.id === "president" && choice.veto) billJourneyState.stageIndex = 6;
          else billJourneyState.stageIndex += 1;
          renderBillJourney();
          document.getElementById("bill-stage-title").focus({ preventScroll: true });
        };
        next.focus();
        renderBillRoute();
      });
      choices.appendChild(button);
    });
    stageCard.append(prompt, choices, feedback, next);
    layout.append(stageCard, renderBillFolder());
    workspace.replaceChildren(layout);
  }

  function renderBillJourney() {
    renderBillRoute();
    const workspace = document.getElementById("bill-workspace");
    if (billJourneyState.outcome) {
      renderBillOutcome();
      return;
    }
    if (billJourneyState.proposal) {
      renderBillStage();
      return;
    }
    const start = document.createElement("div");
    start.className = "bill-start";
    const heading = document.createElement("h2");
    heading.id = "bill-stage-title";
    heading.textContent = "CHOOSE A PROPOSAL";
    const copy = document.createElement("p");
    copy.textContent = "You will guide one idea through the federal lawmaking process.";
    const grid = document.createElement("div");
    grid.className = "bill-proposal-grid";
    billJourneyData.proposals.forEach((proposal, index) => {
      const button = document.createElement("button");
      button.type = "button";
      const number = document.createElement("span");
      number.textContent = String(index + 1).padStart(2, "0");
      const title = document.createElement("strong");
      title.textContent = proposal.title;
      const purpose = document.createElement("p");
      purpose.textContent = proposal.purpose;
      button.append(number, title, purpose);
      button.addEventListener("click", () => {
        billJourneyState.proposal = proposal;
        renderBillJourney();
        document.getElementById("bill-stage-title").focus({ preventScroll: true });
      });
      grid.appendChild(button);
    });
    start.append(heading, copy, grid);
    workspace.replaceChildren(start);
  }
