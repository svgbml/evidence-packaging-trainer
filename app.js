'use strict';
// The screen. kit.js supplies $, el, t, recall, remember and start.
const L = (pair) => pair[lang === 'nl' ? 0 : 1];
const svg = (html, className) => { const d = el('div', { className }); d.innerHTML = html; return d; };
const button = (text, onclick, props = {}) => el('button', { type: 'button', onclick, ...props }, text);
let mode = recall('mode', 'pack'), item = null, given = {}, done = false, order = {};
let box = null, ticks = new Set(), checked = false, query = '';

// ---------- packing ----------
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function openItem(id) {
  item = Pack.item(id); given = {}; done = false;
  order = { first: shuffle(item.first ?? []), why: shuffle(item.why ?? []), pack: item.shelf ?? Object.keys(PACKS), store: ['room', 'fridge', 'freezer'] };
  remember('last', id);
}
const word = (part, k) => (part === 'first' ? L(ACTIONS[k]) : part === 'why' ? L(REASONS[k]) : part === 'pack' ? PACKS[k][lang] : t('store_' + k));
const names = (list) => { const n = list.map((p) => PACKS[p][lang]); return n.length > 1 ? n.slice(0, -1).join(', ') + t('or') + n.at(-1) : n[0]; };
const best = (part) => (part === 'pack' ? names(item.pack.ok) : word(part, part === 'store' ? item.store : item[part][0]));
const ask = (part) => t(part === 'why' && !item.pack ? 'askWhyStore' : { first: 'askFirst', pack: 'askPack', why: 'askWhy', store: 'askStore' }[part]);

function question(part) {
  const options = order[part].map((k) => {
    const input = el('input', { type: 'radio', name: part, value: k, checked: given[part] === k, disabled: done, onchange: () => { given[part] = k; renderLabel(); } });
    const mark = !done ? '' : Pack.right(item, part, k) ? ' right' : given[part] === k ? ' wrong' : '';
    return el('label', { className: 'option' + mark }, input, part === 'pack' ? svg(Draw.small(k), 'art') : '', el('span', {}, word(part, k)));
  });
  return el('fieldset', { className: part === 'pack' ? 'shelf' : 'choice' }, el('legend', {}, ask(part)), el('div', {}, ...options));
}
function feedback(part) {
  const k = given[part], ok = Pack.right(item, part, k);
  if (ok) { const j = part === 'pack' && Pack.judge(item, k); return j && j.why ? [el('p', {}, `${L(j.why)} ${t('named', { a: best(part) })}`)] : []; }
  if (part !== 'pack') return [el('p', {}, t('rightIs', { a: best(part) }))];
  const j = Pack.judge(item, k);
  return [el('p', {}, `${j.why ? L(j.why) : t('unsaid')} ${t('named', { a: best(part) })}`)];
}
function renderLabel() {
  const parts = Pack.parts(item), ready = parts.every((p) => given[p]), n = parts.filter((p) => Pack.right(item, p, given[p])).length;
  const rows = parts.map((p) => el('div', { className: 'field' + (done ? Pack.right(item, p, given[p]) ? ' good' : ' bad' : '') },
    el('dt', {}, t('f_' + p)), el('dd', {}, given[p] ? el('p', {}, word(p, given[p]), done ? el('b', {}, ` ${t(Pack.right(item, p, given[p]) ? 'yes' : 'no')}`) : '') : el('p', { className: 'open' }, t('open')), ...(done ? feedback(p) : []))));
  const out = [el('h2', {}, t('label')), el('dl', {}, el('div', { className: 'field' }, el('dt', {}, t('trace')), el('dd', {}, L(item.name))), ...rows)];
  if (!done) out.push(button(t('seal'), sealItem, { className: 'act', disabled: !ready, id: 'go' }));
  else {
    out.push(el('p', { className: 'tapeStrip', id: 'verdict', tabIndex: -1 }, n === parts.length ? t('allRight') : t('score', { n, total: parts.length })),
      el('h3', {}, t('explain')), el('p', {}, L(item.note)), sourceLine(item.src),
      el('div', { className: 'row' }, button(t('next'), () => { openItem(Pack.next(recall('items', {}), item.id)); render(); toTop(); }, { className: 'act', id: 'go' }), button(t('again'), () => { openItem(item.id); render(); toTop(); })));
    if (item.see) out.push(el('div', { className: 'see' }, el('span', {}, t('compare')), ...item.see.map((id) => button(L(Pack.item(id).name), () => { openItem(id); render(); toTop(); }, { className: 'link' }))));
  }
  $('main').querySelector('.label').replaceChildren(...out);
}
const sourceLine = (keys) => el('p', { className: 'sources' }, `${t('from')}: `, ...keys.flatMap((k, i) => [i ? ', ' : '', el('a', { href: SOURCES[k][1], target: '_blank', rel: 'noreferrer', title: SOURCES[k][0] }, SOURCES[k][0].split(':')[0])]));
function sealItem() {
  done = true;
  const all = recall('items', {});
  all[item.id] = Pack.parts(item).every((p) => Pack.right(item, p, given[p]));
  remember('items', all);
  render();
  $('main').querySelector('#verdict').focus({ preventScroll: true });
  $('main').querySelector('.label').scrollIntoView({ block: 'nearest' });
}
const toTop = () => { scrollTo(0, 0); $('main').querySelector('h2').focus({ preventScroll: true }); };
function viewPack() {
  if (!item) openItem(Pack.next(recall('items', {}), recall('last')));
  const n = Object.values(recall('items', {})).filter(Boolean).length;
  $('main').replaceChildren(
    el('section', { className: 'bench' },
      el('p', { className: 'count' }, t('progress', { n, total: ITEMS.length })),
      el('h2', { className: 'thing', tabIndex: -1 }, L(item.name)), el('p', { className: 'sit' }, L(item.sit)),
      ...Pack.parts(item).map(question)),
    el('section', { className: 'label' }));
  renderLabel();
}

// ---------- inspecting ----------
function openBox(code) { box = Check.build(code); ticks = new Set(); checked = false; }
function boxFields() {
  const { item: i, faults } = box, has = (f) => faults.includes(f), name = L(i.name);
  const what = has('two') ? t('twoText', { x: name }) : name;
  const state = i.wet ? (has('wet') ? 's_wet' : 's_dried') : ['petrolshirt', 'carpet', 'firesoil'].includes(i.id) ? 's_asis' : { mushroom: 's_fresh', petrol: 's_liquid' }[i.id] ?? 's_dry';
  const rows = { caseNo: box.caseNo, itemNo: box.itemNo, what: has('origin') ? t('originText', { x: what }) : what };
  if (box.blank) rows[box.blank] = null;
  return [...Object.entries(rows), ['f_pack', PACKS[box.pack][lang]], ['state', t(state)], ...(i.fill ? [['filled', t(has('full') ? 'l_full' : 'l_ok')]] : []),
    ['closedWith', t('c_' + box.seal)], ['sign', t(i.bio && !has('bio') ? 'signBio' : 'signNone')]];
}
function viewCheck() {
  if (!box) openBox(Check.newCode());
  const { item: i, faults, pack } = box;
  const level = i.fill ? (faults.includes('full') ? 1 : 0.5) : null;
  const list = Object.keys(FAULTS).map((f) => {
    const real = faults.includes(f), on = ticks.has(f), verdict = !checked ? null : real ? (on ? 'faultYes' : 'faultMissed') : on ? 'faultNot' : null;
    const why = f === 'pack' && real ? t('why_pack', { p: PACKS[pack][lang], why: L(Pack.judge(i, pack).why), a: names(i.pack.ok) }) : t('why_' + f);
    return el('li', { className: verdict ? (verdict === 'faultYes' ? 'good' : 'bad') : '' },
      el('label', { className: 'tick' }, el('input', { type: 'checkbox', value: f, checked: on, disabled: checked, onchange: (e) => { if (e.target.checked) ticks.add(f); else ticks.delete(f); } }), el('span', {}, t('fault_' + f), verdict ? el('b', {}, ` ${t(verdict)}`) : '')),
      checked && real ? el('p', {}, why) : '', checked && real ? sourceLine(f === 'pack' ? i.src : FAULTS[f].src) : '');
  });
  const good = checked && faults.length === ticks.size && faults.every((f) => ticks.has(f));
  const code = el('input', { type: 'text', id: 'code', value: box.code, maxLength: 9, autocomplete: 'off', spellcheck: false });
  const form = el('form', { id: 'codeForm', onsubmit: (e) => { e.preventDefault(); const c = Check.parse(code.value); if (c) { openBox(c); render(); } else $('status').textContent = t('badCode'); } }, el('label', { htmlFor: 'code' }, t('code')), code, el('button', {}, t('openCode')));
  $('main').replaceChildren(
    el('section', { className: 'bench parcel' }, svg(Draw.closed(pack, { ...box, level, bio: i.bio && !faults.includes('bio') }), 'art big'),
      el('div', { className: 'label' }, el('h2', {}, t('label')), el('dl', {}, ...boxFields().map(([k, v]) => el('div', { className: 'field' }, el('dt', {}, t(k)), el('dd', { className: v === null ? 'open' : '' }, v ?? t('empty'))))))),
    el('section', { className: 'inspect' }, el('h2', { tabIndex: -1 }, t('checkTitle')), el('p', { className: 'dim' }, t('checkHow')),
      checked ? el('p', { className: 'tapeStrip', id: 'verdict', tabIndex: -1 }, t(good ? (faults.length ? 'checkGood' : 'checkNone') : 'checkBad')) : '',
      el('ul', { className: 'faults' }, ...list),
      el('div', { className: 'row' }, checked ? button(t('nextPack'), () => { openBox(Check.newCode()); render(); scrollTo(0, 0); $('main').querySelector('.inspect h2').focus({ preventScroll: true }); }, { className: 'act', id: 'go' })
        : button(t('checkButton'), () => {
          checked = true;
          const r = recall('checks', [0, 0]), ok = faults.length === ticks.size && faults.every((f) => ticks.has(f));
          remember('checks', [r[0] + ok, r[1] + 1]);
          render(); $('main').querySelector('#verdict').focus();
        }, { className: 'act', id: 'go' }), form)));
}

// ---------- looking up ----------
function viewList() {
  const input = el('input', { type: 'search', id: 'search', value: query, ariaLabel: t('search'), placeholder: t('search'), oninput: () => { query = input.value; fill(); } });
  const hits = el('div', { className: 'cards' });
  const fill = () => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = ITEMS.filter((i) => {
      const text = [L(i.name), L(i.sit), L(i.note), ...(i.pack?.ok ?? []).map((p) => PACKS[p][lang]), i.first && L(ACTIONS[i.first[0]]), i.store && t('store_' + i.store)].join(' ').toLowerCase();
      return words.every((w) => text.includes(w));
    });
    hits.replaceChildren(...(found.length ? found.map((i) => el('article', {}, el('h3', {}, L(i.name)),
      el('dl', {}, ...[['f_first', i.first && L(ACTIONS[i.first[0]])], ['f_pack', i.pack && names(i.pack.ok)], ['f_why', i.why && L(REASONS[i.why[0]])], ['f_store', i.store && t('store_' + i.store)]].filter(([, v]) => v).map(([k, v]) => el('div', { className: 'field' }, el('dt', {}, t(k)), el('dd', {}, v)))),
      el('p', {}, L(i.note)), sourceLine(i.src), button(t('practise'), () => { openItem(i.id); go('pack'); }, { ariaLabel: `${t('practise')}: ${L(i.name)}` }))) : [el('p', {}, t('noHits'))]));
  };
  $('main').replaceChildren(el('section', { className: 'lookup' }, input, hits));
  fill();
}

function go(m) { mode = m; remember('mode', m); render(); scrollTo(0, 0); }
function render() {
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-current', b.dataset.mode === mode));
  $('status').textContent = '';
  $('main').className = mode;
  $('rules').replaceChildren(...TEXT[lang].rules.map((x) => el('li', {}, x)));
  $('sources').replaceChildren(...Object.values(SOURCES).map(([name, url]) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noreferrer' }, name))));
  const items = Object.values(recall('items', {})), [c, d] = recall('checks', [0, 0]);
  $('results').textContent = t('resultsText', { a: items.filter(Boolean).length, b: items.length, c, d });
  showProgress($('results'), [[...bothNames('modePack'), items.filter(Boolean).length, items.length], [...bothNames('modeCheck'), c, d]]);
  ({ pack: viewPack, check: viewCheck, list: viewList })[mode]();
}
document.querySelectorAll('#modes button').forEach((b) => { b.onclick = () => go(b.dataset.mode); });
start();
$('clear').onclick = () => { remember('items', {}); remember('checks', [0, 0]); render(); };
