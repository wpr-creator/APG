// Keep the original order for checkpoints that stored positions instead of keys.
export function lessonCards(original, supplement, key) {
  const cards = original.map(q => ({
    ...q, choices: [...q.choices, q.harrisonDistractor], legacy: true,
    topic: supplement?.originalTopics[key(q.prompt)]
  }));
  return [...cards, ...(supplement?.cards || [])].map(q => ({...q, key: key(q.prompt)}));
}

export function restoreCards(bank, remaining) {
  const byKey = new Map(bank.map(card => [card.key, card]));
  return remaining.map(item => {
    if (!Array.isArray(item)) return byKey.get(item);
    const [index, prefix] = item;
    return bank[index]?.prompt.startsWith(prefix) ? bank[index] : null;
  });
}

// Draw from unplayed cards only. Prefer the same answer or a closely related contrast.
export function revisit(deck, missed) {
  if (!missed.topic) return;
  let best = -1, bestScore = -1;
  deck.forEach((card, i) => {
    if (card.topic !== missed.topic) return;
    const score = (card.correct === missed.correct ? 5 : 0)
      + card.choices.filter(choice => missed.choices.includes(choice)).length;
    if (score > bestScore) { best = i; bestScore = score; }
  });
  if (best < 0) return;
  const [related] = deck.splice(best, 1);
  deck.splice(Math.max(0, deck.length - 3), 0, related);
}

export function topicRows(cards, results, topics) {
  return Object.entries(topics).flatMap(([topic, label]) => {
    const group = cards.filter(card => card.topic === topic);
    if (!group.length) return [];
    const tried = group.filter(card => results[card.key] !== undefined);
    const right = tried.filter(card => results[card.key] === 1).length;
    return [{topic, label, right, tried: tried.length, total: group.length}];
  });
}
