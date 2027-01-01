/* The rules of the game. No screen code in here. */

function seedFrom(text) { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function newGame(code, who = '') {
  const clean = (code || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const seed = clean ? seedFrom(clean) : Math.floor(Math.random() * 4294967296);
  return { ...START, who, code: (code || '').trim(), coded: !!clean, seed, luck: dice(seed ^ 77)(), pick: {}, flag: {}, share: 0, disc: 0, log: [], echoes: [], events: [], step: 0 };
}

const val = (x, ...a) => typeof x === 'function' ? x(...a) : x;

/* The whole running order: decisions, with events after decisions 5, 7 and 9. */
const ORDER = [];
for (const d of DECISIONS) {
  ORDER.push({ kind: 'decision', d });
  if (d.id === 'maker') ORDER.push({ kind: 'event', slot: 1 });
  if (d.id === 'freight') ORDER.push({ kind: 'event', slot: 2 }, { kind: 'catch', slot: 1 });
  if (d.id === 'repair') ORDER.push({ kind: 'event', slot: 3 }, { kind: 'catch', slot: 2 });
}

function drawEvent(g, slot) {
  if (g.events[slot - 1]) return EVENTS.find(e => e.id === g.events[slot - 1]);
  const used = g.events.map(id => EVENTS.find(e => e.id === id).type);
  const slow = g.events.filter(id => SLOW.includes(id)).length;
  const pool = EVENTS.filter(e => e.slots.includes(slot) && !used.includes(e.type) && !(slow >= 2 && SLOW.includes(e.id)) && (g.coded ? e.always : e.always || e.when(g)));
  // a friend's challenge brings that player's surprises, unless this player's choices make one impossible
  const same = EVENTS.find(e => g.friend && e.id === g.friend.events[slot - 1]);
  const fits = same && same.slots.includes(slot) && !used.includes(same.type) && !(slow >= 2 && SLOW.includes(same.id)) && (same.always || same.when(g));
  const e = fits ? same : pool[Math.floor(dice(g.seed + slot * 7919)() * pool.length)];
  g.events[slot - 1] = e.id;
  return e;
}

/* Skip steps that don't apply, and return the current one (null means the game is over). */
function current(g) {
  const skip = s => s.kind === 'catch' ? daysLeft(g.w) >= 0 || g.pick.catch1 === 'none' : s.d && s.d.when && !s.d.when(g);
  while (g.step < ORDER.length && skip(ORDER[g.step])) g.step++;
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

/* Catching up: 'ids' is any mix of rescues joined with +, or 'none' to launch late. */
function catchUp(g, s, ids) {
  const before = measures(g), from = g.log.length, open = rescues(g), picked = ids === 'none' ? [] : ids.split('+').map(id => open.find(r => r.id === id));
  const won = picked.map(r => [r, wonBack(g, r)]);
  for (const [r, n] of won) apply(g, [...r.fx(g), ['w', n / 7]], 'catch' + s.slot);
  const tally = won.map(([r, n], i) => `${r.won} won back ${nDays(n)}.`).join(' ');
  g.pick['catch' + s.slot] = ids;
  g.step++;
  const d = daysLeft(g.w), now = measures(g);
  return { id: 'catch', before, now, changes: compare(before, now), costs: bill(g, from),
    name: d >= 0 ? 'Back on schedule' : picked.length ? `Still ${dayWord(d)}` : `Launching ${dayWord(d)}`,
    after: d >= 0 ? `${tally} ${d ? `That leaves ${dayWord(d)}.` : 'The Goose will land on the last possible day.'} Everyone is very tired and slightly proud.`
      : picked.length ? tally + ' It isn’t enough. Margaux has started saying “the holiday season” instead of “the holidays”.' : 'You decide a late Goose is better than a rushed one. Margaux is told in person, by several people standing close together.',
    say: d >= 0 ? ['margaux', 'I never doubted it. I told a podcast I never doubted it.'] : ['darnell', 'I’ll put something else on the table, then.'] };
}

/* the moments when who you are makes a difference */
const part = (g, id) => hero(g) && { build: hero(g).gift, maker: hero(g).slip }[id];

function choose(g, optionId) {
  const s = current(g), before = measures(g), from = g.log.length;
  if (s.kind === 'catch') return catchUp(g, s, optionId);
  let opt, mine, hard = false;
  if (s.kind === 'decision') {
    opt = s.d.options.find(o => o.id === optionId);
    const fx = opt.fx(g);
    g.pick[s.d.id] = optionId;
    apply(g, fx, s.d.id);
    mine = part(g, s.d.id);
    if (mine) apply(g, mine[0], 'you');
  } else {
    hard = !!s.e.hard(g);
    if (hard) (g.hards = g.hards || []).push(s.e.id);
    opt = s.e.options.find(o => o.id === optionId);
    const [from, text, test] = s.e.echo || [];
    if (from && (test ? test(g) : hard)) g.echoes.push([from, text]);
    apply(g, opt.fx(g, hard), s.e.id);
    g.pick['event' + s.slot] = optionId;
  }
  const out = { id: optionId, mine: mine && mine[1], before, now: measures(g), name: opt.name, after: val(opt.after, g, hard), say: opt.say, changes: compare(before, measures(g)), costs: bill(g, from) };
  g.step++;
  return out;
}

/* Every cost so far, in order, with the running total. It is read from the same list that sets the
   total, so it always adds up. 'from' skips the earlier ones. */
function bill(g, from = 0) {
  let total = START.c;
  return g.log.map(([k, n, why, id], i) => k === 'c' || k === 'disc' ? { i, n, why, id, cut: k === 'disc', total: total = cents(total + n) } : null).filter(x => x && x.i >= from);
}

const clamp = n => Math.max(0, Math.min(10, n));
function measures(g) {
  const cost = cents(g.c + g.disc);
  // going over budget pushes the shelf price up; discounts bring it down
  const price = 399 + Math.max(0, Math.ceil(cents(g.c - COST_TARGET) / 5)) * 10 + g.price;
  return { f: clamp(g.f), l: clamp(g.l), w: g.w, cost, price, making: g.km, moving: g.ks, using: USE_PER_YEAR * g.y, years: g.y, perYear: (g.km + g.ks) / g.y + USE_PER_YEAR, t: clamp(g.t), p: clamp(g.p) };
}

/* Where each needle sits, from 0 to 100. Right is always better. */
function dials(m) {
  const pos = n => Math.round(clamp(n) * 10);
  return { f: pos(m.f), l: pos(m.l), w: pos(5 + m.w * .9), c: pos(5 - (m.cost - COST_TARGET) / 6.5), e: pos((22 - m.perYear) / 1.3), t: pos(m.t), p: pos(m.p) };
}

/* What a choice changed, in plain words. good: true, false. */
function compare(a, b) {
  const out = [], d = k => b[k] - a[k], size = (n, big) => Math.abs(n) >= big ? 'much ' : Math.abs(n) < big / 3 ? 'slightly ' : '';
  const dc = cents(b.cost - a.cost);
  if (Math.abs(d('f')) >= .25) out.push(['Features', size(d('f'), 2) + (d('f') > 0 ? 'better' : 'worse'), d('f') > 0]);
  if (Math.abs(d('l')) >= .25) out.push(['Looks', size(d('l'), 2) + (d('l') > 0 ? 'better' : 'worse'), d('l') > 0]);
  const dd = daysLeft(b.w) - daysLeft(a.w); if (dd) out.push(['Schedule', `${nDays(Math.abs(dd))} ${dd < 0 ? 'lost' : 'gained'}`, dd > 0]);
  if (dc) out.push(['Cost', `${usd(dc)} ${dc > 0 ? 'more' : 'less'}`, dc < 0]);
  if (Math.abs(d('perYear')) >= .05) out.push(['Emissions', size(d('perYear'), 1.6) + (d('perYear') < 0 ? 'lower' : 'higher'), d('perYear') < 0]);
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
    { name: 'Speed', word: dayWord(daysLeft(m.w)).replace(/^n/, 'N'), at: at.w, why: reasons({ w: 1 }) },
    { name: 'Cost', word: usd(m.cost), sub: `target $${COST_TARGET}, limit $${COST_LIMIT}`, at: at.c, why: reasons({ c: -1, disc: -1 }) },
    { name: 'Emissions', word: band(-m.perYear, [[-11.5, 'Much lower'], [-14.5, 'Lower'], [-17.5, 'Typical'], [-99, 'Higher']]), at: at.e, why: reasons({ km: -1 / g.y, ks: -1 / g.y, y: 3.5 }) },
    { name: 'Waste', word: band(m.t, [[7.5, 'Very little'], [5.8, 'Less than most'], [3.8, 'A fair amount'], [-1, 'A lot']]), at: at.t, why: reasons({ t: 1 }) },
    { name: 'People', word: band(m.p, [[7, 'Treated well'], [5, 'Mixed'], [3, 'Poor'], [-1, 'Treated badly']]), at: at.p, why: reasons({ p: 1 }) }
  ];
  const said = new Set(), cast = [];
  for (const [who, test, line] of FINALE) if (!said.has(who) && test(g)) { said.add(who); cast.push([who, line]); }
  const keep = cast.filter(c => c[0] !== 'margaux').slice(0, 4).concat(cast.filter(c => c[0] === 'margaux' && g.pick.claim === 'greenest'));
  const sold = shoppers.filter(s => s.took === 'goose').length;
  return { m, v, verdict, shoppers, sold, rows, cast: keep, ending: endingFor(g, m, v, rows, sold) };
}

/* Which end card the player gets, and the choices that led to it. */
function endingFor(g, m, v, rows, sold) {
  const good = { 'the climate': m.perYear < 14.5, 'Efua’s recycling center': m.t >= 4.5, 'the workers': m.p >= 5 };
  const bad = Object.keys(good).filter(k => !good[k]), said = g.pick.loud !== 'silent', key = v.verdict.key;
  const x = { sold, m, v, verdict: v.verdict, said, kind: 3 - bad.length,
    bad: bad.length > 1 ? bad.slice(0, -1).join(', ') + ' and ' + bad[bad.length - 1] : bad[0],
    hit: sold >= 5 || !!v.soldOut, days: daysLeft(m.w), blown: moneyZone(moneyLeft(m.cost)) === 'bad', lateWord: rows[2].word,
    went: { Emissions: m.perYear < 14.5, Waste: m.t >= 4.5, People: m.p >= 5 },
    holds: !said || key === 'proven' || key === 'tiny', // what the box says can be checked, or it says nothing
    honest: !said || key === 'proven' || key === 'tiny' || (key === 'vague' && g.pick.loud === 'explain') };
  const e = ENDINGS.find(e => e.test(x)), causes = [];
  for (const c of e.causes) { // the biggest matching reason from each measure, three at most
    if (c[0] === '-' && x.went[c.slice(1)]) continue; // don't blame a measure that went well
    const w = rows.find(r => r.name === c.slice(1)).why.find(w => w.good === (c[0] === '+') && !causes.some(q => q.why === w.why));
    if (w && causes.length < 3) causes.push({ ...w, name: c.slice(1) });
  }
  return { id: e.id, level: e.level, name: e.name, text: val(e.text, x), causes, story: tell(g, m, val(e.why, x)), recap: recap(g, v) };
}

/* What happened, in a few sentences: why it ended this way, then time and money. */
function tell(g, m, why) {
  const p = g.pick, list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  const saved = [p.catch1, p.catch2].filter(Boolean).flatMap(x => x.split('+')).filter(x => x !== 'none').map(x => TALE.catch[x]);
  const day = daysLeft(m.w), money = moneyLeft(m.cost);
  const time = saved.length ? `When time ran short, you ${list(saved)}. ${day >= 0 ? 'It worked, and the Goose made the holidays' : `It still came out ${dayWord(day)}`}.`
    : day < 0 ? `When time ran short, you let the date go, and the Goose came out ${dayWord(day)}.` : `The Goose arrived with ${dayWord(day)}.`;
  const cash = `Each phone cost ${usd(m.cost)}, ` + { ok: `inside Farah’s $${COST_TARGET} target.`, grumble: `which was ${usd(money)} over Farah’s $${COST_TARGET} target. She forgave it, because she allows up to $${COST_LIMIT} on a first phone.`, bad: `which was ${usd(money)} over Farah’s $${COST_TARGET} target. It was also past the $${COST_LIMIT} limit she allows on a first phone.` }[moneyZone(money)];
  return `${why} ${time} ${cash}`;
}

/* Each time the player had to catch up, as a sentence for the recap. */
const listed = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
function caught(g) {
  return ['catch1', 'catch2'].filter(id => g.pick[id]).map(id => ({ id, text: g.pick[id] === 'none' ? 'You didn’t try to win back time, and launched late.' : `You ${listed(g.pick[id].split('+').map(x => TALE.catch[x]))}.` }));
}
const costOf = (g, id) => cents(bill(g).filter(x => x.id === id).reduce((n, x) => n + x.n, 0));

/* The recap: one entry for each stage, with your choices, what came back later, and any surprise there. */
function recap(g, v) {
  const p = g.pick, claim = TALE.loud[p.loud](claimName(g)) + (p.loud === 'silent' ? '.' : v.verdict.key === 'vague' && p.loud === 'explain' ? '. The numbers helped, but the words were too vague to check.' : TALE.verdict[v.verdict.key]);
  // 'ids' and 'hitIds' say which costs belong to which sentence
  return RECAP.map((r, i) => ({ stage: STAGES[i], does: r.does, ids: r.picks.filter(id => p[id]), hitIds: g.events.filter(id => EVENT_STAGE[id] === i),
    did: r.picks.filter(id => p[id]).map(id => {
      if (id === 'claim') return claim;
      const [line, as] = DID[id][p[id]], back = g.echoes.filter(e => e[0] === id).map(e => e[1]);
      return val(line, g) + (back.length ? ` ${as} later ${back.join(' and ')}.` : '');
    }),
    hit: g.events.map((id, n) => EVENT_STAGE[id] === i && TALE.events[id][p['event' + (n + 1)]]).filter(Boolean) }));
}
