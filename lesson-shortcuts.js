(() => {
  const root = new URL('./', document.currentScript.src);
  const catalog = fetch(new URL('lesson-shortcuts.json', root), {cache: 'no-cache'}).then(response => {
    if (!response.ok) throw Error('Lesson shortcuts unavailable');
    return response.json();
  }).catch(() => ({}));
  window.APG_LESSON_SHORTCUTS = async settings => {
    const resources = (await catalog)[settings.currentLesson] || [];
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
})();
