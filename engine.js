/* The rules of the game. No screen code in here. */

function seedFrom(text) { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function newGame(code) {
  const clean = (code || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const seed = clean ? seedFrom(clean) : Math.floor(Math.random() * 4294967296);
  return { ...START, code: (code || '').trim(), coded: !!clean, seed, luck: dice(seed ^ 77)(), pick: {}, flag: {}, share: 0, disc: 0, log: [], echoes: [], events: [], step: 0 };
}

const val = (x, ...a) => typeof x === 'function' ? x(...a) : x;

/* The whole running order: decisions, with events after decisions 3, 6 and 8. */
const ORDER = [];
for (const d of DECISIONS) {
  ORDER.push({ kind: 'decision', d });
  if (d.id === 'maker') ORDER.push({ kind: 'event', slot: 1 });
  if (d.id === 'network') ORDER.push({ kind: 'event', slot: 2 });
  if (d.id === 'saving') ORDER.push({ kind: 'event', slot: 3 });
}

function drawEvent(g, slot) {
  if (g.events[slot - 1]) return EVENTS.find(e => e.id === g.events[slot - 1]);
  const used = g.events.map(id => EVENTS.find(e => e.id === id).type);
  const pool = EVENTS.filter(e => e.slots.includes(slot) && !used.includes(e.type) && (g.coded ? e.always : e.always || e.when(g)));
  const e = pool[Math.floor(dice(g.seed + slot * 7919)() * pool.length)];
  g.events[slot - 1] = e.id;
  return e;
}

/* Skip steps that don't apply, and return the current one (null means the game is over). */
function current(g) {
  while (g.step < ORDER.length && ORDER[g.step].d && ORDER[g.step].d.when && !ORDER[g.step].d.when(g)) g.step++;
  const s = ORDER[g.step];
  if (!s) return null;
  return s.kind === 'event' ? { kind: 'event', slot: s.slot, e: drawEvent(g, s.slot) } : s;
}

function apply(g, list, from) {
  for (const [k, n, why] of list) {
    if (k === 'flag') g.flag[n] = true;
    else if (k === 'echo') g.echoes.push([n, why]);
    else if (k === 'share') g.share = n;
    else if (n) { g[k] += n; if (why) g.log.push([k, n, why, from]); }
  }
}

function choose(g, optionId) {
  const s = current(g), before = measures(g);
  let opt, hard = false;
  if (s.kind === 'decision') {
    opt = s.d.options.find(o => o.id === optionId);
    const fx = opt.fx(g);
    g.pick[s.d.id] = optionId;
    apply(g, fx, s.d.id);
  } else {
    hard = !!s.e.hard(g);
    opt = s.e.options.find(o => o.id === optionId);
    const [from, text, test] = s.e.echo || [];
    if (from && (test ? test(g) : hard)) g.echoes.push([from, text]);
    apply(g, opt.fx(g, hard), s.e.id);
    g.pick['event' + s.slot] = optionId;
  }
  const out = { id: optionId, before, now: measures(g), name: opt.name, after: val(opt.after, g, hard), say: opt.say, changes: compare(before, measures(g)) };
  g.step++;
  return out;
}

const clamp = n => Math.max(0, Math.min(10, n));
function measures(g) {
  const cost = g.c + g.disc;
  // going over budget pushes the shelf price up; discounts bring it down
  const price = 399 + Math.max(0, Math.ceil((g.c - COST_TARGET) / 5)) * 10 + g.price;
  return { f: clamp(g.f), l: clamp(g.l), w: g.w, cost, price, making: g.km, moving: g.ks, using: USE_PER_YEAR * g.y, years: g.y, perYear: (g.km + g.ks) / g.y + USE_PER_YEAR, t: clamp(g.t), p: clamp(g.p) };
}

/* Where each needle sits, from 0 to 100. Right is always better. */
function dials(m) {
  const pos = n => Math.round(clamp(n) * 10);
  return { f: pos(m.f), l: pos(m.l), w: pos(5 + m.w * .7), c: pos(5 - (m.cost - COST_TARGET) / 6.5), e: pos((22 - m.perYear) / 1.3), t: pos(m.t), p: pos(m.p) };
}

/* What a choice changed, in plain words. good: true, false. */
function compare(a, b) {
  const out = [], d = k => b[k] - a[k], size = (n, big) => Math.abs(n) >= big ? 'much ' : Math.abs(n) < big / 3 ? 'slightly ' : '';
  const dc = Math.round(b.cost) - Math.round(a.cost), dw = d('w');
  if (Math.abs(d('f')) >= .25) out.push(['Features', size(d('f'), 2) + (d('f') > 0 ? 'better' : 'worse'), d('f') > 0]);
  if (Math.abs(d('l')) >= .25) out.push(['Looks', size(d('l'), 2) + (d('l') > 0 ? 'better' : 'worse'), d('l') > 0]);
  if (Math.abs(dw) >= .25) { const n = Math.max(1, Math.round(Math.abs(dw))); out.push(['Schedule', Math.abs(dw) < .75 ? (dw < 0 ? 'a few days lost' : 'a few days gained') : `${n} week${n > 1 ? 's' : ''} ${dw < 0 ? 'lost' : 'gained'}`, dw > 0]); }
  if (dc) out.push(['Cost', `$${Math.abs(dc)} ${dc > 0 ? 'more' : 'less'}`, dc < 0]);
  if (Math.abs(d('perYear')) >= .1) out.push(['Emissions', size(d('perYear'), 1.6) + (d('perYear') < 0 ? 'lower' : 'higher'), d('perYear') < 0]);
  if (Math.abs(d('t')) >= .25) out.push(['Waste', size(d('t'), 1.5) + (d('t') > 0 ? 'less' : 'more'), d('t') > 0]);
  if (Math.abs(d('p')) >= .25) out.push(['People', size(d('p'), 2) + (d('p') > 0 ? 'better' : 'worse'), d('p') > 0]);
  return out;
}

const band = (n, steps) => { for (const [min, word] of steps) if (n >= min) return word; };
function finish(g) {
  const m = measures(g), verdict = judgeClaim(g, m), loud = g.pick.loud;
  const swing = { proven: { shout: 1.2, explain: 1.8 }, tiny: { shout: -.6, explain: 1 }, vague: { shout: -1.3, explain: .7 }, false: { shout: -3.5, explain: -2.2 } }[verdict.key][loud] || 0;
  const trust = clamp(g.r + swing);
  const v = { ...m, pick: g.pick, flag: g.flag, verdict, trust, waterproof: g.pick.build !== 'screwed' };
  g.v = v;
  const shoppers = SHOPPERS.map(s => { const ok = !!s.buy(v); const n = ok ? ['goose', val(s.yes, v)] : s.no(v); return { name: s.name, want: s.want, took: n[0], why: n[1] }; });
  // a small factory runs out: the last buyers in line find an empty shelf
  if (g.flag.small) { let n = 0; for (const s of shoppers) if (s.took === 'goose' && ++n > SMALL_FACTORY_LIMIT) { s.took = 'none'; s.why = 'I wanted one. The shelf was empty.'; v.soldOut = true; } }
  if (v.soldOut) g.echoes.push(['maker', 'left empty shelves when more people wanted a Goose than it could build']);
  const reasons = (keys, good) => { // the biggest things that pushed a measure up or down
    const sum = {}; for (const [k, n, why] of g.log) if (keys[k]) { sum[why] = (sum[why] || 0) + n * keys[k]; }
    return Object.entries(sum).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(([why, n]) => ({ why, good: n > 0 })); };
  const at = dials(m);
  const rows = [
    { name: 'Features', word: band(m.f, [[8.2, 'Strong'], [6, 'Good'], [4, 'Basic'], [-1, 'Weak']]), at: at.f, why: reasons({ f: 1 }) },
    { name: 'Looks', word: band(m.l, [[8, 'Strong'], [6.2, 'Good'], [4.5, 'Plain'], [-1, 'Awkward']]), at: at.l, why: reasons({ l: 1 }) },
    { name: 'Speed', word: m.w >= 2 ? 'Early' : m.w >= 0 ? 'On time' : `${Math.max(1, Math.round(-m.w))} week${Math.round(-m.w) > 1 ? 's' : ''} late`, at: at.w, why: reasons({ w: 1 }) },
    { name: 'Cost', word: `$${Math.round(m.cost)}`, sub: 'target $210', at: at.c, why: reasons({ c: -1, disc: -1 }) },
    { name: 'Emissions', word: band(-m.perYear, [[-11.5, 'Much lower'], [-14.5, 'Lower'], [-17.5, 'Typical'], [-99, 'Higher']]), at: at.e, why: reasons({ km: -1 / g.y, ks: -1 / g.y, y: 3.5 }) },
    { name: 'Waste', word: band(m.t, [[7.5, 'Very little'], [5.8, 'Less than most'], [3.8, 'A fair amount'], [-1, 'A lot']]), at: at.t, why: reasons({ t: 1 }) },
    { name: 'People', word: band(m.p, [[7, 'Treated well'], [5, 'Mixed'], [3, 'Poor'], [-1, 'Treated badly']]), at: at.p, why: reasons({ p: 1 }) }
  ];
  const count = {}; for (const [d] of g.echoes) count[d] = (count[d] || 0) + 1;
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  const echo = top && { decision: DECISIONS.find(d => d.id === top[0]), option: DECISIONS.find(d => d.id === top[0]).options.find(o => o.id === g.pick[top[0]]), times: g.echoes.filter(e => e[0] === top[0]).map(e => e[1]) };
  const said = new Set(), cast = [];
  for (const [who, test, line] of FINALE) if (!said.has(who) && test(g)) { said.add(who); cast.push([who, line]); }
  const keep = cast.filter(c => c[0] !== 'margaux').slice(0, 4).concat(cast.filter(c => c[0] === 'margaux' && g.pick.claim === 'greenest'));
  return { m, v, verdict, shoppers, sold: shoppers.filter(s => s.took === 'goose').length, rows, echo, cast: keep };
}
