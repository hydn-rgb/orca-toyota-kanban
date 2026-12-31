import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Load the panel's inline script with just enough DOM stubs to reach its pure helpers.
const html = readFileSync(new URL('../panel/index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1, 'panel/index.html should contain one inline script');
const window = {};
const document = { readyState: 'loading', addEventListener() {} };
new Function('window', 'document', scripts[0][1])(window, document);
const api = window.__toyotaKanban;
const demo = api.demoState();

test('demo KPI is computed from the 12 cards, not handwritten', () => {
  assert.deepEqual(demo.counts, { total_cards: 12, stalled: 4, active: 2, done: 6, avg_score: 6.4 });
  assert.deepEqual(api.computeCounts(demo.cards), demo.counts);
  assert.equal(demo.counts.stalled + demo.counts.active + demo.counts.done, demo.counts.total_cards);
  assert.deepEqual(
    ['stalled', 'active', 'done'].map((b) => demo.cards.filter((c) => c.bucket === b).length),
    [demo.counts.stalled, demo.counts.active, demo.counts.done]
  );
});

test('normalize ignores stale counts and keeps explain through a JSON roundtrip', () => {
  const stale = { counts: { total_cards: 99, stalled: 9, active: 9, done: 99, avg_score: 1 }, cards: demo.cards, steps: demo.steps };
  const fresh = api.normalize(JSON.parse(JSON.stringify(stale)));
  assert.deepEqual(fresh.counts, demo.counts);
  const exported = JSON.stringify(fresh);
  const reimported = api.parseImport(exported);
  assert.equal(reimported.cards.length, 12);
  assert.deepEqual(reimported.cards[1].explain, fresh.cards[1].explain);
  assert.deepEqual(reimported.counts, demo.counts);
});

test('normExplain keeps only known cause keys and string/{text,link} shapes', () => {
  const ex = api.normExplain({ root: { text: ' 根因 ', link: ' 链条 ' }, direct: ' 直因 ', junk: 'x', internal: { link: 'no text' } });
  assert.deepEqual(ex, { direct: '直因', root: { text: '根因', link: '链条' } });
  assert.equal(api.normExplain('nope'), null);
});

test('daily summary for demo data has date, stats and stalled titles', () => {
  const text = api.buildSummary(demo, new Date(2026, 11, 31));
  assert.match(text, /^2026-12-31 /);
  for (const part of ['总卡数 12', '停滞 4', '进行中 2', '完成 6', '均分 6.4',
    '旧文档与插件准入清理', '多模型交叉评审试点', '旧浏览器书签归档']) {
    assert.ok(text.includes(part), `summary should include ${part}`);
  }
  assert.ok(text.includes('date D-7'));
});

test('daily summary follows imported data; ISO dates get stalled days, others stay as-is', () => {
  const custom = api.normalize({ cards: [
    { id: 1, title: 'ISO 卡', date: '2026-12-20', status: 'stalled', bucket: 'stalled', score: 2, source: 'x' },
    { id: 2, title: '非 ISO 卡', date: 'D-3', status: 'stalled', bucket: 'stalled', score: 5, source: 'y' },
    { id: 3, title: '完成卡', date: 'D-1', status: 'done', bucket: 'done', score: 10, source: 'z' }
  ] });
  const text = api.buildSummary(custom, new Date(2026, 11, 31));
  assert.ok(text.includes('总卡数 3'));
  assert.ok(text.includes('停滞 2'));
  assert.ok(text.includes('完成 1'));
  assert.ok(text.includes('均分 5.7'));
  assert.ok(text.includes('ISO 卡') && text.includes('停滞 11 天'));
  assert.ok(text.includes('非 ISO 卡') && text.includes('date D-3'));
  assert.equal(text.includes('完成卡'), false, 'summary lists stalled cards only');
});

test('parseImport rejects invalid JSON and card-less input with readable errors', () => {
  assert.throws(() => api.parseImport('{bad'), /不是有效的 JSON/);
  assert.throws(() => api.parseImport('null'), /cards/);
  assert.throws(() => api.parseImport('{}'), /cards/);
  assert.throws(() => api.parseImport('{"cards":[]}'), /cards/);
  const one = api.parseImport(JSON.stringify({ cards: [{ id: 7, title: '带解释', status: 'active', score: 8, direct: 'd', root: 'r', explain: { root: { text: '自定义术语', link: '理由链' } } }] }));
  assert.equal(one.cards.length, 1);
  assert.equal(one.cards[0].explain.root.text, '自定义术语');
  assert.deepEqual(one.counts, { total_cards: 1, stalled: 0, active: 1, done: 0, avg_score: 8 });
});

test('panel makes no network calls', () => {
  assert.equal(/fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(html), false);
});
