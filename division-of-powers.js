(() => {
  if (!window.DiagramNote) return;
  const venn = document.getElementById('powers-diagram');
  for (const detail of venn.querySelectorAll('.power-type')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = detail.classList.contains('power-item') ? 'power-example power-example-item' : 'power-example';
    button.textContent = detail.querySelector('summary').textContent;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      const heading = document.createElement('h3');
      heading.textContent = button.textContent;
      const paragraphs = [...detail.querySelectorAll('p')].map(paragraph => paragraph.cloneNode(true));
      window.DiagramNote.show(button, [heading, ...paragraphs]);
    });
    detail.replaceWith(button);
  }
  venn.classList.add('is-interactive');
})();
