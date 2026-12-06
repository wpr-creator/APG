/* Keep explanatory text close to a diagram control, including inside scrollable maps. */
(() => {
  const panel = document.createElement('div');
  if (typeof panel.showPopover !== 'function') return;
  panel.id = 'diagram-note';
  panel.className = 'diagram-note';
  panel.setAttribute('popover', 'manual');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Diagram explanation');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'diagram-note-close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close explanation');
  const content = document.createElement('div');
  content.setAttribute('aria-live', 'polite');
  panel.append(close, content);
  document.body.append(panel);
  let trigger, anchor, restore;

  function dismiss(focus = false) {
    if (!trigger) return;
    const previous = trigger;
    previous.setAttribute('aria-expanded', 'false');
    trigger = anchor = null;
    panel.hidePopover();
    restore?.();
    restore = null;
    content.replaceChildren();
    if (focus) previous.focus({preventScroll: true});
  }

  function position() {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) {
      dismiss();
      return;
    }
    panel.style.removeProperty('max-height');
    const {width, height} = panel.getBoundingClientRect();
    const gap = 10;
    const toolbar = document.querySelector('.preview-header');
    const top = Math.max(gap, (toolbar?.getBoundingClientRect().bottom ?? 0) + gap);
    const selectable = [
      [rect.right + gap, rect.top],
      [rect.left - width - gap, rect.top],
      [(rect.left + rect.right - width) / 2, rect.bottom + gap],
      [(rect.left + rect.right - width) / 2, rect.top - height - gap]
    ];
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
    const positions = selectable.map(([x, y], index) => [
      clamp(x, gap, innerWidth - width - gap),
      index < 2 ? clamp(y, top, innerHeight - height - gap) : y
    ]);
    let position = positions.find(([x, y]) => x >= gap && x + width <= innerWidth - gap + 1 &&
      y >= top && y + height <= innerHeight - gap + 1 &&
      (x >= rect.right || x + width <= rect.left || y >= rect.bottom || y + height <= rect.top));
    if (!position) {
      const below = Math.max(top, rect.bottom + gap);
      const above = Math.min(rect.top - gap, innerHeight - gap);
      const belowSpace = innerHeight - gap - below;
      const aboveSpace = above - top;
      const space = Math.max(aboveSpace, belowSpace);
      const limitedHeight = Math.min(height, Math.max(80, space));
      panel.style.maxHeight = limitedHeight + 'px';
      position = [positions[2][0], belowSpace >= aboveSpace ? below : above - limitedHeight];
    }
    const [x, y] = position;
    panel.style.left = x + 'px';
    panel.style.top = y + 'px';
  }

  function show(control, nodes, options = {}) {
    if (trigger === control) { dismiss(); return; }
    dismiss();
    trigger = control;
    anchor = options.anchor ?? control;
    restore = options.restore;
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', 'true');
    content.replaceChildren(...nodes);
    panel.showPopover();
    position();
    if (options.focus) close.focus({preventScroll: true});
  }

  function explain(control, title, paragraphs, options) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const body = paragraphs.map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    });
    show(control, [heading, ...body], options);
  }

  close.addEventListener('click', () => dismiss(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && trigger) {
      event.preventDefault();
      event.stopImmediatePropagation();
      dismiss(true);
    }
  }, true);
  document.addEventListener('pointerdown', event => {
    if (trigger && !panel.contains(event.target) && !trigger.contains(event.target)) dismiss();
  });
  addEventListener('resize', position);
  addEventListener('scroll', event => {
    if (!panel.contains(event.target)) position();
  }, {capture: true, passive: true});
  window.DiagramNote = {show, explain, dismiss, position};
})();
