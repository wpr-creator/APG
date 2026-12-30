// A single fresh request per navigation. Never persist lesson locks or exit tickets.
if (typeof document !== 'undefined' && document.currentScript?.src) {
  const settingsURL = new URL('site-content.json', document.currentScript.src);
  let pending;
  window.loadCourseSettings = () => pending ??= fetch(settingsURL, {cache:'no-store'})
    .then(response => {
      if (!response.ok) throw Error('Course availability could not be loaded.');
      return response.json();
    }).catch(error => { pending = undefined; throw error; });
}
