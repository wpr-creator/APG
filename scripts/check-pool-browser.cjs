const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const practices = require('../pool-practices.json');
const extended = require('../pool-extended.json');
const base = process.env.APG_BASE_URL || 'http://127.0.0.1:8765/';
const scoreEndpoint = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?|$)/;

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--enable-unsafe-webgpu']
  });
  try {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const submitted = [];
    let recording = false;
    await context.route(scoreEndpoint, async route => {
      if (route.request().method() === 'POST') {
        submitted.push(route.request().postDataJSON());
        return route.fulfill({json: {result: 'success'}});
      }
      return route.fulfill({json: {poolScores: recording}});
    });

    await context.route('**/content.json', route => route.fulfill({json: {periods: [
      {id: '1A', students: ['Practice T.', 'Another S.']},
      {id: '2B', students: ['Jordan E.']}
    ]}}));

    async function signIn() {
      await page.locator('#period').selectOption('1A');
      await page.locator('#student').selectOption('Practice T.');
      await page.locator('#begin').click();
    }

    async function finish(choose) {
      while (await page.locator('#practice').isVisible()) {
        const label = await choose(await page.locator('#question').textContent());
        await page.getByRole('button', {name: label, exact: true}).click();
        await page.locator('#next').click();
      }
    }

    const id = 'unit2-topic-23-concept-practice';
    const bank = practices[id];
    const direct = new URL('unit2-topic-23-concept-practice.html', base).href;
    await page.goto(direct);
    await page.waitForURL('**/reflecting-pool.html?practice=' + id);
    await page.locator('#linked-practice').waitFor();
    assert.match(await page.locator('#linked-practice').textContent(), /Lesson 2.2/);
    assert(await page.locator('#practice').isHidden());
    assert.equal(await page.locator('body').getAttribute('data-view'), 'memorial');
    assert.equal(await page.locator('#ambient-sound').getAttribute('aria-pressed'), 'true');
    await page.locator('#ambient-sound').click();
    assert(await page.locator('#student').isDisabled());
    await page.locator('#period').selectOption('1A');
    assert.deepEqual(await page.locator('#student option').allTextContents(),
      ['Choose your name', 'Practice T.', 'Another S.']);
    await page.locator('#student').selectOption('Practice T.');
    await page.locator('#period').selectOption('2B');
    assert.equal(await page.locator('#student').inputValue(), '');
    assert(await page.locator('#begin').isDisabled());
    assert.deepEqual(await page.locator('#student option').allTextContents(),
      ['Choose your name', 'Jordan E.']);
    await page.locator('#student').selectOption({label: 'Jordan E.'});
    assert.equal(await page.locator('#student').inputValue(), 'Jordan E.');
    await signIn();
    await page.locator('#question').waitFor();
    assert.equal(await page.locator('body').getAttribute('data-view'), 'pool');
    assert(await page.locator('.scene-title').isHidden());
    const first = await page.locator('#question').textContent();
    const choices = await page.locator('#choices button').allTextContents();
    const correct = prompt => bank.find(question => question.prompt === prompt).correct;
    await page.getByRole('button', {name: correct(first), exact: true}).click();
    await page.reload();
    await page.locator('#linked-practice').waitFor();
    assert.equal(await page.locator('#ambient-sound').getAttribute('aria-pressed'), 'false');
    await signIn();
    await page.locator('#feedback').waitFor();
    assert.equal(await page.locator('#question').textContent(), first);
    assert.deepEqual(await page.locator('#choices button').allTextContents(), choices);
    await page.locator('#next').click();
    await finish(correct);
    assert.match(await page.locator('#score-title').textContent(), new RegExp(`^${bank.length} of ${bank.length} correct.*100%`));
    await page.locator('#retry-score').waitFor();
    assert.equal(submitted.length, 0);

    recording = true;
    await page.locator('#retake').click();
    const deck = [];
    await finish(prompt => {
      deck.push(prompt);
      return bank.find(question => question.prompt === prompt).choices.find(choice => choice !== correct(prompt));
    });
    assert.equal(deck.length, bank.length);
    assert.equal(new Set(deck).size, bank.length);
    await page.waitForFunction(() => document.querySelector('#score-status').textContent.includes('highest'));
    assert.equal(submitted.length, 1);
    assert.equal(submitted[0].lesson, '2.2');
    assert.equal(submitted[0].period, '1A');
    assert.equal(submitted[0].name, 'Practice T.');
    assert.deepEqual(submitted[0].answers, bank.map(question => question.correct), 'Retry sends the better pending score');

    await page.locator('#summary-change').click();
    await page.getByRole('radio', {name: /Extended Practice/}).check();
    await signIn();
    await finish(prompt => extended[id].find(question => question.prompt === prompt).correct);
    assert.match(await page.locator('#score-title').textContent(), /^5 of 5 correct/);
    assert.match(await page.locator('#score-status').textContent(), /not sent/);
    assert.equal(submitted.length, 1);

    await page.goto(new URL('reflecting-pool.html', base).href);
    await page.locator('[name=unit][value="3"]').check();
    await page.locator('[name=unit][value="5"]').check();
    assert.match(await page.locator('#availability').textContent(), /Choose your period/);
    await signIn();
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({width, height: 900});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await finish(async () => page.locator('#choices button').first().textContent());
    assert.match(await page.locator('#score-status').textContent(), /not sent/);
    assert.equal(submitted.length, 1);
    const recallBanks = require('../pool-quick-recall.json');
    for (const [lesson, questions] of Object.entries(recallBanks)) {
      await page.goto(new URL('reflecting-pool.html?recall=' + lesson, base).href);
      await page.locator('#begin').waitFor();
      await page.waitForFunction(() => !document.querySelector('#begin').disabled);
      assert(await page.locator('#student-fields').isHidden());
      assert.match(await page.locator('#availability').textContent(), new RegExp(Math.min(10, questions.length) + ' questions'));
    }
    const recall = recallBanks['2.5'];
    await page.locator('#begin').click();
    await page.locator('#question').waitFor();
    const recallFirst = await page.locator('#question').textContent();
    const wrong = recall.find(q => q.prompt === recallFirst).choices.find(value => value !== recall.find(q => q.prompt === recallFirst).correct);
    await page.getByRole('button', {name: wrong, exact: true}).click();
    await page.reload();
    await page.locator('#begin').click();
    assert.equal(await page.locator('#question').textContent(), recallFirst);
    await page.locator('#next').click();
    const seen = new Set([recallFirst]);
    await finish(prompt => {
      seen.add(prompt);
      return recall.find(question => question.prompt === prompt).correct;
    });
    assert.equal(seen.size, Math.min(10, recall.length), 'Each Quick Recall round samples unique lesson questions');
    assert.match(await page.locator('#score-status').textContent(), /ungraded/);
    await page.locator('#retry-missed').click();
    assert.equal(await page.locator('#question').textContent(), recallFirst);
    assert.match(await page.locator('#progress').textContent(), /1 of 1/);
    await finish(prompt => recall.find(question => question.prompt === prompt).correct);
    await page.locator('#retake').click();
    assert.match(await page.locator('#progress').textContent(), /1 of 10$/);
    assert.equal(submitted.length, 1, 'Quick Recall never posts a grade');
    assert.deepEqual(errors, []);
    console.log('Pool browser checks passed: sign-in, resume, results, pending best score, mix-and-match review, and responsive layouts.');
  } finally {
    await browser.close();
  }
}

run().catch(error => {console.error(error);process.exitCode = 1;});
