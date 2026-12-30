  function switchFoundationTab(tabName) {
    document.querySelectorAll("[data-foundation-tab]").forEach(button => button.setAttribute("aria-selected", String(button.dataset.foundationTab === tabName)));
    document.querySelectorAll(".foundation-panel").forEach(panel => { panel.hidden = panel.id !== `foundation-${tabName}`; });
  }

  function openWord(word, source) {
    lastFocused = source;
    document.getElementById("dialog-term").textContent = word[0];
    document.getElementById("dialog-definition").textContent = glossaryDefinition(word);
    document.getElementById("dialog-example").textContent = word[3];
    dialog.hidden = false;
    dialog.querySelector(".word-content").scrollTop = 0;
    document.body.style.overflow = "hidden";
    dialog.querySelector(".dialog-close").focus();
  }

  function closeWord() {
    dialog.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) {
      const bounds = lastFocused.getBoundingClientRect();
      lastFocused.focus({ preventScroll: bounds.bottom > 0 && bounds.top < innerHeight });
    }
  }

  function openLinkedGlossaryEntry() {
    const url = new URL(window.location.href);
    const requested = (url.searchParams.get("glossary") || "").trim().toLowerCase();
    if (!requested || location.hash !== "#words") return;
    const word = glossaryWords.find(entry => entry[0].trim().toLowerCase() === requested);
    if (!word) return;
    glossaryFilter = "all";
    glossaryQuery = requested;
    document.getElementById("glossary-search").value = word[0];
    renderWords();
    const source = Array.from(wordGrid.querySelectorAll(".word-card")).find(card => card.querySelector("h3")?.textContent.trim().toLowerCase() === word[0].trim().toLowerCase());
    if (source) openWord(word, source);
    url.searchParams.delete("glossary");
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
