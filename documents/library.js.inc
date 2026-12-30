  function renderPresidents() {
    const grid = document.getElementById("president-grid");
    grid.replaceChildren();
    const matches = presidentFacts.filter(president =>
      `${president.name} ${president.order} ${president.yearsInOffice}`.toLowerCase().includes(presidentQuery)
    );
    document.getElementById("president-status").textContent = `${matches.length} ${matches.length === 1 ? "PRESIDENT" : "PRESIDENTS"} SHOWN`;
    matches.forEach(president => {
      const card = document.createElement("article");
      card.className = "president-card";
      const image = document.createElement("img");
      image.src = president.portrait;
      image.alt = `Portrait of ${president.name}`;
      image.loading = "lazy";
      image.width = 450;
      image.height = 540;
      const heading = document.createElement("div");
      heading.className = "president-card-heading";
      const order = document.createElement("p");
      order.className = "eyebrow";
      order.textContent = `PRESIDENT ${president.order}`;
      const name = document.createElement("h2");
      name.textContent = president.name.toUpperCase();
      const years = document.createElement("strong");
      years.textContent = president.yearsInOffice;
      heading.append(order, name, years);
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = "OPEN KEY FACTS";
      const facts = document.createElement("div");
      facts.className = "president-facts";
      [
        ["BORN IN", president.birthplace],
        ["RELIGION OR TRADITION", president.religion],
        ["EDUCATION", president.education],
        ["WORK BEFORE BECOMING PRESIDENT", president.careerBeforePresidency]
      ].forEach(([labelText, value]) => {
        const fact = document.createElement("p");
        const label = document.createElement("b");
        label.textContent = labelText;
        const text = document.createElement("span");
        text.textContent = value;
        fact.append(label, text);
        facts.appendChild(fact);
      });
      const accomplishmentsTitle = document.createElement("h3");
      accomplishmentsTitle.textContent = "KEY ACTIONS AS PRESIDENT";
      const accomplishments = document.createElement("ul");
      president.keyAccomplishments.forEach(item => {
        const bullet = document.createElement("li");
        bullet.textContent = item;
        accomplishments.appendChild(bullet);
      });
      const quoteTitle = document.createElement("h3");
      quoteTitle.textContent = "CHOOSE A QUOTE";
      const quotes = document.createElement("div");
      quotes.className = "president-quotes";
      (president.importantQuotes || [president.importantQuote]).forEach(quoteData => {
        const quoteText = typeof quoteData === "string" ? quoteData : quoteData.text;
        const quoteWrap = document.createElement("div");
        quoteWrap.className = "president-quote";
        const quote = document.createElement("blockquote");
        quote.textContent = `“${quoteText}”`;
        quoteWrap.appendChild(quote);
        if (quoteData?.sourceUrl) {
          const quoteSource = document.createElement("a");
          quoteSource.href = quoteData.sourceUrl;
          quoteSource.target = "_blank";
          quoteSource.rel = "noopener";
          quoteSource.textContent = `${quoteData.sourceLabel || "QUOTE SOURCE"} ↗`;
          quoteWrap.appendChild(quoteSource);
        }
        quotes.appendChild(quoteWrap);
      });
      facts.append(accomplishmentsTitle, accomplishments, quoteTitle, quotes);
      if (president.presentDayConnection) {
        const connection = document.createElement("aside");
        connection.className = "president-connection";
        const connectionTitle = document.createElement("h3");
        connectionTitle.textContent = "WHY THIS STILL MATTERS";
        const connectionText = document.createElement("p");
        connectionText.textContent = `* ${president.presentDayConnection.text}`;
        const connectionSource = document.createElement("a");
        connectionSource.href = president.presentDayConnection.sourceUrl;
        connectionSource.target = "_blank";
        connectionSource.rel = "noopener";
        connectionSource.textContent = `${president.presentDayConnection.sourceLabel} ↗`;
        connection.append(connectionTitle, connectionText, connectionSource);
        if (president.presentDayConnection.secondSourceUrl) {
          const secondSource = document.createElement("a");
          secondSource.href = president.presentDayConnection.secondSourceUrl;
          secondSource.target = "_blank";
          secondSource.rel = "noopener";
          secondSource.textContent = `${president.presentDayConnection.secondSourceLabel} ↗`;
          connection.appendChild(secondSource);
        }
        facts.appendChild(connection);
      }
      const source = document.createElement("a");
      source.href = president.sources.biographyAndQuote;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = "READ THE PRESIDENT’S BIOGRAPHY ↗";
      facts.appendChild(source);
      details.append(summary, facts);
      card.append(image, heading, details);
      grid.appendChild(card);
    });
  }

  async function loadPresidentFacts() {
    try {
      const response = await fetch("assets/presidents/president-facts.json?v=r498824bbdade");
      if (!response.ok) throw new Error("President facts unavailable");
      const payload = await response.json();
      presidentFacts = (payload.presidents || [])
        .flatMap(president => (president.presidencies || [{ order: president.order, yearsInOffice: president.yearsInOffice }])
          .map(term => ({ ...president, order: term.order, yearsInOffice: term.yearsInOffice })))
        .sort((a, b) => Number(a.order) - Number(b.order));
      renderPresidents();
    } catch (error) {
      initialized.delete("presidents");
      document.getElementById("president-status").textContent = "PRESIDENT FACT CARDS ARE TEMPORARILY UNAVAILABLE.";
      console.warn(error);
    }
  }

  function renderLibraryGroups(grid, groups, items, kind) {
    grid.replaceChildren();
    groups.forEach(([label, description, matches], index) => {
      const entries = items.filter(matches);
      if (!entries.length) return;
      const section = document.createElement("section");
      section.className = "library-collection";
      const heading = document.createElement("div");
      heading.className = "library-collection-heading";
      const number = document.createElement("p");
      number.className = "library-collection-number";
      number.textContent = `0${index + 1} / ${entries.length} ${kind === "document" ? "READINGS" : "CASES"}`;
      const title = document.createElement("h3");
      title.textContent = label;
      const note = document.createElement("p");
      note.textContent = description;
      heading.append(number, title, note);
      const cards = document.createElement("div");
      cards.className = "library-collection-cards";
      entries.forEach(item => {
        const card = document.createElement("a");
        card.className = "library-resource";
        card.href = item.file;
        const meta = document.createElement("span");
        meta.className = "library-resource-year";
        meta.textContent = item.year;
        const name = document.createElement("h4");
        name.textContent = item.title;
        const bottom = document.createElement("span");
        bottom.className = "library-resource-bottom";
        const context = document.createElement("span");
        context.textContent = kind === "document" ? item.author : item.tag;
        const arrow = document.createElement("span");
        arrow.textContent = "↗";
        arrow.setAttribute("aria-hidden", "true");
        bottom.append(context, arrow);
        card.append(meta, name, bottom);
        cards.appendChild(card);
      });
      section.append(heading, cards);
      grid.appendChild(section);
    });
  }

  function renderDocuments() {
    const founding = ["declaration", "articles", "constitution", "fed10", "brutus1"];
    const design = ["fed39", "fed51", "fed70", "fed78"];
    renderLibraryGroups(document.getElementById("document-grid"), [
      ["Founding the republic", "Independence, the Constitution, and the debate over ratification.", item => founding.includes(item.id)],
      ["Designing government", "Federalism, checks and balances, the presidency, and the courts.", item => design.includes(item.id)],
      ["Rights, freedom, and the economy", "Readings on liberty, equality, civil rights, and markets.", item => !founding.includes(item.id) && !design.includes(item.id)]
    ], foundations.documents, "document");
  }

  function renderRequiredCases() {
    const power = ["marbury", "mcculloch", "lopez"];
    const representation = ["baker", "shaw", "citizens-united"];
    renderLibraryGroups(document.getElementById("foundation-case-grid"), [
      ["Government power", "The authority of Congress, the courts, and the national government.", item => power.includes(item.id)],
      ["Rights and liberties", "Speech, religion, equal protection, and the rights of the accused.", item => !power.includes(item.id) && !representation.includes(item.id)],
      ["Representation and elections", "District lines, equal protection, and political spending.", item => representation.includes(item.id)]
    ], window.REQUIRED_CASES || [], "case");
  }

  function openDocument(documentData, source) {
    lastFocused = source;
    const content = document.getElementById("foundation-dialog-content");
    content.replaceChildren();
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = `${documentData.year} · ${documentData.author}`;
    const title = document.createElement("h2");
    title.id = "foundation-dialog-title";
    title.textContent = documentData.title;
    const blocks = [
      ["SUMMARY", documentData.bigIdea],
      ["EXCERPT", `“${documentData.excerpt}”`],
      ["EXPLANATION", documentData.plain],
      ["COURSE CONNECTION", documentData.why],
      ["QUESTION", documentData.question]
    ];
    content.append(eyebrow, title);
    blocks.forEach(([labelText, bodyText]) => {
      const block = document.createElement("section");
      block.className = "document-detail-block";
      const label = document.createElement("h3");
      label.textContent = labelText;
      const body = document.createElement("p");
      body.textContent = bodyText;
      block.append(label, body);
      content.appendChild(block);
    });
    if (documentData.file) {
      const fullGuide = document.createElement("a");
      fullGuide.href = documentData.file;
      fullGuide.textContent = "OPEN FULL DOCUMENT GUIDE →";
      content.appendChild(fullGuide);
    }
    foundationDialog.hidden = false;
    document.body.style.overflow = "hidden";
    foundationDialog.querySelector(".foundation-dialog-close").focus();
  }

  function closeFoundationDialog() {
    foundationDialog.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  function amendmentMatches(amendment) {
    const number = amendment[0];
    if (amendmentFilter === "all") return true;
    if (amendmentFilter.startsWith("unit:")) return amendment[4].includes(amendmentFilter.slice(5));
    if (amendmentFilter === "rights") return number >= 1 && number <= 10;
    if (amendmentFilter === "voting") return [12, 15, 17, 19, 23, 24, 26].includes(number);
    return true;
  }

  function renderAmendments() {
    const filterContainer = document.getElementById("amendment-filters");
    filterContainer.replaceChildren();
    const unitFilterId = amendmentFilter.startsWith("unit:") ? amendmentFilter : null;
    const unitFilter = unitFilterId ? data.units.find(unit => unit.id === unitFilterId.slice(5)) : null;
    const filters = unitFilter ? [[unitFilterId, `${unitFilter.number.toUpperCase()} AMENDMENTS`]] : [];
    filters.push(["rights", "BILL OF RIGHTS"], ["voting", "VOTING"], ["all", "ALL 27"]);
    filters.forEach(([id, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.setAttribute("aria-pressed", String(amendmentFilter === id));
      button.addEventListener("click", () => { amendmentFilter = id; renderAmendments(); });
      filterContainer.appendChild(button);
    });
    const grid = document.getElementById("amendment-grid");
    grid.replaceChildren();
    const matches = foundations.amendments.filter(amendmentMatches);
    document.getElementById("amendment-status").textContent = `${matches.length} ${matches.length === 1 ? "amendment" : "amendments"} shown`;
    const collections = [
      ["The Bill of Rights", "01–10", number => number <= 10],
      ["The early republic and Reconstruction", "11–15", number => number >= 11 && number <= 15],
      ["The twentieth century", "16–27", number => number >= 16]
    ];
    collections.forEach(([label, range, includes]) => {
      const entries = matches.filter(amendment => includes(amendment[0]));
      if (!entries.length) return;
      const section = document.createElement("section");
      section.className = "library-collection amendment-collection";
      const heading = document.createElement("div");
      heading.className = "library-collection-heading";
      const meta = document.createElement("p");
      meta.className = "library-collection-number";
      meta.textContent = `AMENDMENTS ${range}`;
      const title = document.createElement("h3");
      title.textContent = label;
      heading.append(meta, title);
      const cards = document.createElement("div");
      cards.className = "amendment-collection-cards";
      entries.forEach(amendment => {
        const [number, titleText, plain, why] = amendment;
        const card = document.createElement("article");
        card.className = "amendment-card";
        const numberEl = document.createElement("p");
        numberEl.className = "amendment-number";
        numberEl.textContent = `${ordinal(number).toLowerCase()} AMENDMENT`;
        const title = document.createElement("h4");
        const sentenceTitle = titleText.charAt(0) + titleText.slice(1).toLowerCase();
        title.textContent = sentenceTitle.replace(/d\.c\./i, "D.C.");
        const description = document.createElement("p");
        description.textContent = plain;
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = "Why it matters";
        const whyText = document.createElement("p");
        whyText.textContent = why;
        details.append(summary, whyText);
        card.append(numberEl, title, description, details);
        cards.appendChild(card);
      });
      section.append(heading, cards);
      grid.appendChild(section);
    });
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No amendments are mapped to this unit yet. Choose All 27.";
      grid.appendChild(empty);
    }
  }

  function ordinal(number) {
    const mod100 = number % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${number}TH`;
    return `${number}${number % 10 === 1 ? "ST" : number % 10 === 2 ? "ND" : number % 10 === 3 ? "RD" : "TH"}`;
  }
