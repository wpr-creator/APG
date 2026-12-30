  function renderMadison(selectedId = foundations.debates[0].id) {
    const topics = document.getElementById("madison-topics");
    topics.replaceChildren();
    foundations.debates.forEach(debate => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span aria-hidden="true">${debate.icon}</span><strong>${debate.title}</strong>`;
      button.setAttribute("aria-pressed", String(debate.id === selectedId));
      button.addEventListener("click", () => renderMadison(debate.id));
      topics.appendChild(button);
    });
    const debate = foundations.debates.find(item => item.id === selectedId);
    const workspace = document.getElementById("madison-workspace");
    workspace.replaceChildren();
    const setup = document.createElement("p");
    setup.className = "madison-setup";
    setup.textContent = debate.setup;
    const question = document.createElement("h2");
    question.textContent = debate.question;
    const sides = document.createElement("div");
    sides.className = "madison-sides";
    [["MADISON · FEDERALIST VIEW", debate.federalist, debate.federalistSource, "assets/democracy-filtered/madison-advocate.jpg", "Illustrated portrait of James Madison"], ["BRUTUS · ANTI-FEDERALIST VIEW", debate.anti, debate.antiSource, "assets/democracy-filtered/brutus-advocate.jpg", "Illustration representing the writer Brutus"]].forEach(([labelText, argument, source, imageUrl, imageAlt]) => {
      const side = document.createElement("section");
      side.className = "madison-side";
      const portrait = document.createElement("img");
      portrait.src = imageUrl;
      portrait.alt = imageAlt;
      portrait.width = 960;
      portrait.height = 720;
      const label = document.createElement("h3");
      label.textContent = labelText;
      const text = document.createElement("p");
      text.textContent = argument;
      const sourceEl = document.createElement("strong");
      sourceEl.textContent = source;
      side.append(portrait, label, text, sourceEl);
      sides.appendChild(side);
    });
    const connection = document.createElement("div");
    connection.className = "madison-connection";
    connection.innerHTML = "<h3>CONSTITUTIONAL CONNECTION</h3>";
    const connectionText = document.createElement("p");
    connectionText.textContent = debate.connection;
    connection.append(connectionText);
    const turn = document.createElement("div");
    turn.className = "madison-turn";
    const turnTitle = document.createElement("h3");
    turnTitle.textContent = "YOUR TURN";
    const turnPrompt = document.createElement("p");
    turnPrompt.textContent = debate.prompt;
    const choiceRow = document.createElement("div");
    choiceRow.className = "madison-choices";
    const responseLabel = document.createElement("label");
    responseLabel.htmlFor = "madison-response";
    responseLabel.textContent = "WRITE YOUR RESPONSE";
    const response = document.createElement("textarea");
    response.id = "madison-response";
    response.rows = 4;
    response.placeholder = "I AGREE MORE WITH THE ___ VIEW BECAUSE ___. THE DOCUMENT SHOWS ___.";
    ["FEDERALIST", "ANTI-FEDERALIST"].forEach(choice => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `I CHOOSE THE ${choice} VIEW`;
      button.addEventListener("click", () => {
        choiceRow.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
        response.value = `I AGREE MORE WITH THE ${choice} VIEW BECAUSE `;
        response.focus();
      });
      choiceRow.appendChild(button);
    });
    turn.append(turnTitle, turnPrompt, choiceRow, responseLabel, response);
    workspace.append(setup, question, sides, connection, turn);
  }

  function renderExplorer() {
    const workspace = document.getElementById("explorer-workspace");
    const progress = document.getElementById("explorer-progress");
    workspace.replaceChildren();
    if (explorerIndex >= explorerSituations.length) {
      progress.textContent = `${explorerSituations.length} OF ${explorerSituations.length}`;
      const finish = document.createElement("div");
      finish.className = "explorer-finish";
      const heading = document.createElement("h2");
      heading.id = "explorer-question";
      heading.textContent = "WHAT THESE SITUATIONS SHOW";
      const summary = document.createElement("p");
      summary.textContent = "The Constitution gives government power, divides that power, and creates ways to stop its misuse.";
      const restart = document.createElement("button");
      restart.type = "button";
      restart.textContent = "START AGAIN";
      restart.addEventListener("click", () => {
        explorerIndex = 0;
        renderExplorer();
      });
      finish.append(heading, summary, restart);
      workspace.appendChild(finish);
      restart.focus();
      return;
    }

    const item = explorerSituations[explorerIndex];
    progress.textContent = `${explorerIndex + 1} OF ${explorerSituations.length}`;
    const scenario = document.createElement("p");
    scenario.className = "explorer-situation";
    scenario.textContent = item.situation;
    const question = document.createElement("h2");
    question.id = "explorer-question";
    question.textContent = item.question;
    const options = document.createElement("div");
    options.className = "explorer-options";
    options.setAttribute("aria-label", "Answer choices");
    const feedback = document.createElement("div");
    feedback.className = "explorer-feedback";
    feedback.setAttribute("role", "status");
    feedback.hidden = true;
    const next = document.createElement("button");
    next.type = "button";
    next.className = "explorer-next";
    next.textContent = explorerIndex === explorerSituations.length - 1 ? "FINISH" : "NEXT SITUATION →";
    next.hidden = true;
    next.addEventListener("click", () => {
      explorerIndex += 1;
      renderExplorer();
      document.getElementById("explorer-question").focus({ preventScroll: true });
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
        result.textContent = optionIndex === item.answer ? "CORRECT." : `THE ANSWER IS ${item.options[item.answer]}.`;
        const power = document.createElement("p");
        power.textContent = item.power;
        const check = document.createElement("p");
        check.innerHTML = "<strong>WHAT LIMITS IT?</strong> ";
        check.append(item.check);
        const source = document.createElement("p");
        source.className = "explorer-source";
        source.textContent = item.source;
        feedback.replaceChildren(result, power, check, source);
        feedback.hidden = false;
        next.hidden = false;
        next.focus();
      });
      options.appendChild(button);
    });

    workspace.append(scenario, question, options, feedback, next);
    question.tabIndex = -1;
  }
