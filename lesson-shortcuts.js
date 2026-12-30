(() => {
  const root = new URL('./', document.currentScript.src);
  let catalog;
  const loadCatalog = () => catalog ??= fetch(new URL('lesson-shortcuts.json?v=r31d50719c2ce', root), {cache: 'no-cache'}).then(response => {
    if (!response.ok) throw Error('Lesson shortcuts unavailable');
    return response.json();
  }).catch(() => ({}));
  window.APG_LESSON_SHORTCUTS = async settings => {
    const resources = (await loadCatalog())[settings.currentLesson] || [];
    return resources.flatMap(({id, label, url}) => {
      const scheduled = Date.parse(settings.assignmentUnlockAt?.[id] || '');
      const needsUnlock = settings.currentUnit === 'gov-1' || label === 'Concept Practice';
      if (needsUnlock && !settings.assignmentUnlocks?.[id] && !(scheduled <= Date.now())) return [];
      try {
        const destination = new URL(settings.assignmentUrls?.[id] ?? url, root);
        if (!['http:', 'https:'].includes(destination.protocol)) return [];
        return [{label, url: destination.href, lesson: settings.currentLesson}];
      } catch { return []; }
    });
  };
  window.APG_RENDER_LESSON_SHORTCUTS = async (panel, settings) => {
    const links = await window.APG_LESSON_SHORTCUTS(settings);
    const list = panel.querySelector('.classroom-shortcuts-list');
    list.replaceChildren(...links.map(({label, url}) => {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = url;
      if (label === 'Concept Practice') link.className = 'classroom-practice';
      return link;
    }));
    list.hidden = !links.length;
    return links.length;
  };
})();
