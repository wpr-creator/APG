  function addGlossaryEntry(term, symbol, definition, reference, unitIds, canonical = false) {
    const key = term.trim().toLowerCase();
    const existing = glossaryEntries.get(key);
    if (existing) {
      // The full glossary is authoritative; legacy quick-reference wording
      // must not override it when students browse All units.
      if (canonical && !existing.canonical) {
        existing.definition = definition;
        existing.canonical = true;
      }
      unitIds.forEach(unitId => {
        existing.units.add(unitId);
        existing.definitions.set(unitId, definition);
      });
      reference.split(" · ").filter(Boolean).forEach(item => existing.references.add(item));
      return;
    }
    glossaryEntries.set(key, {
      term,
      symbol: symbol || term.trim().charAt(0).toUpperCase(),
      definition,
      canonical,
      units: new Set(unitIds),
      definitions: new Map(unitIds.map(unitId => [unitId, definition])),
      references: new Set(reference.split(" · ").filter(Boolean))
    });
  }

  (data.words || []).forEach(word => {
    addGlossaryEntry(word[0], word[1], word[2], word[3], [word[4]]);
  });
  glossaryUnits.forEach((unit, unitIndex) => {
    Object.entries(unit.groups || {}).forEach(([group, entries]) => entries.forEach(entry => {
      // The 2026 College Board framework renumbered and split many topics.
      // Group labels stay useful to students without surfacing stale topic IDs.
      const references = group;
      addGlossaryEntry(entry[0], "", entry[1], references, [`gov-${unitIndex + 1}`], true);
    }));
  });
  const glossaryWords = Array.from(glossaryEntries.values())
    .map(entry => [entry.term, entry.symbol, entry.definition, Array.from(entry.references).join(" · "), Array.from(entry.units), Object.fromEntries(entry.definitions)])
    .sort((left, right) => left[0].replace(/^(?:a|an|the)\s+/i, "").localeCompare(right[0].replace(/^(?:a|an|the)\s+/i, ""), "en", { sensitivity: "base" }));
  function glossaryDefinition(word) {
    return glossaryFilter !== "all" ? word[5]?.[glossaryFilter] || word[2] : word[2];
  }
  const unit2BranchGroups = {
    congress: ["Congress", "Representation and Legislative Roles"],
    presidency: ["The Presidency"],
    bureaucracy: ["The Federal Bureaucracy"],
    courts: ["The Federal Courts"],
    interbranch: ["Separation of Powers and Checks and Balances"]
  };

  // Build a tool only on first use. Keep its DOM and work across hash navigation.
