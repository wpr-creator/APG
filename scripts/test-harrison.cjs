const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const data = require('../harrison-recall.json');
const original = require('../pool-quick-recall.json');
const source = fs.readFileSync(require.resolve('../harrison-briefing.js'), 'utf8');
const key = vm.runInNewContext('(' + source.match(/function promptKey[^]*?\n}/)[0] + ')');

(async () => {
  const {lessonCards, restoreCards, revisit, topicRows} = await import('../harrison-decks.js');
  const cards = [];
  for (const [lesson, extra] of Object.entries(data.lessons)) {
    const set = lessonCards(original[lesson], extra, key);
    assert(set.length >= 40);
    for (const q of set) {
      assert(data.topics[q.topic] && q.topic[0] === lesson[0], q.prompt);
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices.map(s => s.trim().toLowerCase())).size, 4);
      assert(q.choices.every(c => c.trim()) && q.choices.includes(q.correct));
    }
    cards.push(...set);
  }
  assert.equal(new Set(cards.map(c => c.key)).size, cards.length);
  assert.equal(topicRows(cards, {}, data.topics).length, 24);
  for (const unit of ['1','2']) {
    const all = cards.filter(c => c.topic[0] === unit);
    const bank = [...all.filter(c => c.legacy), ...all.filter(c => !c.legacy)];
    const old = bank.filter(c => c.legacy);
    assert.deepEqual(restoreCards(bank, old.map((c,i) => [i,c.prompt.slice(0,40)])), old);
    assert.deepEqual(restoreCards(bank, bank.map(c => c.key)), bank);
    const missed = bank.pop();
    const before = new Set(bank);
    revisit(bank, missed);
    assert.equal(bank.at(-4).topic, missed.topic);
    assert.deepEqual(new Set(bank), before);
    assert.equal(bank.length, before.size);
    const results = {[missed.key]: 0};
    assert.equal(topicRows([missed], results, data.topics)[0].tried, 1);
    results[missed.key] = 1;
    const row = topicRows([missed], results, data.topics)[0];
    assert.equal(row.right, 1);
    assert.equal(row.tried, 1);
    console.log('Unit', unit, all.length, 'cards verified');
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
