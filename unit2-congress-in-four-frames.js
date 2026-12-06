(() => {
  "use strict";

  const cards = Array.from(document.querySelectorAll(".diagram-card[data-flow]"));
  let pinnedFlow = [];

  document.querySelectorAll(".answer-slot[data-answer]").forEach(slot => {
    const answer = slot.dataset.answer;
    const answerText = document.createElement("span");
    answerText.className = "answer-text";
    answerText.textContent = answer.replace(/\\n/g, "\n");
    slot.append(answerText);
  });

  function clearHighlights() {
    document.querySelectorAll("[data-flow].is-highlighted").forEach(element => element.classList.remove("is-highlighted"));
  }

  function highlight(flowList) {
    clearHighlights();
    if (!flowList.length) return;
    document.querySelectorAll("[data-flow]").forEach(element => {
      const flows = element.dataset.flow.split(/\s+/);
      if (flowList.some(flow => flows.includes(flow))) element.classList.add("is-highlighted");
    });
  }

  cards.forEach(card => {
    card.addEventListener("pointerenter", () => highlight(card.dataset.flow.split(/\s+/)));
    card.addEventListener("pointerleave", () => highlight(pinnedFlow));
    card.addEventListener("focusin", () => highlight(card.dataset.flow.split(/\s+/)));
    card.addEventListener("focusout", event => {
      if (!card.contains(event.relatedTarget)) highlight(pinnedFlow);
    });
    card.addEventListener("click", () => {
      const selected = card.dataset.flow.split(/\s+/);
      const sameSelection = selected.length === pinnedFlow.length && selected.every(flow => pinnedFlow.includes(flow));
      pinnedFlow = sameSelection ? [] : selected;
      highlight(pinnedFlow.length ? pinnedFlow : selected);
    });
    card.addEventListener("keydown", event => {
      if (event.target !== card || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      const selected = card.dataset.flow.split(/\s+/);
      const sameSelection = selected.length === pinnedFlow.length && selected.every(flow => pinnedFlow.includes(flow));
      pinnedFlow = sameSelection ? [] : selected;
      highlight(pinnedFlow.length ? pinnedFlow : selected);
    });
  });

  const transitions = {
    bill: [
      "The introduced bill is referred to a committee with jurisdiction over the subject.",
      "If the committee reports the bill, the chamber can take it up for debate and a vote.",
      "A bill that passes one chamber goes to the other chamber for consideration.",
      "If the chambers pass different versions, they must reconcile the differences. A conference committee is one way to do that.",
      "The House and Senate must both approve the same text before the bill can go to the president.",
      "After both chambers pass identical text, the enrolled bill is presented to the president."
    ],
    budget: [
      "The president’s budget request is a proposal. Congress sets its own spending and revenue priorities.",
      "Appropriations measures provide funding for discretionary programs within the framework Congress sets.",
      "The chambers must agree on appropriations and send the legislation to the president before it can become law.",
      "Once appropriations are law, agencies use the funding for the purposes and within the limits Congress set."
    ]
  };

  for (const [flow, descriptions] of Object.entries(transitions)) {
    const arrows = document.querySelectorAll('.flow-arrow[data-flow="' + flow + '"]');
    arrows.forEach((arrow, index) => {
      const canExplain = Boolean(window.DiagramNote && descriptions[index]);
      if (canExplain) {
        arrow.setAttribute('role', 'button');
        arrow.setAttribute('aria-expanded', 'false');
      }
      const activate = () => {
        if (!canExplain) {
          pinnedFlow = pinnedFlow.includes(flow) ? [] : [flow];
          highlight(pinnedFlow);
          return;
        }
        const closing = arrow.getAttribute('aria-expanded') === 'true';
        const title = arrow.getAttribute('aria-label').replace(/^Arrow to /, 'Next · ');
        window.DiagramNote.explain(arrow, title, [descriptions[index]], {
          restore: () => { pinnedFlow = []; highlight(pinnedFlow); }
        });
        pinnedFlow = closing ? [] : [flow];
        highlight(pinnedFlow);
      };
      arrow.addEventListener('pointerenter', () => highlight([flow]));
      arrow.addEventListener('pointerleave', () => highlight(pinnedFlow));
      arrow.addEventListener('focus', () => highlight([flow]));
      arrow.addEventListener('blur', () => highlight(pinnedFlow));
      arrow.addEventListener('click', activate);
      arrow.addEventListener('keydown', event => {
        if (!['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        activate();
      });
    });
  }
})();
