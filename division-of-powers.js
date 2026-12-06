(() => {
  if (!window.DiagramNote) return;
  for (const label of document.querySelectorAll('.power-type[data-example]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'power-example';
    button.textContent = label.textContent;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      window.DiagramNote.explain(button, button.textContent, [label.dataset.example]);
    });
    label.replaceChildren(button);
  }
})();
