(() => {
  const menu = document.querySelector('.course-toggle');
  const reference = document.querySelector('#reference');
  function setMenu(open) {
    document.body.classList.toggle('course-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent = open ? 'Close menu' : 'Course menu';
    if (open) document.querySelector('.preview-brand')?.focus();
  }
  menu.onclick = () => setMenu(!document.body.classList.contains('course-open'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !reference.open && document.body.classList.contains('course-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.querySelector('.reference-open').onclick = () => reference.showModal();
  reference.addEventListener('click',event => {
    if (event.target.closest('a[href^="#"]')) reference.close();
  },true);
})();
