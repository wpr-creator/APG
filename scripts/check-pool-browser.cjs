const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const practices = require('../pool-practices.json');
const extended = require('../pool-extended.json');
const base = process.env.APG_BASE_URL || 'https://blue.test/';
const scoreEndpoint = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?|$)/;

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const submitted = [];
    let recording = false;
    page.setDefaultTimeout(5000);
    await context.addInitScript(() => localStorage.setItem('apg-student-session-v1', JSON.stringify({
      token:'practice.synthetic', display:'Practice T.', period:'1A', expires: Date.now()+3600000
    })));
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== new URL(base).origin) return route.abort();
      const file = require('node:path').join(__dirname, '..', url.pathname);
      return require('node:fs').existsSync(file) ? route.fulfill({path:file}) : route.abort();
    });
    await context.route(scoreEndpoint, async route => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON();
        if (body.type === 'pool-score') submitted.push(body);
        return route.fulfill({json: {result: 'success'}});
      }
      return route.fulfill({json: {studentCheckIn:true, poolScores: recording}});
    });

    await context.route('**/content.json', route => route.fulfill({json: {periods: [
      {id: '1A', students: ['Practice T.', 'Another S.']},
      {id: '2B', students: ['Jordan E.']}
    ]}}));

    async function signIn() {
      assert(await page.locator('#pool-sign-in').isHidden());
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
    assert.match(await page.locator('#pool-identity').textContent(), /Practice T/);
    await signIn();
    await page.locator('#question').waitFor();
    assert.equal(await page.locator('body').getAttribute('data-view'), 'practice');
    assert(await page.locator('.cover').isHidden());
    const first = await page.locator('#question').textContent();
    const choices = await page.locator('#choices button').allTextContents();
    const correct = prompt => bank.find(question => question.prompt === prompt).correct;
    await page.getByRole('button', {name: correct(first), exact: true}).click();
    await page.reload();
    await page.locator('#linked-practice').waitFor();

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
    assert.equal(submitted[0].sessionToken, 'practice.synthetic');
    assert.deepEqual(submitted[0].answers, bank.map(question => question.correct), 'Retry sends the better pending score');

    await page.locator('#summary-change').click();
    await page.getByRole('radio', {name: /Extended Practice/}).check();
    await signIn();
    await finish(prompt => extended[id].find(question => question.prompt === prompt).correct);
    assert.match(await page.locator('#score-title').textContent(), /^5 of 5 correct/);
    assert.match(await page.locator('#score-status').textContent(), /Ungraded/);
    assert.equal(submitted.length, 1);

    await page.goto(new URL('reflecting-pool.html', base).href);
    await page.locator('#mixed-review summary').click();
    await page.locator('[name=unit][value="1"]').check();
    await page.locator('[name=unit][value="2"]').check();

    await signIn();
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({width, height: 900});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await finish(async () => page.locator('#choices button').first().textContent());
    assert.match(await page.locator('#score-status').textContent(), /Ungraded/);
    assert.equal(submitted.length, 1);
    const recallBanks = require('../pool-quick-recall.json');
    for (const [lesson, questions] of Object.entries(recallBanks)) {
      await page.goto(new URL('reflecting-pool.html?recall=' + lesson, base).href);
      await page.locator('#begin').waitFor();
      await page.waitForFunction(() => !document.querySelector('#begin').disabled);
      assert(await page.locator('#guest-practice').isHidden());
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
    console.log('Blue Book browser checks passed: sign-in, resume, results, pending best score, mix-and-match review, and responsive layouts.');
  } finally {
    await browser.close();
  }
}

run().catch(error => {console.error(error);process.exitCode = 1;});
