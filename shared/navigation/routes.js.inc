  const initialized = new Set();
  const setup = new Map([
    ["words", renderWords],
    ["foundations", () => { renderDocuments(); renderRequiredCases(); renderAmendments(); }],
    ["presidents", loadPresidentFacts], ["madison", renderMadison],
    ["constitution-explorer", renderExplorer], ["rights-referee", renderRightsReferee],
    ["presidential-power", renderPresidentialPower], ["bill-journey", renderBillJourney],
    ["federalism-map", renderFederalismMap], ["founding-power", renderFoundingPower],
  ]);

  function showView(name) {
    const isUnit = data.units.some(unit => unit.id === name);
    const viewName = isUnit ? "unit-detail" : name;
    document.body.classList.toggle("glossary-page", viewName === "words");
    views.forEach(view => { view.hidden = view.dataset.view !== viewName; });
    document.querySelectorAll("[data-view-link]").forEach(link => {
      const active = link.dataset.viewLink === (viewName === "unit-detail" ? "units" : viewName);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    if (isUnit) renderUnitDetail(name);
    if (setup.has(name) && !initialized.has(name)) {
      setup.get(name)();
      initialized.add(name);
    }
  }

  const activityData = {
    "constitution-explorer": async () => { await import("./constitution-explorer-data.js"); explorerSituations = window.CONSTITUTION_EXPLORER_DATA; },
    "rights-referee": async () => { await import("./rights-referee-data.js"); rightsCases = window.RIGHTS_REFEREE_DATA; },
    "presidential-power": async () => { await import("./presidential-power-data.js"); presidentialPowerCases = window.PRESIDENTIAL_POWER_DATA; },
    "bill-journey": async () => { await import("./bill-journey-data.js"); billJourneyData = window.BILL_JOURNEY_DATA; },
    "federalism-map": async () => { await import("./federalism-map-data.js"); federalismMapData = window.FEDERALISM_MAP_DATA; },
    "founding-power": async () => { await import("./founding-power-data.js"); foundingPowerIdeas = window.FOUNDING_POWER_DATA; },
  };
  let routeRevision = 0;
  async function route() {
    const revision = ++routeRevision;
    document.getElementById('activity-error')?.remove();
    const routeName = location.hash.slice(1) || "home";
    if (routeName === "skills" || routeName === "election-2026") { location.replace(routeName === "skills" ? "review.html" : "election-results-2026.html"); return; }
    const requestedLesson = new URL(location.href).searchParams.get("lesson");
    if (/^gov-[123]$/.test(routeName)) {
      const unit = routeName.at(-1);
      const match = requestedLesson?.match(/^lesson-([123])\.0?([1-7])$/) || requestedLesson?.match(/^lesson-u([123])-\1[0]([1-7])-/);
      const number = match?.[1] === unit ? match[2] : unit === "2" && requestedLesson === "unit2-concept-practice" ? "1" : null;
      if (!requestedLesson) { location.replace(`unit${unit}.html`); return; }
      if (number && (unit === '3' || number !== '7')) {
        location.replace(["1.6","2.6"].includes(unit+"."+number) ? `unit${unit}-synthesis.html` : `lesson-${unit}-${number}.html`);
        return;
      }
    }
    const canonical = routeName === "home" ? "index.html" : routeName === "units" ? "units.html" : null;
    if (canonical) { location.replace(canonical); return; }
    if (["agenda", "help"].includes(routeName)) {
      location.hash = "home";
      return;
    }
    const valid = ["home", "units", "foundations", "words", "exit-ticket", "madison", "constitution-explorer", "rights-referee", "presidential-power", "bill-journey", "federalism-map", "founding-power", "presidents"].includes(routeName) || data.units.some(unit => unit.id === routeName);
    if (routeName === "founding-power" && unitState(data.units.find(unit => unit.id === "gov-1")) === "locked") {
      location.hash = "units";
      return;
    }
    if (["madison", "constitution-explorer", "federalism-map"].includes(routeName) && unitState(data.units.find(unit => unit.id === "gov-1")) === "locked") {
      location.hash = "units";
      return;
    }
    if (routeName === "rights-referee" && unitState(data.units.find(unit => unit.id === "gov-3")) === "locked") {
      location.hash = "units";
      return;
    }
    if (["presidential-power", "bill-journey"].includes(routeName) && unitState(data.units.find(unit => unit.id === "gov-2")) === "locked") {
      location.hash = "units";
      return;
    }
    if (!valid) {
      const home = new URL("index.html", location.href);
      if (routeName === "semester-notice") {
        home.search = location.search;
        home.hash = routeName;
      }
      location.replace(home.href);
      return;
    }
    if (Object.hasOwn(activityData, routeName) && !initialized.has(routeName)) {
      try {
        await activityData[routeName]();
      } catch {
        if (revision !== routeRevision) return;
        const message = document.createElement("p");
        message.id = "activity-error";
        message.setAttribute("role", "alert");
        message.textContent = "Activity couldn’t load. ";
        const retry = document.createElement("button");
        retry.textContent = "Try again";
        retry.onclick = () => location.reload();
        message.append(retry);
        document.getElementById("main").prepend(message);
        return;
      }
      if (revision !== routeRevision) return;
    }
    showView(routeName);
  }
