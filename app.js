/* The screens. The words are in content.js and the rules are in engine.js. */
{
const $ = s => document.querySelector(s), app = $('#app'), top_ = $('#top');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const has = name => ART.includes(name);
/* the single-file copy carries its pictures inside it, in PICS */
const src = name => (window.PICS && PICS[name]) || `art/${name}.webp`;
const pic = (name, w, h, alt = '') => `<img src="${src(name)}" width="${w}" height="${h}" alt="${alt}">`;

/* ---------- saved game: just the seed and the list of choices, played back on load ---------- */
const KEY = 'larkwell-goose-6';
let phase = 'title', g = null, picks = [], last = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch {} };
const state = () => ({ phase, code: g ? g.code : '', seed: g ? g.seed : 0, who: g ? g.who : '', picks, ...(g && g.friend ? { friend: g.friend } : {}) });
function load(s) {
  try {
    if (!s || !s.phase || s.phase === 'title') return;
    const game = newGame(s.code, s.who); game.seed = s.seed; game.luck = dice(s.seed ^ 77)(); if (s.friend) game.friend = s.friend;
    let out = null;
    for (const id of s.picks) { current(game); out = choose(game, id); }
    g = game; picks = s.picks.slice(); last = out; phase = s.phase;
  } catch { phase = 'title'; g = null; picks = []; }
}

/* ---------- a friend's challenge: the link carries the seed, the three surprises and the ending, and nothing personal ---------- */
const SITE = 'https://stephandemers-glitch.github.io/the-goose/';
const challengeLink = () => SITE + '?c=' + btoa([g.seed.toString(36), g.events.join('.'), R.ending.id].join('-')).replace(/=+$/, '');
// the single-file copy has no second page, so its link goes to the website
const GUIDE = (window.PICS ? SITE : '') + 'guide.html';
let dare = null, paused = null;
function readDare() {
  try {
    const [seed, events, end] = atob(new URLSearchParams(location.search).get('c') || '').split('-');
    const list = events.split('.').filter(id => EVENTS.some(e => e.id === id)), won = ENDINGS.find(e => e.id === end), n = parseInt(seed, 36);
    if (list.length === 3 && won && n >= 0 && n < 4294967296) dare = { seed: n, events: list, end: won.id };
  } catch {}
}
const endName = id => ENDINGS.find(e => e.id === id).name;
const noDare = () => { dare = paused = null; try { history.replaceState(null, '', location.pathname); } catch {} };

/* ---------- placeholder drawings, used until the art library supplies a picture ---------- */
const LOOK = { margaux: ['#f0c8a8', '#b9b3ad', '#c44a1a', 1], meilin: ['#eec39a', '#24313d', '#24313d', 1], chidinma: ['#7a4a30', '#2b1d18', '#edb548', 2], farah: ['#c98d5e', '#2e7d78', '#2e7d78', 3], ines: ['#d9a077', '#8b8782', '#5d7f95', 1], arjun: ['#a86f45', '#1f1b1a', '#7a9a6a', 0], linh: ['#e6b88c', '#2a211e', '#e8622a', 1], darnell: ['#6b4129', '#1d1613', '#51606b', 0], mateo: ['#c98f63', '#3a2419', '#bfdde0', 0], efua: ['#5d3823', '#e8622a', '#e8622a', 3], rick: ['#f2cdb2', '#d8a94f', '#8a7a5a', 0], weiming: ['#ecc198', '#4a4a4a', '#24313d', 0],
  yasmin: ['#d9a67c', '#5b5350', '#2c4a78', 1], kiran: ['#a8703f', '#1f1b1a', '#ffcb2e', 0], malik: ['#6b4129', '#1d1613', '#62b146', 0], bernie: ['#d3a06f', '#9a9692', '#f58220', 1] };
function face(id, mood) {
  if (mood && has('person-' + id + '-' + mood)) return pic('person-' + id + '-' + mood, 240, 240);
  if (has('person-' + id)) return pic('person-' + id, 240, 240);
  const [skin, hair, top, style] = LOOK[id];
  const back = style === 3 ? `<path d="M58 118c0-56 28-82 62-82s62 26 62 82c0 40 8 66 14 84H44c6-18 14-44 14-84z" fill="${hair}"/>` : style === 2 ? `<circle cx="120" cy="86" r="66" fill="${hair}"/>` : style === 1 ? `<path d="M62 100c0-42 26-62 58-62s58 20 58 62v66H62z" fill="${hair}"/>` : '';
  const front = style === 3 ? `<path d="M74 104c4-40 24-54 46-54s42 14 46 54c-14-22-28-28-46-28s-32 6-46 28z" fill="${hair}"/>` : `<path d="M74 104c0-40 20-58 46-58s46 18 46 58c-10-20-22-28-38-26-22 2-40 4-54 26z" fill="${hair}"/>`;
  return `<svg viewBox="0 0 240 240" aria-hidden="true">${back}<path d="M30 240c4-46 40-64 90-64s86 18 90 64z" fill="${top}"/><rect x="102" y="140" width="36" height="48" rx="16" fill="${skin}"/><ellipse cx="120" cy="112" rx="44" ry="52" fill="${skin}"/>${front}<circle cx="103" cy="114" r="5" fill="#24313d"/><circle cx="137" cy="114" r="5" fill="#24313d"/><path d="M106 137q14 11 28 0" fill="none" stroke="#24313d" stroke-width="4" stroke-linecap="round"/></svg>`;
}
const gooseBody = (front, p = {}) => {
  const shade = p.color === 'embrace' ? '#ead9b4' : '#fbf1dc';
  return `<path d="M92 430l-34 40h34l12-10 10 10h22l-10-46zM208 430l34 40h-34l-12-10-10 10h-22l10-46z" fill="#c44a1a"/><rect x="40" y="16" width="220" height="424" rx="46" fill="#dcc393"/><rect x="40" y="16" width="212" height="418" rx="44" fill="${shade}"/>` + (front
    ? `<rect x="58" y="36" width="176" height="378" rx="30" fill="#24313d"/><path d="M58 330q50-34 92-8t84-10v72a30 30 0 0 1-30 30H88a30 30 0 0 1-30-30z" fill="#2e7d78"/><path d="M150 300c-46 0-62-28-62-46 12 8 26 8 36 2 8-40-10-60-10-86 0-24 16-38 34-38 20 0 32 14 32 30l26 10-26 8c0 30 26 50 26 80 0 26-24 40-56 40z" fill="#fffdf7"/><path d="M180 160l28 11-28 9z" fill="#e8622a"/><circle cx="160" cy="156" r="5" fill="#24313d"/>`
    : `<circle cx="96" cy="78" r="26" fill="#24313d"/><circle cx="96" cy="78" r="12" fill="#5d7f95"/><circle cx="156" cy="78" r="17" fill="#24313d"/>${p.color === 'embrace' ? '<path d="M40 240q100-40 212 10v138a46 46 0 0 1-44 46H84a44 44 0 0 1-44-44z" fill="#d9c08f" opacity=".6"/>' : ''}${p.build === 'screwed' ? [[66, 130], [226, 60], [66, 404], [226, 404]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#9aa3a8"/><path d="M${x - 5} ${y}h10" stroke="#24313d" stroke-width="3"/>`).join('') : ''}${p.build === 'pulltab' ? '<path d="M126 434h40v26q-20 12-40 0z" fill="#e8622a"/>' : ''}<path d="M146 300c-30 0-42-18-42-30 8 5 17 5 24 1 5-26-7-40-7-57 0-16 11-25 23-25 13 0 21 9 21 20l17 6-17 6c0 20 17 33 17 53 0 17-16 26-36 26z" fill="#e8622a"/>`);
};
const goose = (front, p) => has(front ? 'goose-front' : 'goose-' + (p.build || 'sealed')) ? pic(front ? 'goose-front' : 'goose-' + (p.build || 'sealed'), 300, 480, 'The Goose, a cream and orange phone') : `<svg viewBox="0 0 300 480" role="img" aria-label="The Goose, a cream and orange phone">${gooseBody(front, p)}</svg>`;
const HILL = [['#bfdde0', '#8fb8a8', '#5f988b'], ['#f3cfa6', '#e0a06a', '#c9774a'], ['#d5dfc4', '#a5b98a', '#7a9668'], ['#e9d3dc', '#c79fae', '#a17786'], ['#b8d4e3', '#6fa3bd', '#467f9c']];
function scene(name, n, p) {
  if (has(name)) return name === 'scene-title' ? pic(name, 960, 400, SCENE_TEXT[name]) : `<button class="zoom" type="button" data-pic="${name}" aria-label="See this picture larger">${pic(name, 960, 400)}<span><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM13 13l5 5M8.5 6v5M6 8.5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></button>`;
  const art = 'goose-' + ((p && p.build) || 'front'), drawn = p !== null && has(art);
  if (drawn) return `<img class="on" src="${src(art)}" width="300" height="480" alt="Your Goose">`;
  const [sky, far, near] = n < 0 ? ['#edb548', '#e08e3a', '#c96a2a'] : HILL[n % 5];
  return `<svg viewBox="0 0 960 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="960" height="400" fill="${sky}"/><circle cx="${250 + (n + 1) * 42}" cy="96" r="46" fill="#fffdf7" opacity=".75"/><path d="M0 270q160-90 330-30t340-26 290 24v162H0z" fill="${far}"/><path d="M0 330q220-70 470-20t490-20v110H0z" fill="${near}"/>${p === null || drawn ? '' : `<g transform="translate(405 60) scale(.62)">${gooseBody(n === 9, p)}</g>`}</svg>${drawn ? `<img class="on" src="${src(art)}" width="300" height="480" alt="">` : ''}`;
}
const rival = id => has('rival-' + id) ? pic('rival-' + id, 160, 240) : `<svg viewBox="0 0 160 240" aria-hidden="true">${{ pomme: '<rect x="30" y="20" width="100" height="210" rx="22" fill="#d9dcdf"/><rect x="38" y="28" width="84" height="194" rx="15" fill="#fffdf7"/>', tristella: '<rect x="14" y="8" width="66" height="222" rx="8" fill="#3c3560"/><rect x="80" y="8" width="66" height="222" rx="8" fill="#574d88"/><path d="M80 8v222" stroke="#24313d" stroke-width="3"/>', millet: '<rect x="34" y="28" width="92" height="202" rx="14" fill="#9c6f2c"/><rect x="40" y="36" width="80" height="186" rx="9" fill="#f1cf7c"/>' }[id]}</svg>`;

/* ---------- small pieces ---------- */
const arrow = up => `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${up ? 'M7 1l6 8H9v4H5V9H1z' : 'M7 13L1 5h4V1h4v4h4z'}" fill="currentColor"/></svg>`;
const DIAL = [['f', 'Features'], ['l', 'Looks'], ['w', 'Speed', 'Schedule'], ['c', 'Cost'], ['e', 'Emissions'], ['t', 'Waste'], ['p', 'People']];
function dialList(now, before, changes) {
  const a = dials(now), b = before && dials(before);
  return `<ul class="dials">${DIAL.map(([k, name, key]) => {
    const c = changes && changes.find(x => x[0] === (key || name));
    return `<li><b>${name}</b><span class="track" aria-hidden="true">${c ? `<i class="was" style="left:${b[k]}%"></i>` : ''}<i data-to="${a[k]}" style="left:${c ? b[k] : a[k]}%"></i></span>${c ? `<span class="move ${c[2] ? 'up' : 'down'}">${arrow(/better|gained|more|higher/.test(c[1]) && !/worse/.test(c[1]))}${c[1]}</span>` : `<span class="move flat">${k === 'c' ? usd(now.cost) : changes ? 'no change' : ''}</span>`}</li>`; }).join('')}</ul><div class="ends" aria-hidden="true"><span></span><span><span>Worse</span><span>Better</span></span><span></span></div>`;
}
function quoteList(list, id, mood) {
  const rows = list.map(([who, line, how]) => {
    if (how === 'boss') { const b = boss(g); if (b !== who) { line = (BOSS_LINES[id] || {})[b]; who = b; } if (!line) return ''; }
    if (how === 'glue' && !sealed(g)) line = 'Ten minutes each. I’ll bring biscuits.';
    const c = CAST[who];
    return `<li><span class="face">${face(who, mood)}</span><div><b>${c.name}</b> <small>${c.role}</small>${how && !['boss', 'glue'].includes(how) ? `<em style="display:block">${how}</em>` : `<q>${line}</q>`}</div></li>`; }).filter(Boolean);
  return `<ul class="quotes ${rows.length > 2 ? 'three' : rows.length > 1 ? 'two-up' : ''}">${rows.join('')}</ul>`;
}
/* the receipts: what each choice did to the cost, always adding up to the total shown */
const signed = n => (cents(n) ? n < 0 ? '−' : '+' : '') + usd(n);
const billFrom = id => { const d = DECISIONS.find(d => d.id === id), e = EVENTS.find(e => e.id === id); return d ? d.short : e ? `Surprise: ${e.title}` : id === 'you' ? 'Who you are' : 'Catching up'; };
const cutNote = list => list.some(x => x.cut) ? '<p class="fine">A price cut counts as a cost, because it’s money Larkwell doesn’t get.</p>' : '';
function billTable() {
  const all = bill(g);
  return `<table class="bill"><thead><tr><th scope="col">What for</th><th scope="col">Change</th><th scope="col">Total</th></tr></thead><tbody><tr><td>The phone before your choices</td><td></td><td>${usd(START.c)}</td></tr>${all.map(x => `<tr><td>${x.why[0].toUpperCase() + x.why.slice(1)}<small>${billFrom(x.id)}</small></td><td class="${x.n < 0 ? 'less' : 'more'}">${signed(x.n)}</td><td>${usd(x.total)}</td></tr>`).join('')}</tbody></table>${cutNote(all)}`;
}
const tag = n => `<b class="tag ${n < 0 ? 'less' : n ? 'more' : 'zero'}">${signed(n)}</b>`, costTag = id => tag(costOf(g, id));
const receipt = costs => costs.length ? `<div class="receipt"><h3>Where the money went</h3><ul>${costs.map(x => `<li><b class="${x.n < 0 ? 'less' : 'more'}">${signed(x.n)}</b> ${x.why}</li>`).join('')}</ul><details><summary>Every cost so far: ${usd(last.now.cost)} a phone</summary>${billTable()}</details></div>` : '';
/* the strip at the top: one block for each decision, grouped by supply chain stage */
function bar(d, before) {
  const past = d.no ? d.no - 1 : pastNo(d.step);
  const m = measures(g), day = daysLeft(m.w), money = moneyLeft(m.cost), full = [START.w * 7, COST_LIMIT - START.c], slack = [0, COST_LIMIT - COST_TARGET];
  const was = before ? [daysLeft(before.w), moneyLeft(before.cost)] : [day, money];
  const wide = (n, k) => Math.max(0, Math.min(100, (n + slack[k]) / full[k] * 100));
  const meter = (n, k, name, word, state) => `<div class="meter ${state}"><span class="name">${name}</span><span class="fill" aria-hidden="true">${slack[k] ? `<u style="width:${slack[k] / full[k] * 100}%"></u>` : ''}<i style="width:${wide(was[k], k)}%" data-wide="${wide(n, k)}"></i></span><b>${word}</b></div>`;
  top_.hidden = false;
  top_.innerHTML = `<div>${g.who ? `<span class="meface">${face(g.who)}</span>` : ''}<span class="where">${d.no ? `Decision ${d.no} of ${LAST_NO}` : d.label || 'Surprise'}</span><ol class="chain" aria-label="Supply chain">${STAGES.map((n, i) => { const nos = [...new Set(DECISIONS.filter(x => x.stage === i).map(x => x.no))]; return `<li class="${i < d.stage ? 'done' : i === d.stage ? 'now' : ''}" style="flex:${nos.length}"${i === d.stage ? ' aria-current="step"' : ''}><div aria-hidden="true">${nos.map(k => `<i class="${k === d.no ? 'at' : k <= past ? 'past' : ''}"></i>`).join('')}</div><span>${n}</span></li>`; }).join('')}</ol><button class="small quiet" id="again" type="button">Start over</button></div>
  <div class="meters">${meter(day, 0, 'Time', dayWord(day).replace(/^n/, 'N'), day < 0 ? 'bad' : day < 10 ? 'tight' : '')}${meter(money, 1, 'Budget', moneyWord(money), { ok: '', grumble: 'tight', bad: 'bad' }[moneyZone(money)])}</div>`;
  $('#again').onclick = askRestart;
  requestAnimationFrame(() => requestAnimationFrame(() => top_.querySelectorAll('[data-wide]').forEach(i => i.style.width = i.dataset.wide + '%')));
}
/* a surprise belongs to the stage you have just finished */
const pastNo = step => { while (step > 0 && !ORDER[step].d) step--; return ORDER[step].d.no; };
const stageOf = step => { while (step > 0 && !ORDER[step].d) step--; return ORDER[step].d.stage; };
function askRestart() {
  let d = $('#restart');
  if (!d) { d = document.createElement('dialog'); d.id = 'restart'; d.innerHTML = '<h2>Start over?</h2><p style="margin-top:8px">This run will be lost.</p><div class="row"><button id="yes" type="button">Start over</button><button id="no" class="quiet" type="button">Keep playing</button></div>'; document.body.append(d); $('#yes').onclick = () => { d.close(); restart(); }; $('#no').onclick = () => d.close(); }
  d.showModal();
}
function restart() { left(); phase = 'title'; g = null; picks = []; last = null; go(); }

/* the creator's note, on the last page and behind a small link on the first */
const maker = CREATOR.ready || !/\.github\.io$/.test(location.hostname) && location.protocol !== 'file:';
const makerNote = () => `<p style="max-width:64ch">${esc(CREATOR.text)}</p>${CREATOR.link ? `<p><a href="${esc(CREATOR.link)}" target="_blank" rel="noopener">${esc(CREATOR.linkText)}</a></p>` : ''}`;
function showMaker() {
  let d = $('#maker');
  if (!d) { d = document.createElement('dialog'); d.id = 'maker'; d.innerHTML = `<h2>${esc(CREATOR.title)}</h2><div class="makernote">${makerNote()}</div><div class="row"><button type="button">Close</button></div>`; document.body.append(d); d.querySelector('button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; }
  d.showModal();
}

/* ---------- screens ---------- */
function title() {
  top_.hidden = true;
  app.innerHTML = `<div class="title"><div class="poster">${scene('scene-title', 0, null)}<button class="honk ${has('scene-title') ? 'over' : ''}" type="button" aria-label="Honk">${has('scene-title') ? '' : goose(true, {})}</button></div>
  <section class="start"><div><h1 tabindex="-1">The Goose</h1><p class="lede">Your CEO just promised the world a green phone. You have to make it. Everyone has an opinion.</p>
  ${dare ? `<p class="note dare">A friend got <b>“${endName(dare.end)}”</b> and is challenging you to ${dare.end === 'golden' ? 'match it' : 'do better'}. You’ll face the same surprises, unless your choices steer around one.</p>` : ''}
  <form id="f"><button>${dare ? 'Take the challenge' : 'Start'}</button>${paused ? '<button id="back" class="quiet" type="button">Back to my own game</button>' : ''}
  <details class="code"${dare ? ' hidden' : ''}><summary>Playing with a class?</summary><label for="code">Class code (optional)<input id="code" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false"></label><small>Pick any word. Everyone who types the same one gets the same three surprises.</small></details></form>
  <small>Takes 10 to 15 minutes. You don’t need an account or a code. The game records your choices so it can be improved, but not your name, email or class code.</small><p class="links"><a href="${GUIDE}">Facilitator guide</a>${maker ? `<button id="who" class="textlink" type="button">${esc(CREATOR.title)}</button>` : ''}</p></div></section></div>`;
  $('#f').onsubmit = e => { e.preventDefault(); g = newGame(dare ? '' : $('#code').value); if (dare) { g.seed = dare.seed; g.luck = dice(g.seed ^ 77)(); g.friend = { events: dare.events, end: dare.end }; } picks = []; phase = 'who'; R = null; last = null; Counter.begin(record('Started'), !!dare); noDare(); go(); };
  if (paused) $('#back').onclick = () => { load(paused); noDare(); go(); };
  if (maker) $('#who').onclick = showMaker;
  if (!window.PICS) for (const h of HEROES) if (has('person-' + h.id)) new Image().src = src('person-' + h.id); // ready for the next screen
  const h = $('.honk'); if (h) h.onclick = () => { honk(); const i = $('.poster>img') || h; i.classList.remove('on'); void i.offsetWidth; i.classList.add('on'); };
}
function honk() {
  try { const A = window.AudioContext || window.webkitAudioContext, c = honk.c = honk.c || new A(), t = c.currentTime, v = c.createGain(), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.35, t + .03); v.gain.setValueAtTime(.35, t + .2); v.gain.linearRampToValueAtTime(0, t + .34);
    for (const m of [1, 1.51]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(290 * m, t); o.frequency.linearRampToValueAtTime(370 * m, t + .08); o.frequency.linearRampToValueAtTime(250 * m, t + .34); o.connect(f); o.start(t); o.stop(t + .36); } f.connect(v); v.connect(c.destination); } catch {}
}
/* choose who you are: one tap, and it can be changed on the next page */
function who() {
  top_.hidden = true;
  app.innerHTML = `<div class="wide who"><h1 tabindex="-1">Who are you?</h1><p>Pick a Product Manager. You’ll play as them to the end.</p>
  <ul class="heroes">${HEROES.map(h => `<li><button type="button" data-who="${h.id}"><span class="face">${face(h.id)}</span><span class="bio"><span><b>${h.name}</b> <em>${h.role}</em></span><span>${h.bio}</span></span><span class="traits"><span>${h.up}</span><span class="down">${h.down}</span></span></button></li>`).join('')}</ul></div>`;
  app.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { g.who = b.dataset.who; phase = 'meet'; go(); });
}
function meet() {
  const me = hero(g);
  top_.hidden = true;
  app.innerHTML = `<div class="wide meet">${me ? `<div class="hello"><span class="face">${face(me.id)}</span><div><h1 tabindex="-1">Welcome to Larkwell, ${me.name}</h1><p>Product Manager <button id="swap" class="textlink" type="button">Pick someone else</button></p></div></div>` : '<h1 tabindex="-1">Welcome to Larkwell, Product Manager</h1>'}
  <p>Larkwell makes radios and alarm clocks. Last night our CEO, Margaux, went off script on stage and promised “our greenest product ever, in shops by the holidays!”</p>
  <p>She meant the Goose, our first phone. It honks when the battery is low, and nobody can turn that off. It’s your job to get it made.</p>
  <ul class="facts"><li><b>${daysLeft(g.w)} days to spare</b>One day late is late.</li><li><b>$${COST_TARGET - START.c} a phone to spend</b>It costs $${START.c} now. The target is $${COST_TARGET}.</li></ul>
  ${quoteList([...(me ? [['margaux', me.greet]] : []), ['farah', `I run the money. $${COST_TARGET} is the target. It’s our first phone, so I’ll forgive up to $${COST_LIMIT}, and not a dollar more.`]])}
  <p>Eleven decisions, three surprises, then ten shoppers choose what to buy.</p>
  <div class="go"><button id="next" type="button">Make the first decision</button></div></div>`;
  if (me) $('#swap').onclick = () => { phase = 'who'; go(); };
  $('#next').onclick = () => { phase = 'play'; Counter.reach(record('Started')); go(); };
}
/* the other phones, shown once the box is chosen and before any rival is mentioned */
const shelf = () => `<h2>What it will sit next to in shops</h2><ul class="shelf">${[[goose(true, {}), 'The Goose', '$399', 'Honks'], [rival('pomme'), 'Pomme 19', '$999', '“Finally. Rounder.”'], [rival('tristella'), 'Tristella Nebula', '$849', 'Has everything. Twice.'], [rival('millet'), 'Millet 15 Lite', '$249', '“Same phone. Less money.”']].map(([p, n, c, l]) => `<li>${p}<b>${n}</b><span class="num">${c}</span><span>${l}</span></li>`).join('')}</ul>`;
const known = x => { const say = hero(g) && hero(g).says[x.id]; return say ? x.quotes.map(q => q[0] === say[0] ? say : q) : x.quotes; };
function play() {
  const s = current(g);
  if (!s) { phase = 'results'; save(); return results(); }
  if (s.kind === 'catch') return catching(s);
  const ev = s.kind === 'event', x = ev ? s.e : s.d, hard = ev && x.hard(g);
  bar({ no: ev ? 0 : x.no, step: g.step, stage: stageOf(g.step) });
  const note = !ev && x.note && x.note(g), n = x.options.length;
  app.innerHTML = `<div class="play ${ev ? 'event' : ''}"><div class="side"><div class="stage">${scene(ev ? 'scene-event' : x.scene, ev ? -1 : x.no - 1, g.pick)}</div><div class="panel dials-box"><h3>Your Goose so far</h3>${dialList(measures(g))}</div></div>
  <div class="ask">${ev ? `<span class="flash">Surprise ${s.slot} of 3</span>` : `<p class="team"><b>${STAGES[x.stage]}</b> Usually decided by ${x.team}</p>`}<h1 tabindex="-1">${val(x.title, g)}</h1><p>${val(x.text, g)}</p>${ev ? `<p class="note">${val(hard ? x.hardText : x.softText, g)}</p>` : note ? `<p class="note">${note}</p>` : ''}
  ${quoteList(known(x), x.id)}
  <form id="f" class="options ${x.stickers ? 'stickers' : n === 3 ? 'trio' : 'even'}"><fieldset><legend>${ev ? 'How do you respond?' : x.stickers ? 'Pick one sticker' : 'What’s your call?'}</legend>${x.options.map(o => `<label class="opt"><input type="radio" name="o" id="o-${o.id}" value="${o.id}"><strong>${o.name}</strong>${o.plain ? ` <span class="plain" style="display:block">${o.plain}</span>` : ''}${o.up ? `<ul><li>${val(o.up, g)}</li><li class="down">${val(o.down, g)}</li></ul>` : ''}</label>`).join('')}</fieldset>
  <div class="go"><button id="lock" type="button">See the choices</button></div></form></div></div>`;
  const lock = $('#lock'), box = $('fieldset');
  const seen = new IntersectionObserver(es => { if ($('input[name=o]:checked')) return; const v = es[es.length - 1].isIntersecting; lock.disabled = v; lock.textContent = v ? 'Choose one' : 'See the choices'; }, { rootMargin: '0px 0px -130px 0px' });
  seen.observe(box);
  lock.onclick = () => { if (lock.type === 'button') box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  $('#f').onchange = () => { seen.disconnect(); lock.type = 'submit'; const o = x.options.find(o => o.id === $('input[name=o]:checked').value); $('#lock').disabled = false; $('#lock').textContent = 'Go with: ' + o.name; };
  $('#f').onsubmit = e => { e.preventDefault(); const r = $('input[name=o]:checked'); if (!r) return; last = choose(g, r.value); picks.push(r.value); phase = 'outcome'; go(); };
}
/* the catch-up screen: pick any mix, and watch the date move */
function catching(s) {
  const day = daysLeft(g.w), open = rescues(g), last_ = s.slot === 2;
  bar({ label: 'Running late', step: g.step, stage: stageOf(g.step) });
  app.innerHTML = `<div class="play event"><div class="side"><div class="stage">${scene('scene-event', -1, g.pick)}</div><div class="panel dials-box"><h3>Your Goose so far</h3>${dialList(measures(g))}</div></div>
  <div class="ask"><span class="flash">${last_ ? 'Last chance' : 'Running late'}</span><h1 tabindex="-1">You’re going to miss the holidays by ${nDays(-day)}</h1><p>${last_ ? 'This is the last chance to win time back, with whatever you haven’t tried yet.' : 'You can try to win time back, but nothing here is free, and nobody can promise exactly how many days you’ll get. Pick as many as you like, or launch late.'}</p>
  ${quoteList(last_ ? [['margaux', 'I have said “holidays” on six podcasts.'], ['farah', 'I have the invoices from the last time we hurried.']] : [['margaux', 'The holidays do not move. I asked.'], ['ines', 'Whatever you skip now, I’ll meet later.'], ['arjun', 'Late is also a choice. I’m only mentioning it.']])}
  <form id="f" class="options even catch"><fieldset><legend>How do you catch up?</legend>${open.map(r => `<label class="opt"><input type="checkbox" name="o" id="o-${r.id}" value="${r.id}"><strong>${val(r.name, g)}</strong><ul><li>Wins back ${r.range(g).join(' to ')} days</li><li class="down">${r.down}</li></ul></label>`).join('')}</fieldset>
  <div class="go"><p class="tally" role="status"></p><button id="lock" type="button">See the choices</button></div></form></div></div>`;
  const lock = $('#lock'), box = $('fieldset'), tally = $('.tally');
  const picked = () => open.filter(r => $('#o-' + r.id).checked);
  const show = () => { const [lo, hi] = [0, 1].map(k => day + picked().reduce((n, r) => n + r.range(g)[k], 0)); const cost = picked().reduce((n, r) => n + r.fx(g).reduce((t, f) => t + (f[0] === 'c' ? f[1] : 0), 0), measures(g).cost), left = moneyLeft(cost); tally.innerHTML = `<span class="${hi < 0 ? 'late' : lo < 0 ? 'tight' : ''}">${spanWord(lo, hi).replace(/^n/, 'N')}</span><span class="${{ ok: '', grumble: 'tight', bad: 'late' }[moneyZone(left)]}">${moneyWord(left)}</span>`; lock.type = 'submit'; lock.textContent = picked().length ? 'Go with this plan' : 'Pick none and launch late'; };
  show(); lock.type = 'button'; lock.textContent = 'See the choices';
  const seen = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { seen.disconnect(); show(); } }, { rootMargin: '0px 0px -190px 0px' });
  seen.observe(box);
  lock.onclick = () => { if (lock.type === 'button') box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  $('#f').onchange = () => { seen.disconnect(); show(); };
  $('#f').onsubmit = e => { e.preventDefault(); const id = picked().map(r => r.id).join('+') || 'none'; last = choose(g, id); picks.push(id); phase = 'outcome'; go(); };
}
/* the true story behind a surprise, with its links */
const realNote = id => { const t = val(REAL[id], g); return t ? `<aside class="real"><h2>This really happened</h2><p>${t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')}</p></aside>` : ''; };
function outcome() {
  const ahead = ORDER.slice(g.step).find(s => s.d && s.d.scene !== (ORDER[g.step - 1].d || {}).scene); // fetch the next picture early, for slow wifi
  if (ahead && has(ahead.d.scene)) new Image().src = src(ahead.d.scene);
  const done = ORDER[g.step - 1], ev = done.kind !== 'decision', x = ev ? null : done.d;
  bar({ no: ev ? 0 : x.no, label: done.kind === 'catch' ? 'Catching up' : '', step: g.step - 1, stage: stageOf(g.step - 1) }, last.before);
  // Farah speaks up when a choice pushes the cost into a new zone
  const zone = [last.before, last.now].map(m => moneyZone(moneyLeft(m.cost))), farah = last.now.cost > last.before.cost && zone[0] !== zone[1] && ['farah', FARAH[zone[1]]];
  const next = current(g), nothing = !last.changes.length;
  const moves = dialList(last.now, last.before, last.changes);
  const real = done.kind === 'event' ? realNote(g.events[done.slot - 1]) : '';
  app.innerHTML = `<div class="play outcome ${ev ? 'event' : ''}"><div class="side"><div class="stage">${scene(ev ? 'scene-event' : x.id === 'build' ? 'your-goose' : x.scene, ev ? -1 : x.no - 1, g.pick)}</div>${nothing ? '' : `<div class="panel dials-box"><h3>What moved</h3>${moves}</div>`}</div>
  <div class="ask"><h1 tabindex="-1">${last.name}</h1><p class="after">${last.after}</p>${last.mine ? `<div class="mine"><span class="face">${face(g.who)}</span><p><b>Because you’re ${hero(g).name},</b> ${last.mine}</p></div>` : ''}${real ? '<button id="toreal" type="button">This really happened</button>' : ''}${last.say && !(farah && last.say[0] === 'farah') ? quoteList([last.say], '', MOOD[last.id]) : ''}${farah ? quoteList([farah], '', 'worried') : ''}${g.step === 1 ? '<p class="note">These seven dials move after every decision. Each choice helps something and hurts something, and some effects only show up later. There’s no score.</p>' : ''}${nothing ? '' : `<div class="panel moves"><h2>What moved</h2>${moves}${receipt(last.costs)}</div>`}${real}${!ev && x.id === 'pack' ? shelf() : ''}
  <div class="go"><button id="next" type="button">${!next ? 'Put the Goose on sale' : 'Next'}</button></div></div></div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('[data-to]').forEach(i => i.style.left = i.dataset.to + '%')));
  if (real) $('#toreal').onclick = () => $('.real').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  $('#next').onclick = () => { phase = current(g) ? 'play' : 'results'; go(); };
}
let R = null;
const noBreak = t => t.replace(/USB-C/g, '<span style="white-space:nowrap">USB-C</span>');
function endCard(e) {
  const me = hero(g), p = 'end-' + e.id, late = caught(g), added = cents(R.m.cost - START.c);
  return `<section class="ending ${has(p) ? '' : 'plain'}">${has(p) ? pic(p, 1200, 900, SCENE_TEXT[p] || '') : ''}<div class="said"><p class="level">${e.level}</p><h1 tabindex="-1">${e.name}</h1><p>${e.text}</p>${me ? `<div class="mine end"><span class="face">${face(me.id, { good: 'happy', bad: 'worried' }[MOOD_OF[e.id]])}</span><p><b>And you, ${me.name}?</b> ${me.after[MOOD_OF[e.id]]}</p></div>` : ''}${e.causes.length ? `<div class="why"><b>What tipped it</b>${e.causes.map(w => `<span class="${w.good ? '' : 'bad'}">${w.why}</span>`).join('')}</div>` : ''}${g.friend ? `<p><b>${g.friend.end === e.id ? `You and your friend both got “${e.name}”.` : `Your friend got “${endName(g.friend.end)}”. You got “${e.name}”.`}</b></p>` : ''}<div class="row share"><button id="share" type="button">Share my ending</button><button id="dare" class="quiet" type="button">Challenge a friend</button></div><div id="sharebox" class="sharebox" hidden><label for="sharetext"></label><textarea id="sharetext" rows="4" readonly></textarea><div class="row"><button id="sharecopy" type="button">Copy</button><a id="sharepic" class="button quiet" download="my-goose-ending.jpg" hidden>Save the picture</a></div></div></div><div class="story"><h2>How it happened</h2><p>${e.story}</p><p class="fine">The amounts show how much each choice added to or took off the cost of one phone.</p><ol class="recap">${me ? `<li><div><h3>You, ${me.full}</h3><p class="does">${me.role}. ${me.bio}</p></div><div>${[me.gift, me.slip].map(([fx, t]) => `<p><span>${t[0].toUpperCase() + t.slice(1)}</span> ${tag(fx.reduce((n, f) => n + (f[0] === 'c' ? f[1] : 0), 0))}</p>`).join('')}</div></li>` : ''}${e.recap.map(r => `<li><div><h3>${r.stage}</h3><p class="does">${r.does}</p></div><div>${r.did.map((t, i) => `<p><span>${noBreak(t)}</span> ${costTag(r.ids[i])}</p>`).join('')}${r.hit.map((t, i) => `<p class="hit"><span><b>Surprise</b> ${noBreak(t)}</span> ${costTag(r.hitIds[i])}</p>`).join('')}</div></li>`).join('')}${late.length ? `<li><div><h3>Catching up</h3><p class="does">When the schedule slips, everyone looks for days to win back. Most of them cost something.</p></div><div>${late.map(c => `<p><span>${c.text}</span> ${costTag(c.id)}</p>`).join('')}</div></li>` : ''}<li class="sum"><div><h3>Cost of one Goose</h3></div><div><p><span>It started at ${usd(START.c)}. Everything above ${added < 0 ? 'took off' : 'added'} ${usd(added)}.</span> <b class="tag">${usd(R.m.cost)}</b></p></div></li></ol><button id="tofb" class="quiet" type="button">Tell us what you think</button></div></section>`;
}
function results() {
  top_.hidden = true;
  if (!g.v) R = finish(g);
  Counter.finish(record('Finished'));
  const m = R.m, p = g.pick, late = daysLeft(m.w) < 0, tot = m.making + m.moving + m.using, pc = n => Math.round(n / tot * 100), silent = p.loud === 'silent';
  const wanted = R.shoppers.filter(s => s.took === 'none').length;
  const parts = [['Making it', m.making, '#f58220'], ['Charging it', m.using, '#ffcb2e'], ['Moving it', m.moving, '#2f8dcb']];
  const kind = id => DECISIONS.some(d => d.id === id) ? 'd' : EVENTS.some(e => e.id === id) ? 'e' : id === 'you' ? 'y' : 'c', spent = k => signed(bill(g).filter(x => kind(x.id) === k).reduce((n, x) => n + x.n, 0));
  const money = moneyLeft(m.cost), sums = [['The phone before your choices', usd(START.c)], ...(g.who ? [['Who you are', spent('y')]] : []), ['Your decisions', spent('d')], ['Surprises', spent('e')], ...(p.catch1 || p.catch2 ? [['Catching up', spent('c')]] : []), ['Cost of one Goose', usd(m.cost)], [`Farah’s $${COST_TARGET} target`, money ? `${usd(money)} ${money > 0 ? 'under' : 'over'}` : 'Right on it']];
  const talk = [
    R.verdict.key === 'proven' ? 'Your claim held up. What would a shopper need to see on the box to believe it?' : `Your sticker was judged “${VERDICT[R.verdict.key].toLowerCase()}”. Find a green claim on something in the room. Which verdict would you give it, and what would you ask the company?`,
    'Some shoppers would rather keep the phone they already have. Is that a failure for Larkwell, or the greenest result of all?',
    m.p < 5 ? 'The people who built your phone came off badly. Who should fix that: the factory, Larkwell, the government or the customer?' : 'Compare with someone who chose a different factory. Who ended up paying for the difference?',
    p.cable === 'gaggle' ? 'You kept a cable that only fits Larkwell. What do you own that only works with one brand? Who does that help?' : 'You gave up Larkwell’s own cable, so millions of old ones are now waste. When is it worth throwing things away to switch to something better?',
    ...(moneyLeft(m.cost) < 0 ? ['Farah will forgive 5% on a first phone and nothing on the second. Why should a first try get more room than the next one?'] : []),
    'Which one choice would you change, and who would be unhappy about it?'];
  app.innerHTML = `<div class="wide" style="padding-bottom:40px">${endCard(R.ending)}
  <h2>The Goose is on sale${late ? `, ${R.rows[2].word}` : ', in time for the holidays'}. ${R.sold} of 10 shoppers bought one.</h2>
  <p style="max-width:64ch">It cost ${usd(m.cost)} to make and sells for $${m.price}. ${m.price > 399 ? 'Going over budget pushed the price up.' : ''} ${wanted ? `${wanted} more wanted one, but Fernlight couldn’t build enough.` : ''}</p>
  ${has('scene-results') ? `<div class="stage finale">${scene('scene-results', 0, null)}</div>` : ''}
  <ul class="buyers">${R.shoppers.map(s => `<li class="${s.took}"><span class="took">${s.took === 'goose' ? 'The Goose' : s.took === 'none' ? 'Went home with nothing' : RIVAL[s.took]}</span><span>“${s.why}”</span><small>${s.name}, who wanted: ${s.want[0].toLowerCase() + s.want.slice(1)}</small></li>`).join('')}</ul>
  <section class="verdict ${silent ? 'off' : ''}"><div class="box">${has('box-goose') ? pic('box-goose', 320, 480) : ''}<span class="sticker">${claimName(g)}</span></div><div class="said"><h2>${silent ? 'You took the sticker off. It would have been: ' + VERDICT[R.verdict.key].toLowerCase() : VERDICT[R.verdict.key]}</h2><p style="max-width:60ch">${R.verdict.why}</p>${p.loud === 'shout' && R.verdict.key !== 'proven' ? '<p style="max-width:60ch">You shouted it with no detail, so people had to find that out for themselves.</p>' : p.loud === 'explain' && R.verdict.key !== 'false' ? '<p style="max-width:60ch">You showed the numbers, including the bad ones. That earned you some trust.</p>' : ''}</div></section>
  ${quoteList(R.cast).replace('three', 'two-up')}
  <section class="panel feedback"><h2>What did you think?</h2><form id="fb"><label for="fbt">What worked, what confused you, and what would you change?</label><textarea id="fbt" rows="4" maxlength="2000"></textarea><small>This is anonymous, so please leave out names and contact details.</small><div class="row"><button>Send feedback</button></div></form><p id="fbs" role="status"></p></section>
  <section><h2>The Goose’s full record</h2><ul class="record" style="margin-top:12px">${R.rows.map(r => `<li><h3>${r.name}</h3><span class="num">${r.word}</span><span class="track" aria-hidden="true"><i style="left:${r.at}%"></i></span><div class="why">${r.why.map(w => `<span class="${w.good ? '' : 'bad'}">${w.why}</span>`).join('')}</div></li>`).join('')}</ul></section>
  <section class="panel"><h2>Where the money went</h2><ul class="sums">${sums.map(([n, v]) => `<li><span>${n}</span><b>${v}</b></li>`).join('')}</ul><details><summary>See every cost</summary>${billTable()}</details></section>
  <section class="panel"><h2>Where the emissions came from</h2><div class="stack" aria-hidden="true">${parts.map(([, n, c]) => `<i style="width:${n / tot * 100}%;background:${c}"></i>`).join('')}</div><ul class="keys">${parts.map(([n, v, c]) => `<li><i style="background:${c}"></i>${n} ${pc(v)}%</li>`).join('')}</ul><p>Your Goose stays in use for about ${m.years.toFixed(1)} years. That works out at ${Math.round(m.perYear)} kg of emissions for each year someone uses it. An ordinary phone in this game is ${TYPICAL} kg. Most of it comes from making the phone, so keeping one longer makes a big difference. In one real phone study, using it for five years instead of three cut the emissions for each year by 28%.</p></section>
  <section class="talk"><h2>Talk about it</h2><ol>${talk.map(t => `<li>${t}</li>`).join('')}</ol></section>
  <div class="row"><button id="re" type="button">${g.who ? 'Play again as someone else' : 'Play again'}</button><button id="copy" class="quiet" type="button">Copy my results</button></div>
  ${g.coded ? `<p>Your class code was “${esc(g.code)}”.</p>` : ''}
  ${maker ? `<section class="makernote"><h2>${esc(CREATOR.title)}</h2>${makerNote()}</section>` : ''}
  <details><summary>What this game records</summary><p style="margin-top:8px;max-width:64ch">When you play, the game sends the character you picked, your choices, your ending, how long you took, how far you got, whether you’re on a phone, tablet or computer, whether you came from a friend’s challenge, whether you tapped a share button, and anything you write in the feedback box. They go to a private Google Sheet, which helps improve the game. It never sends your name, your email or your class code.</p></details>
  <details><summary>What’s real and what’s made up</summary><p style="margin-top:8px;max-width:64ch">Larkwell, the other phones, the manufacturers, the people, and every cost, date and score are invented. The kilograms are rough game numbers, shaped to match the pattern in real phone studies. The “This really happened” notes are true, and each one links to where it was reported. These facts are real too:</p><ul>${SOURCES.map(([a, b, u]) => `<li>${a}: <a href="${u}" target="_blank" rel="noopener">${b}</a></li>`).join('')}</ul></details></div>`;
  $('#re').onclick = restart;
  sharing();
  $('#tofb').onclick = () => { $('.feedback').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); (Counter.said() ? $('#fbs') : $('#fbt')).focus({ preventScroll: true }); };
  const thanks = () => { $('#fb').hidden = true; $('#fbs').textContent = 'Thank you. Your feedback has been sent.'; };
  if (Counter.said()) thanks();
  $('#fb').onsubmit = async e => {
    e.preventDefault(); const b = $('#fb button'), text = $('#fbt').value.trim(), note = $('#fbs');
    if (!text) { note.textContent = 'Write something first, even one word.'; $('#fbt').focus(); return; }
    if (!Counter.on) { note.textContent = 'This copy of the game isn’t connected, so your feedback wasn’t sent.'; return; }
    b.disabled = true; b.textContent = 'Sending…'; note.textContent = '';
    const ok = await Counter.feedback({ ...record('Finished'), feedback: text });
    if (!b.isConnected) return;
    if (ok) return thanks();
    b.disabled = false; b.textContent = 'Try again'; note.textContent = 'That didn’t send. Your words are still here, so check your connection and try again.';
  };
  $('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(summary()); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; } };
}
/* a picture to share: the ending card's picture with the result written under it, drawn on this device */
async function sharePicture(e) {
  const img = new Image(); img.src = src('end-' + e.id); await img.decode();
  await Promise.all([document.fonts.load('700 76px Gabarito'), document.fonts.load('500 34px Figtree')]);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 1140;
  x.fillStyle = '#ffcb2e'; x.fillRect(0, 0, 1200, 1140); x.drawImage(img, 0, 0, 1200, 900); x.fillStyle = '#2b2427'; x.fillRect(0, 900, 1200, 5);
  x.font = '500 34px Figtree, sans-serif'; x.fillText('I tried to make a green phone, and I got:', 48, 962);
  x.font = '700 76px Gabarito, sans-serif'; x.fillText(e.name, 46, 1040);
  x.font = '500 30px Figtree, sans-serif'; x.fillText('Play The Goose: ' + SITE.replace(/^https:..|.$/g, ''), 48, 1098);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .9));
}
function sharing() {
  const e = R.ending, box = $('#sharebox'), area = $('#sharetext'), save_ = $('#sharepic'); let shot = null;
  // made ahead of time, because phones only open the share menu straight after a tap
  sharePicture(e).then(b => { if (!b || !box.isConnected) return; shot = new File([b], 'my-goose-ending.jpg', { type: 'image/jpeg' }); save_.href = URL.createObjectURL(b); }).catch(() => {});
  const phone = !!navigator.share && matchMedia('(pointer:coarse)').matches;
  const open = (kind, text) => { box.hidden = false; $('.sharebox label').textContent = kind === 'share' ? 'Copy this into a message or a post:' : 'Send this to a friend. The link gives them your surprises:'; area.value = text; $('#sharecopy').textContent = 'Copy'; save_.hidden = kind !== 'share' || !save_.href; area.style.height = 'auto'; area.style.height = area.scrollHeight + 6 + 'px'; box.scrollIntoView({ block: 'nearest' }); };
  const send = async (kind, line, link, files) => {
    Counter.tap(kind, record('Finished'));
    if (!phone) return open(kind, line + ' ' + link);
    // with a picture, many apps drop a separate link, so it goes in the text
    const all = { files, text: line + ' ' + link }, rich = files && navigator.canShare && navigator.canShare(all);
    try { await navigator.share(rich ? all : { text: line, url: link }); } catch (err) { if (err.name !== 'AbortError') open(kind, line + ' ' + link); }
  };
  $('#share').onclick = () => send('share', `I tried to make a green phone and got “${e.name}”. What would you get?`, SITE, shot && [shot]);
  $('#dare').onclick = () => send('challenge', `I tried to make a green phone and got “${e.name}”. Can you ${e.id === 'golden' ? 'match it' : 'do better'} with the same surprises?`, challengeLink());
  $('#sharecopy').onclick = async ev => { const b = ev.currentTarget; area.select(); let ok = false; try { await navigator.clipboard.writeText(area.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch {} } b.textContent = ok ? 'Copied' : 'Press and hold the text to copy it'; };
}
const withCost = (t, id) => `${t} (${signed(costOf(g, id))})`;
function summary() {
  return ['The Goose: my results' + (g.coded ? ` (class code ${g.code})` : ''), ...(g.who ? [`I played as ${hero(g).full}`] : []), `My ending: ${R.ending.name} (${R.ending.level.toLowerCase()})`, '', R.ending.story, '', ...R.ending.recap.map(r => `${r.stage}: ${[...r.did.map((t, i) => withCost(t, r.ids[i])), ...r.hit.map((t, i) => withCost(t, r.hitIds[i]))].join(' ')}`), ...caught(g).map(c => `Catching up: ${withCost(c.text, c.id)}`), '', ...R.rows.map(r => `${r.name}: ${r.word}`), '', `${R.sold} of 10 shoppers bought a Goose at $${R.m.price}`, `Sticker verdict: ${VERDICT[R.verdict.key]}`].join('\n');
}

/* what gets counted for each play. Words, not codes, so the sheet can be read as it is. */
function record(status) {
  const out = { status, who: g.who && hero(g).name, classCode: g.coded ? 'Yes' : 'No', reached: '', choices: {} };
  const step = ORDER[Math.min(g.step, ORDER.length - 1)];
  out.reached = status === 'Finished' ? 'The end' : phase === 'who' ? 'Choosing a character' : phase === 'meet' ? 'Welcome page' : step.d ? `Decision ${step.d.no}: ${step.d.short}` : step.kind === 'event' ? `Surprise ${step.slot}` : 'Catching up';
  for (const d of DECISIONS) if (g.pick[d.id]) out.choices[d.short] = d.options.find(o => o.id === g.pick[d.id]).name;
  g.events.forEach((id, i) => { const e = EVENTS.find(e => e.id === id), o = e.options.find(o => o.id === g.pick['event' + (i + 1)]); if (o) out.choices['Surprise ' + (i + 1)] = `${e.title}: ${o.name}`; });
  for (const n of [1, 2]) if (g.pick['catch' + n]) out.choices['Catching up ' + n] = g.pick['catch' + n] === 'none' ? 'Launched late' : g.pick['catch' + n].split('+').map(id => RESCUES.find(r => r.id === id).won).join(', ');
  if (status === 'Finished' && R) Object.assign(out, { ending: R.ending.name, sold: R.sold, cost: Math.round(R.m.cost), days: daysLeft(R.m.w), verdict: VERDICT[R.verdict.key], emissions: Math.round(R.m.perYear * 10) / 10 });
  return out;
}
const left = () => { if (g && phase !== 'title' && phase !== 'results') { Counter.tick(); Counter.leave(record('Left early')); } };
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') left(); });
addEventListener('pagehide', left);

/* a larger view of any scene; on a phone it scrolls sideways */
app.addEventListener('click', e => {
  const z = e.target.closest('.zoom'); if (!z) return;
  let d = $('#big');
  if (!d) { d = document.createElement('dialog'); d.id = 'big'; d.setAttribute('aria-label', 'Larger picture'); d.innerHTML = '<div tabindex="0"></div><button type="button">Close</button>'; document.body.append(d); d.lastChild.onclick = () => d.close(); d.onclick = ev => { if (ev.target === d) d.close(); }; }
  d.firstChild.innerHTML = pic(z.dataset.pic, 1600, 667, SCENE_TEXT[z.dataset.pic] || ''); d.showModal();
  const b = d.firstChild; b.scrollLeft = (b.scrollWidth - b.clientWidth) / 2;
});

/* ---------- go ---------- */
function go(first) {
  Counter.tick();
  ({ title, who, meet, play, outcome, results })[phase]();
  if (first === true) return;
  save(); scrollTo(0, 0); $('h1').focus({ preventScroll: true });
}
const boot = s => { let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch {} const old = s && s.phase ? s : kept; load(old); readDare();
  if (dare) { if (g && phase !== 'results') paused = old; phase = 'title'; g = null; picks = []; last = null; }
  go(true); };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(state);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
