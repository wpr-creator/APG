  function renderFoundingPower() {
    const workspace = document.getElementById("founding-power-workspace");
    workspace.replaceChildren();
    const ideals = [
      ["NATURAL RIGHTS", "RIGHTS YOU ARE BORN WITH", "Every person is born with basic rights. Government does not create these rights and should not take them away."],
      ["SOCIAL CONTRACT", "AN AGREEMENT ABOUT POWER", "People agree to live under shared rules. In return, government protects their safety and rights."],
      ["POPULAR SOVEREIGNTY", "POWER BEGINS WITH THE PEOPLE", "The people are the source of government power. Leaders govern only with the people’s consent, or permission."],
      ["LIMITED GOVERNMENT", "GOVERNMENT HAS BOUNDARIES", "Government must follow the Constitution and the law. No leader or branch has unlimited power."]
    ];
    const designs = [
      ["SEPARATION OF POWERS", "DIFFERENT PARTS HAVE DIFFERENT JOBS", "The Constitution gives different responsibilities to Congress, the president, and the courts."],
      ["CHECKS AND BALANCES", "BRANCHES CAN LIMIT ONE ANOTHER", "Each branch can limit actions taken by the other branches. This makes it harder for one branch to control the government."],
      ["FEDERALISM", "POWER IS SHARED ACROSS LEVELS", "The national government and state governments share power. Each level has its own responsibilities."],
      ["REPUBLICANISM", "PEOPLE CHOOSE REPRESENTATIVES", "Voters choose representatives to make laws and govern on their behalf."]
    ];
    const opening = document.createElement("section");
    opening.className = "founding-story-opening";
    opening.innerHTML = "<p class=\"eyebrow\">EUROPE AND THE ATLANTIC WORLD · 1600s</p><h2>IMAGINE YOU LIVE UNDER A KING</h2><p>He rules for life, and most people do not choose him. Laws and taxes come from above. Questioning the ruler can be dangerous. Government is something done to you, not something you expect to control.</p><p>War, religious conflict, trade, and life in new settlements begin to test that system. Writers and political leaders look at the world around them and ask what government is for, where its power comes from, and what should happen when it fails.</p>";

    const story = document.createElement("div");
    story.className = "founding-story";
    let activeStoryIndex = -1;
    const visual = document.createElement("figure");
    visual.className = "founding-story-visual";
    visual.setAttribute("aria-live", "polite");
    const visualMedia = document.createElement("div");
    visualMedia.className = "founding-story-media";
    const visualCaption = document.createElement("figcaption");
    visual.append(visualMedia, visualCaption);
    const chapters = document.createElement("div");
    chapters.className = "founding-story-chapters";

    foundingPowerIdeas.forEach((item, index) => {
      const chapter = document.createElement("section");
      chapter.className = `founding-story-chapter story-type-${index % 3}`;
      chapter.dataset.storyIndex = String(index);
      chapter.tabIndex = 0;
      const question = storyQuestion(item.document);
      const mobileVisual = document.createElement("div");
      mobileVisual.className = "founding-story-mobile-visual";
      appendStoryMedia(mobileVisual, item, index === 0);
      const meta = document.createElement("p");
      meta.className = "eyebrow";
      meta.textContent = `${item.year} · ${item.thinker}`;
      const heading = document.createElement("h2");
      heading.textContent = question;
      const title = document.createElement("h3");
      title.textContent = item.document;
      const excerpt = document.createElement("blockquote");
      excerpt.textContent = item.excerpt;
      const help = document.createElement("p");
      help.className = "founding-word-help";
      help.textContent = item.wordHelp;
      const explanation = document.createElement("p");
      explanation.textContent = item.explanation;
      const connection = document.createElement("p");
      connection.className = "founding-story-connection";
      connection.innerHTML = "<b>WHAT MOVES FORWARD</b>";
      connection.append(document.createTextNode(`This source helps explain ${formatConceptList(item.ideas)}.`));
      const caution = document.createElement("p");
      caution.className = "founding-caution";
      caution.textContent = item.caution || "";
      caution.hidden = !item.caution;
      const source = document.createElement("a");
      source.href = item.source;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = `${item.sourceLabel} · VIEW THE SOURCE ↗`;
      chapter.append(mobileVisual, meta, heading, title, excerpt, help, explanation, connection, caution, source);
      chapter.addEventListener("focus", () => activateChapter(index));
      chapters.appendChild(chapter);
    });
    story.append(visual, chapters);

    const conclusion = document.createElement("section");
    conclusion.className = "founding-story-conclusion";
    conclusion.innerHTML = "<p class=\"eyebrow\">THE REVOLUTION CHANGES THE QUESTION</p><h2>POWER NOW HAS TO EXPLAIN ITSELF</h2><p>The Declaration uses these ideas to defend independence. The Constitution then tries to build a government strong enough to act but divided enough to control. The result is not perfect trust. It is a set of standards people can use to judge government.</p>";
    const framework = document.createElement("div");
    framework.className = "founding-story-framework";
    const idealColumn = document.createElement("section");
    idealColumn.className = "founding-column founding-ideals";
    idealColumn.innerHTML = "<h2>DEMOCRATIC IDEALS</h2>";
    ideals.forEach(([name, bridge, definition]) => {
      const card = document.createElement("article");
      card.innerHTML = `<h3>${name}</h3><span>${bridge}</span><p>${definition}</p>`;
      idealColumn.appendChild(card);
    });
    const designColumn = document.createElement("section");
    designColumn.className = "founding-column founding-designs";
    designColumn.innerHTML = "<h2>HOW POWER IS LIMITED</h2>";
    designs.forEach(([name, bridge, definition]) => {
      const card = document.createElement("article");
      card.innerHTML = `<h3>${name}</h3><span>${bridge}</span><p>${definition}</p>`;
      designColumn.appendChild(card);
    });
    framework.append(idealColumn, designColumn);
    conclusion.appendChild(framework);
    workspace.append(opening, story, conclusion);

    function activateChapter(index) {
      if (index === activeStoryIndex) return;
      activeStoryIndex = index;
      chapters.querySelectorAll(".founding-story-chapter").forEach((chapter, chapterIndex) => {
        chapter.dataset.active = String(chapterIndex === index);
      });
      const item = foundingPowerIdeas[index];
      visualMedia.replaceChildren();
      appendStoryMedia(visualMedia, item, true);
      visualCaption.textContent = `${item.thinker} · ${item.year} · ${item.document}`;
    }
    activateChapter(0);

    if ("IntersectionObserver" in window) {
      const updateVisibleChapter = () => {
        const screenCenter = window.innerHeight * .5;
        const nearest = Array.from(chapters.querySelectorAll(".founding-story-chapter")).reduce((best, chapter) => {
          const bounds = chapter.getBoundingClientRect();
          const distance = Math.abs((bounds.top + bounds.height / 2) - screenCenter);
          return !best || distance < best.distance ? { chapter, distance } : best;
        }, null);
        if (nearest) activateChapter(Number(nearest.chapter.dataset.storyIndex));
      };
      let storyScrollFrame = 0;
      const observer = new IntersectionObserver(updateVisibleChapter, { rootMargin: "-28% 0px -42% 0px", threshold: [0.1, 0.35, 0.65] });
      chapters.querySelectorAll(".founding-story-chapter").forEach(chapter => observer.observe(chapter));
      window.addEventListener("scroll", () => {
        if (storyScrollFrame) return;
        storyScrollFrame = requestAnimationFrame(() => {
          storyScrollFrame = 0;
          updateVisibleChapter();
        });
      }, { passive: true });
    }

    function appendStoryMedia(container, item, eager) {
      if (item.image) {
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.imageAlt;
        image.loading = eager ? "eager" : "lazy";
        container.appendChild(image);
        return;
      }
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 160 120");
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", item.iconAlt);
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", `assets/foundations/founding-power-icons.svg#${item.icon}`);
      icon.appendChild(use);
      container.appendChild(icon);
    }

    function storyQuestion(documentName) {
      const questions = {
        "MAYFLOWER COMPACT": "CAN PEOPLE CREATE GOVERNMENT BY AGREEMENT?",
        "LEVIATHAN": "WHAT HAPPENS WHEN NO POWER CAN ENFORCE THE RULES?",
        "SECOND TREATISE OF GOVERNMENT": "WHAT DOES GOVERNMENT OWE THE PEOPLE?",
        "THE SPIRIT OF THE LAWS": "HOW CAN POWER BE KEPT FROM ONE SET OF HANDS?",
        "DECLARATION OF INDEPENDENCE": "WHEN MAY PEOPLE REJECT THEIR GOVERNMENT?",
        "UNITED STATES CONSTITUTION": "HOW DO YOU BUILD POWER AND STILL LIMIT IT?",
        "FEDERALIST NOS. 39 AND 51": "HOW CAN GOVERNMENT CONTROL ITSELF?"
      };
      return questions[documentName];
    }

    function formatConceptList(items) {
      const readable = items.map(item => item.toLowerCase());
      if (readable.length === 1) return readable[0];
      if (readable.length === 2) return `${readable[0]} and ${readable[1]}`;
      return `${readable.slice(0, -1).join(", ")}, and ${readable.at(-1)}`;
    }
  }
