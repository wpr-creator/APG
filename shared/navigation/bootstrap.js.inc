try { localStorage.removeItem('pad-github-token-v1'); localStorage.removeItem('apgov_gh_token'); } catch {}
(function () {
  "use strict";
  const data = window.COURSE_DATA;
  const glossaryUnits = window.APG_GLOSSARY_UNITS || [];
  const foundations = window.FOUNDATIONS_DATA;
  let explorerSituations;
  let rightsCases;
  let presidentialPowerCases;
  let billJourneyData;
  let federalismMapData;
  let foundingPowerIdeas;
  const views = Array.from(document.querySelectorAll("[data-view]"));
  const nav = document.getElementById("site-nav");
  const menuButton = document.querySelector(".menu-button");
  const unitGrid = document.getElementById("unit-grid");
  const wordGrid = document.getElementById("word-grid");
  const dialog = document.getElementById("word-dialog");
  const foundationDialog = document.getElementById("foundation-dialog");
  const adminOverlay = document.getElementById("admin-overlay");
  const CONTENT_STORAGE_KEY = "apg-site-content-v1";
  const UNIT_ZERO_COMPLETION_KEY = "apg-unit0-completion-v1";
  const EXIT_TICKET_URL = "https://script.google.com/macros/s/AKfycbyPbD_iSjdjtKO48jc2QDsMysiGl4j_K0ZzKlJeWlRVGgZJ8LSINO6iFWwPjd6a9gfe6w/exec";
  let currentUnitId = "gov-0";
  let lastFocused = null;
  let siteContent = { currentUnit: "gov-0", unitUnlocks: {}, exitQuestion: "", upcoming: [], classroomUrl: "", agendaTitle: "AGENDA", agendaText: "COMING SOON.", assignmentUnlocks: {}, assignmentUrls: {}, assignmentUnlockAt: {} };
  let amendmentFilter = "all";
  let glossaryFilter = "all";
  let glossaryBranchFilter = "all";
  let glossaryQuery = "";
  let presidentFacts = [];
  let presidentQuery = "";
  let scheduledUnlockTimer = null;
  let exitRoster = [];
  let pendingExitSubmission = null;

  function assignmentIsUnlocked(resourceId) {
    if (siteContent.assignmentUnlocks?.[resourceId]) return true;
    const unlockAt = Date.parse(siteContent.assignmentUnlockAt?.[resourceId] || "");
    return Number.isFinite(unlockAt) && Date.now() >= unlockAt;
  }

  function scheduleAssignmentRefresh() {
    window.clearTimeout(scheduledUnlockTimer);
    const nextUnlock = Object.values(siteContent.assignmentUnlockAt || {})
      .map(value => Date.parse(value))
      .filter(value => Number.isFinite(value) && value > Date.now())
      .sort((left, right) => left - right)[0];
    if (!nextUnlock) return;
    scheduledUnlockTimer = window.setTimeout(() => {
      renderUnits();
      scheduleAssignmentRefresh();
    }, Math.min(nextUnlock - Date.now() + 250, 2147483647));
  }

  function loadUnitZeroCompletion() {
    try {
      return JSON.parse(localStorage.getItem(UNIT_ZERO_COMPLETION_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function saveUnitZeroCompletion(completion) {
    try {
      localStorage.setItem(UNIT_ZERO_COMPLETION_KEY, JSON.stringify(completion));
    } catch (error) {
      console.warn("Unit 0 completion could not be saved.", error);
    }
  }

  function createCompletionStar(resource, unlocked) {
    const completion = loadUnitZeroCompletion();
    const check = document.createElement("button");
    check.type = "button";
    check.className = "unit-completion-star";
    check.disabled = !unlocked;
    check.setAttribute("aria-label", `${completion[resource.id] ? "Mark incomplete" : "Mark complete"}: ${resource.title}`);
    check.setAttribute("aria-pressed", String(Boolean(completion[resource.id])));
    check.textContent = completion[resource.id] ? "★" : "☆";
    check.addEventListener("click", () => {
      const nextCompletion = loadUnitZeroCompletion();
      nextCompletion[resource.id] = !nextCompletion[resource.id];
      saveUnitZeroCompletion(nextCompletion);
      const checked = Boolean(nextCompletion[resource.id]);
      check.textContent = checked ? "★" : "☆";
      check.setAttribute("aria-pressed", String(checked));
      check.setAttribute("aria-label", `${checked ? "Mark incomplete" : "Mark complete"}: ${resource.title}`);
    });
    return check;
  }
  let explorerIndex = 0;
  let rightsIndex = 0;
  let presidentialPowerIndex = 0;
  let billJourneyState = { proposal: null, stageIndex: 0, history: [], amended: false, outcome: null };
  let federalismLocationId = "school";
  const federalismVisited = new Set();
  const glossaryEntries = new Map();
