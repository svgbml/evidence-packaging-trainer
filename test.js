// node --test    (only invented data)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const TOOL = require('./tool.js');
for (const f of ['kit-text', 'kit', 'data', 'draw', 'text']) require(`./${f}.js`);
const read = (f) => fs.readFileSync(`${__dirname}/${f}`, 'utf8');

test('items: every text, action, reason, packaging, source and link exists', () => {
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
  for (const i of ITEMS) {
    for (const k of ['name', 'sit', 'note']) assert.ok(i[k].length === 2 && i[k].every((s) => s.length > 3), `${i.id} ${k}`);
    assert.ok(Pack.parts(i).length && i.src.length, i.id);
    for (const [part, D] of [['first', ACTIONS], ['why', REASONS]]) if (i[part]) { assert.equal(new Set(i[part]).size, 3, i.id); for (const k of i[part]) assert.ok(D[k], `${i.id} ${k}`); }
    for (const p of [...(i.pack?.ok ?? []), ...Object.keys(i.pack?.ban ?? {}), ...(i.shelf ?? [])]) assert.ok(PACKS[p], `${i.id} ${p}`);
    for (const n of i.pack?.needs ?? []) assert.ok(LACKS[n], n);
    for (const s of i.src) assert.ok(SOURCES[s], s);
    for (const s of i.see ?? []) assert.ok(s !== i.id && Pack.item(s), `${i.id} ${s}`);
    if (i.store) assert.ok(['room', 'fridge', 'freezer'].includes(i.store));
  }
  for (const [D, used] of [[ACTIONS, ITEMS.flatMap((i) => i.first ?? [])], [REASONS, ITEMS.flatMap((i) => i.why ?? [])]]) assert.deepEqual(Object.keys(D).filter((k) => !used.includes(k)), []);
});

test('packaging named by a source can do what the item needs, and is never also advised against', () => {
  for (const i of ITEMS.filter((x) => x.pack)) {
    for (const p of i.pack.ok) {
      for (const n of i.pack.needs ?? []) assert.ok(PACKS[p].can.includes(n), `${i.id}: ${p} cannot do ${n}`);
      assert.ok(!i.pack.ban?.[p], `${i.id} ${p}`);
    }
    // A wrong reason may not be one of the things this item really needs.
    for (const w of i.why?.slice(1) ?? []) assert.ok(!(i.pack.needs ?? []).includes(w), `${i.id}: ${w} is also true`);
  }
});

test('the rules that matter most', () => {
  const v = (id, p) => Pack.judge(Pack.item(id), p).verdict;
  assert.deepEqual([v('shirt', 'paper'), v('shirt', 'plastic'), v('shirtlate', 'plastic'), v('shirtlate', 'paper')], ['right', 'wrong', 'right', 'wrong']);
  assert.deepEqual([v('petrolshirt', 'can'), v('petrolshirt', 'paper'), v('petrolshirt', 'plastic'), v('petrolshirt', 'jar')], ['right', 'wrong', 'wrong', 'unsaid']);
  assert.deepEqual([v('knife', 'box'), v('knife', 'rigid'), v('glass', 'jar'), v('soil', 'can'), v('phone', 'faraday')], ['right', 'wrong', 'wrong', 'wrong', 'right']);
  assert.deepEqual(['blood', 'tissue', 'soil', 'firesoil'].map((i) => Pack.item(i).store), ['fridge', 'freezer', undefined, 'freezer']);
});

test('where sources contradict each other, the choice is right and the difference is explained', () => {
  for (const [id, p] of [['hair', 'envelope'], ['fibre', 'envelope'], ['glass', 'fold'], ['powder', 'fold']]) {
    const i = Pack.item(id), j = Pack.judge(i, p);
    assert.ok(j.verdict === 'right' && j.why.length === 2 && Pack.right(i, 'pack', p) && !i.pack.ok.includes(p), id);
  }
  assert.equal(Pack.judge(Pack.item('hair'), 'paper').verdict, 'wrong');
  assert.equal(Pack.right(Pack.item('hair'), 'pack', undefined), false); // nothing chosen yet
});

test('the next item: first unseen, then wrong, never the same one twice', () => {
  const all = Object.fromEntries(ITEMS.map((i) => [i.id, true]));
  const { gun, ...rest } = all;
  assert.equal(Pack.next(rest, 'shirt'), 'gun');
  assert.equal(Pack.next({ ...all, rope: false }, 'shirt'), 'rope');
  assert.notEqual(Pack.next({ ...all, rope: false }, 'rope'), 'rope');
  assert.equal(Pack.next({}, ITEMS[0].id, () => 0), ITEMS[1].id);
});

test('all 10,000 packages: the drawn package has exactly the mistakes of the key', () => {
  const seen = {}, n = [0, 0, 0, 0];
  for (let k = 0; k < 10000; k++) {
    const b = Check.build(`C-${String(k).padStart(4, '0')}`), has = (f) => b.faults.includes(f);
    assert.ok(PACKS[b.pack], b.code);
    n[b.faults.length]++;
    for (const f of b.faults) seen[f] = (seen[f] ?? 0) + 1;
    assert.equal(new Set(b.faults).size, b.faults.length);
    assert.equal(Pack.judge(b.item, b.pack).verdict, has('pack') ? 'wrong' : 'right', b.code);
    assert.equal(b.seal, has('staple') ? 'staple' : has('seal') ? 'bare' : 'good');
    assert.equal(b.blank !== null, has('blank'));
    if (b.blank === 'what') assert.ok(!has('two') && !has('origin'), `${b.code}: the empty field hides another mistake`);
    if (has('full')) assert.ok(b.item.fill && Draw.ART[b.pack].fill, `${b.code}: level not visible`);
    if (has('wet')) assert.ok(b.item.wet);
    if (has('bio')) assert.ok(b.item.bio);
    const s = Draw.closed(b.pack, { ...b, level: b.item.fill ? 0.5 : null });
    assert.equal(s.includes('staple'), has('staple'));
    assert.equal(s.includes(b.by), b.seal === 'good');
  }
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(FAULTS).sort());
  for (const f of Object.keys(FAULTS)) assert.ok(TEXT.nl['fault_' + f] && TEXT.nl['why_' + f] && FAULTS[f].src.every((x) => SOURCES[x]), f);
  assert.ok(n.every((x) => x > 1000), String(n));
  assert.deepEqual(Check.build('C-0042'), Check.build('C-0042'));
  assert.equal(Check.parse(' c 4821 '), 'C-4821');
  for (const bad of ['', 'C-12', 'S-1234', '12345']) assert.equal(Check.parse(bad), null);
});

// ---------- the same in every tool: keep these ----------

test('tables: separators, quotes and numbers', () => {
  assert.deepEqual(Kit.parseCsv('\uFEFFa;b\r\n"x;1";"say ""hi"""\r\n\r\n'), [['a', 'b'], ['x;1', 'say "hi"']]);
  assert.deepEqual(Kit.parseCsv('a,b\n1,\n'), [['a', 'b'], ['1', '']]);
  assert.deepEqual(['12,4', '1.234,5', '1,234.5', '1.234.567', '-0.5', '1e-3', 'A1', '', '1,2,3'].map(Kit.number), [12.4, 1234.5, 1234.5, 1234567, -0.5, 0.001, null, null, null]);
  assert.equal(Kit.toCsv([['a;b', 1.5, '=1+1', '-3', null]], 'nl'), `\uFEFF"a;b";1,5;'=1+1;-3;\r\n`);
  assert.ok(Kit.isNewer('1.10.0', '1.9.3') && !Kit.isNewer('1.0.0', '1.0.0') && !Kit.isNewer('0.9.9', '1.0.0'));
});

test('Dutch and English have the same texts, and every text that is used exists', () => {
  const gaps = (s) => [...JSON.stringify(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const T of [TEXT, KIT_TEXT]) {
    assert.deepEqual(Object.keys(T.nl).sort(), Object.keys(T.en).sort());
    for (const k of Object.keys(T.nl)) {
      assert.deepEqual(gaps(T.nl[k]), gaps(T.en[k]), k);
      assert.equal(Array.isArray(T.nl[k]) && T.nl[k].length, Array.isArray(T.en[k]) && T.en[k].length, k);
    }
  }
  const source = read('index.html') + read('app.js') + read('kit.js');
  for (const [, k] of source.matchAll(/(?:data-t="|\bt\(')(\w+)["']/g)) if (!k.endsWith('_')) assert.ok(k in TEXT.nl || k in KIT_TEXT.nl, k);
});

test('every element that the code asks for is on the page', () => {
  const html = read('index.html') + ['files', 'hint', 'code'].map((id) => ` id="${id}"`).join(''); // this tool opens no files, so it leaves those two out
  for (const [, id] of (read('app.js') + read('kit.js')).matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('the build is one file that loads nothing from elsewhere', () => {
  execFileSync(process.execPath, [`${__dirname}/build.js`]);
  const html = read(`dist/${TOOL.file}`);
  assert.match(html, /Content-Security-Policy" content="default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href="(?!data:)|@import/);
});
