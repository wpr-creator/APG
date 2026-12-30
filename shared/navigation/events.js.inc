  function saveAdminPreview() {
    siteContent = buildAdminContent();
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(siteContent));
    currentUnitId = siteContent.currentUnit;
    loadConfig();
    document.getElementById("admin-status").textContent = "PREVIEW SAVED IN THIS BROWSER.";
  }

  menuButton.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll("[data-foundation-tab]").forEach(button => button.addEventListener("click", () => switchFoundationTab(button.dataset.foundationTab)));
  foundationDialog.querySelector(".foundation-dialog-close").addEventListener("click", closeFoundationDialog);
  foundationDialog.addEventListener("click", event => { if (event.target === foundationDialog) closeFoundationDialog(); });
  document.getElementById("admin-close").addEventListener("click", closeAdmin);
  document.getElementById("admin-add-upcoming").addEventListener("click", () => addAdminUpcoming());
  document.getElementById("admin-save-preview").addEventListener("click", saveAdminPreview);
  document.getElementById("admin-reset").addEventListener("click", () => {
    localStorage.removeItem(CONTENT_STORAGE_KEY);
    location.reload();
  });
  document.getElementById("admin-copy").addEventListener("click", async () => {
    const output = JSON.stringify(buildAdminContent(), null, 2);
    await navigator.clipboard.writeText(output);
    document.getElementById("admin-status").textContent = "SITE-CONTENT.JSON COPIED.";
  });
  adminOverlay.addEventListener("click", event => { if (event.target === adminOverlay) closeAdmin(); });
  dialog.querySelector(".dialog-close").addEventListener("click", closeWord);
  dialog.addEventListener("click", event => { if (event.target === dialog) closeWord(); });
  document.getElementById("glossary-search").addEventListener("input", event => {
    glossaryQuery = event.target.value.trim().toLowerCase();
    renderWords();
  });
  document.getElementById("glossary-filters").addEventListener("click", event => {
    const button = event.target.closest("[data-glossary-filter]");
    if (!button) return;
    glossaryFilter = button.dataset.glossaryFilter;
    glossaryBranchFilter = "all";
    renderWords();
  });
  document.getElementById("glossary-branch-filters").addEventListener("click", event => {
    const button = event.target.closest("[data-glossary-branch-filter]");
    if (!button) return;
    glossaryBranchFilter = button.dataset.glossaryBranchFilter;
    renderWords();
  });
  document.getElementById("president-search").addEventListener("input", event => {
    presidentQuery = event.target.value.trim().toLowerCase();
    renderPresidents();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !dialog.hidden) closeWord();
    if (event.key === "Escape" && !foundationDialog.hidden) closeFoundationDialog();
    if (event.key === "Escape" && !adminOverlay.hidden) closeAdmin();
    if (event.key === "Tab" && !dialog.hidden) {
      event.preventDefault();
      const close = dialog.querySelector(".dialog-close");
      const content = dialog.querySelector(".word-content");
      if (document.activeElement === close && content.scrollHeight > content.clientHeight) content.focus();
      else close.focus();
    }
    if (event.key === "Tab" && !foundationDialog.hidden) {
      event.preventDefault();
      foundationDialog.querySelector(".foundation-dialog-close").focus();
    }
  });
  window.addEventListener("hashchange", route);
  document.getElementById("exit-period").addEventListener("change", populateExitStudents);
  document.getElementById("exit-student").addEventListener("change", validateExitTicket);
  document.getElementById("exit-response").addEventListener("input", validateExitTicket);
  document.getElementById("exit-ticket-form").addEventListener("submit", submitExitTicket);

  window.addEventListener("apg-student-session", loadExitRoster);
  loadExitRoster();
  loadConfig();
})();
